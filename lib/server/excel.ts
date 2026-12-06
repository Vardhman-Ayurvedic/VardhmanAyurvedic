import ExcelJS from "exceljs";
import { Readable } from "node:stream";
import { concerns, slugify } from "@/lib/catalogue-shared";
import { supabaseAdmin } from "@/lib/server/supabase";
import type { Classification } from "@/lib/types";

// One spreadsheet row = one pack size of a product. Rows with the same Product Code
// (or the same Brand + Product Name) belong to the same product.
export const COLUMNS = [
  { key: "code", header: "Product Code", note: "Leave empty for new products. Filled in when you export; keep it to update that product." },
  { key: "name", header: "Product Name", note: "Required for new products." },
  { key: "brand", header: "Brand", note: "Required for new products. A new brand is created if it does not exist." },
  { key: "pack", header: "Pack Size", note: "Required. e.g. 100 g, 60 tablets, 200 ml" },
  { key: "mrp", header: "MRP", note: "Number, in rupees" },
  { key: "price", header: "Price", note: "Selling price in rupees. Required for new pack sizes." },
  { key: "inStock", header: "In Stock", note: "Yes / No" },
  { key: "visible", header: "Show On Website", note: "Yes / No" },
  { key: "category", header: "Category", note: "Category name, e.g. Churna & Powders" },
  { key: "type", header: "Type", note: "OTC / Prescription / Cosmetic / Raw Herb" },
  { key: "form", header: "Form", note: "Tablet, Churna, Oil, Syrup..." },
  { key: "short", header: "Short Description", note: "" },
  { key: "description", header: "Description", note: "" },
  { key: "ingredients", header: "Ingredients", note: "Separate with ; e.g. Ashwagandha: 250 mg; Brahmi" },
  { key: "uses", header: "Shop By Need", note: `Separate with , from: ${concerns.map((c) => c.name).join(", ")}` },
  { key: "howToUse", header: "How To Use", note: "" },
  { key: "storage", header: "Storage", note: "" },
  { key: "images", header: "Image URLs", note: "Separate with , (first is the main photo)" },
  { key: "featured", header: "Featured", note: "Yes / No" },
  { key: "bestseller", header: "Bestseller", note: "Yes / No" },
] as const;

type Key = (typeof COLUMNS)[number]["key"];
export type SheetRow = Partial<Record<Key, string>> & { _row: number };

const TYPES: Record<string, Classification> = { otc: "otc", prescription: "prescription", rx: "prescription", cosmetic: "cosmetic", "raw herb": "raw_herb", raw_herb: "raw_herb", "raw herbs": "raw_herb" };
const yes = (v?: string) => (v === undefined || v === "" ? undefined : /^(y|yes|true|1|on)$/i.test(v.trim()));
const money = (v?: string) => {
  if (v === undefined || v === "") return undefined;
  const n = Number(String(v).replace(/[₹,\s]/g, ""));
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : NaN;
};

function cellText(v: ExcelJS.CellValue): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") {
    if ("text" in v && typeof v.text === "string") return v.text;
    if ("result" in v) return cellText(v.result as ExcelJS.CellValue);
    if ("richText" in v) return v.richText.map((r) => r.text).join("");
    if (v instanceof Date) return v.toISOString().slice(0, 10);
  }
  return String(v).trim();
}

export async function readSheet(file: File): Promise<SheetRow[]> {
  const wb = new ExcelJS.Workbook();
  const buf = Buffer.from(await file.arrayBuffer());
  if (/\.csv$/i.test(file.name)) await wb.csv.read(Readable.from(buf));
  else await wb.xlsx.load(buf as unknown as ArrayBuffer);
  const ws = wb.worksheets.find((w) => w.name.toLowerCase() === "products") ?? wb.worksheets[0];
  if (!ws) return [];

  const headerRow = ws.getRow(1);
  const map = new Map<number, Key>();
  headerRow.eachCell((cell, col) => {
    const h = cellText(cell.value).toLowerCase().replace(/[^a-z]/g, "");
    const c = COLUMNS.find((x) => x.header.toLowerCase().replace(/[^a-z]/g, "") === h || x.key.toLowerCase() === h);
    if (c) map.set(col, c.key);
  });

  const rows: SheetRow[] = [];
  ws.eachRow((row, n) => {
    if (n === 1) return;
    const r: SheetRow = { _row: n };
    map.forEach((key, col) => {
      const t = cellText(row.getCell(col).value);
      if (t) r[key] = t;
    });
    if (Object.keys(r).length > 1) rows.push(r);
  });
  return rows.slice(0, 20000);
}

export type PlanItem = {
  slug: string;
  name: string;
  brand: string;
  action: "create" | "update";
  packs: number;
  errors: string[];
  warnings: string[];
};

type ProductRowDb = Record<string, unknown> & { slug: string };
type VariantRowDb = { id: string; product_slug: string; label: string; mrp: number; price: number; in_stock: boolean; sort_order: number };

// Works out what an upload would change. With `apply`, writes it in batches.
export async function planImport(rows: SheetRow[], apply = false) {
  const db = supabaseAdmin()!;
  const [{ data: companies }, { data: categories }] = await Promise.all([db.from("companies").select("slug, name"), db.from("categories").select("slug, name")]);
  const brandBySlug = new Map((companies ?? []).map((c) => [c.slug, c.name]));
  const brandByName = new Map((companies ?? []).map((c) => [c.name.toLowerCase(), c.slug]));
  const catByKey = new Map<string, string>();
  for (const c of categories ?? []) {
    catByKey.set(c.name.toLowerCase(), c.slug);
    catByKey.set(c.slug, c.slug);
  }
  const needByKey = new Map<string, string>();
  for (const c of concerns) {
    needByKey.set(c.name.toLowerCase(), c.slug);
    needByKey.set(c.slug, c.slug);
  }

  // Group rows into products.
  const groups = new Map<string, SheetRow[]>();
  const rowErrors: { row: number; error: string }[] = [];
  for (const r of rows) {
    const brandSlug = r.brand ? brandByName.get(r.brand.toLowerCase()) ?? slugify(r.brand) : "";
    const key = r.code ? r.code.trim() : r.name && r.brand ? slugify(`${brandBySlug.get(brandSlug) ?? r.brand} ${r.name}`) : "";
    if (!key) {
      rowErrors.push({ row: r._row, error: "Needs a Product Code, or a Product Name and Brand" });
      continue;
    }
    if (!r.pack) {
      rowErrors.push({ row: r._row, error: "Pack Size is empty" });
      continue;
    }
    groups.set(key, [...(groups.get(key) ?? []), r]);
  }

  const slugs = [...groups.keys()];
  const existing = new Map<string, ProductRowDb>();
  const existingVariants = new Map<string, VariantRowDb[]>();
  for (let i = 0; i < slugs.length; i += 300) {
    const chunk = slugs.slice(i, i + 300);
    const [{ data: ps }, { data: vs }] = await Promise.all([
      db.from("products").select("*").in("slug", chunk),
      db.from("product_variants").select("*").in("product_slug", chunk),
    ]);
    for (const p of ps ?? []) existing.set(p.slug, p);
    for (const v of vs ?? []) existingVariants.set(v.product_slug, [...(existingVariants.get(v.product_slug) ?? []), v]);
  }

  const plan: PlanItem[] = [];
  const newBrands = new Map<string, string>();
  const productRows: ProductRowDb[] = [];
  const variantRows: VariantRowDb[] = [];

  for (const [slug, group] of groups) {
    const first = group.find((r) => r.name) ?? group[0];
    const prev = existing.get(slug);
    const errors: string[] = [];
    const warnings: string[] = [];
    const pick = (k: Key) => group.find((r) => r[k] !== undefined)?.[k];

    let brandSlug = prev ? String(prev.company_slug) : "";
    const brandName = pick("brand");
    if (brandName) {
      const found = brandByName.get(brandName.toLowerCase());
      if (found) brandSlug = found;
      else {
        brandSlug = slugify(brandName);
        if (!brandBySlug.has(brandSlug)) {
          newBrands.set(brandSlug, brandName);
          warnings.push(`New brand "${brandName}" will be created`);
        }
      }
    }
    if (!prev && !first.name) errors.push("Product Name is required for new products");
    if (!brandSlug) errors.push("Brand is required");

    let category = prev ? (prev.category_slug as string | null) : null;
    const catText = pick("category");
    if (catText) {
      const found = catByKey.get(catText.toLowerCase()) ?? catByKey.get(slugify(catText));
      if (found) category = found;
      else warnings.push(`Category "${catText}" not found, left unchanged`);
    }

    let classification = (prev?.classification as Classification) ?? "otc";
    const typeText = pick("type");
    if (typeText) {
      const t = TYPES[typeText.toLowerCase().trim()];
      if (t) classification = t;
      else errors.push(`Unknown Type "${typeText}"`);
    }

    const list = (k: Key, sep: RegExp) => pick(k)?.split(sep).map((s) => s.trim()).filter(Boolean);
    const usesText = list("uses", /,/);
    const uses = usesText?.map((u) => needByKey.get(u.toLowerCase()) ?? needByKey.get(slugify(u))).filter((u): u is string => Boolean(u));
    if (usesText && uses && uses.length < usesText.length) warnings.push("Some Shop By Need values were not recognised");
    const images = list("images", /[,\n]/)?.filter((u) => /^https?:\/\//.test(u));
    const ingredients = list("ingredients", /;/)?.map((s) => {
      const [n, ...q] = s.split(":");
      return { name: n.trim(), ...(q.join(":").trim() && { quantity: q.join(":").trim() }) };
    });
    const flag = (k: Key, fallback: boolean) => yes(pick(k)) ?? (prev ? Boolean(prev[k === "visible" ? "active" : k]) : fallback);

    const product: ProductRowDb = {
      ...(prev ?? { source: "excel", wholesale_available: true, purchasable: true, highlights: [], images: [], concerns: [], ingredients: [] }),
      slug,
      name: first.name ?? prev?.name,
      company_slug: brandSlug,
      category_slug: category,
      classification,
      purchasable: classification !== "prescription",
      form: pick("form") ?? prev?.form ?? "",
      short_description: pick("short") ?? prev?.short_description ?? "",
      description: pick("description") ?? prev?.description ?? "",
      how_to_use: pick("howToUse") ?? prev?.how_to_use ?? "",
      storage: pick("storage") ?? prev?.storage ?? "Store in a cool, dry place away from direct sunlight.",
      images: images ?? prev?.images ?? [],
      ingredients: ingredients ?? prev?.ingredients ?? [],
      concerns: uses ?? prev?.concerns ?? [],
      active: flag("visible", true),
      featured: flag("featured", false),
      bestseller: flag("bestseller", false),
      updated_at: new Date().toISOString(),
    };

    const prevVariants = existingVariants.get(slug) ?? [];
    const seen = new Set<string>();
    group.forEach((r, i) => {
      const label = r.pack!.trim();
      if (seen.has(label.toLowerCase())) return warnings.push(`Pack "${label}" appears twice; the last row wins`);
      seen.add(label.toLowerCase());
      const old = prevVariants.find((v) => v.label.toLowerCase() === label.toLowerCase());
      const price = money(r.price) ?? old?.price;
      const mrp = money(r.mrp) ?? old?.mrp ?? price;
      if (price === undefined) return errors.push(`Row ${r._row}: Price is required for new pack "${label}"`);
      if (Number.isNaN(price) || Number.isNaN(mrp)) return errors.push(`Row ${r._row}: MRP and Price must be numbers`);
      variantRows.push({
        id: old?.id ?? `${slug}-${slugify(label)}`,
        product_slug: slug,
        label,
        price,
        mrp: Math.max(mrp ?? price, price),
        in_stock: yes(r.inStock) ?? old?.in_stock ?? true,
        sort_order: old?.sort_order ?? prevVariants.length + i,
      });
    });

    plan.push({ slug, name: String(product.name ?? slug), brand: brandName ?? brandBySlug.get(brandSlug) ?? brandSlug, action: prev ? "update" : "create", packs: group.length, errors, warnings });
    if (!errors.length) productRows.push(product);
  }

  const ok = new Set(productRows.map((p) => p.slug));
  const variants = variantRows.filter((v) => ok.has(v.product_slug));

  if (apply) {
    if (newBrands.size) await db.from("companies").upsert([...newBrands].map(([slug, name]) => ({ slug, name, active: true })), { onConflict: "slug", ignoreDuplicates: true });
    // New and existing rows have different column sets, so they are written separately.
    for (const batchSet of [productRows.filter((p) => !existing.has(p.slug)), productRows.filter((p) => existing.has(p.slug))]) {
      for (let i = 0; i < batchSet.length; i += 300) {
        const { error } = await db.from("products").upsert(batchSet.slice(i, i + 300));
        if (error) throw new Error(`Saving products failed: ${error.message}`);
      }
    }
    for (let i = 0; i < variants.length; i += 500) {
      const { error } = await db.from("product_variants").upsert(variants.slice(i, i + 500));
      if (error) throw new Error(`Saving pack sizes failed: ${error.message}`);
    }
  }

  return {
    plan,
    rowErrors,
    summary: {
      create: plan.filter((p) => p.action === "create" && !p.errors.length).length,
      update: plan.filter((p) => p.action === "update" && !p.errors.length).length,
      failed: plan.filter((p) => p.errors.length).length + rowErrors.length,
      newBrands: newBrands.size,
    },
  };
}

export async function buildWorkbook(template = false) {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Vardhman Ayurvedic";
  const ws = wb.addWorksheet("Products", { views: [{ state: "frozen", ySplit: 1 }] });
  ws.columns = COLUMNS.map((c) => ({ header: c.header, key: c.key, width: ["description", "short", "ingredients", "images"].includes(c.key) ? 40 : c.key === "name" ? 32 : 16 }));
  ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF164E41" } };

  if (template) {
    ws.addRow({ name: "Triphala Churna", brand: "Example Brand", pack: "100 g", mrp: 110, price: 95, inStock: "Yes", visible: "Yes", category: "Churna & Powders", type: "OTC", form: "Churna", uses: "Digestive Wellness" });
    ws.addRow({ name: "Triphala Churna", brand: "Example Brand", pack: "500 g", mrp: 450, price: 389, inStock: "No", visible: "Yes" });
  } else {
    const db = supabaseAdmin()!;
    const needName = new Map(concerns.map((c) => [c.slug, c.name]));
    const typeName: Record<Classification, string> = { otc: "OTC", prescription: "Prescription", cosmetic: "Cosmetic", raw_herb: "Raw Herb" };
    for (let from = 0; ; from += 500) {
      const { data } = await db.from("products").select("*, product_variants(*), companies(name), categories(name)").order("name").range(from, from + 499);
      for (const p of data ?? []) {
        const vs = ((p.product_variants ?? []) as VariantRowDb[]).sort((a, b) => a.sort_order - b.sort_order);
        for (const v of vs.length ? vs : [null]) {
          ws.addRow({
            code: p.slug,
            name: p.name,
            brand: (p.companies as { name: string } | null)?.name ?? "",
            pack: v?.label ?? "",
            mrp: v?.mrp ?? "",
            price: v?.price ?? "",
            inStock: v ? (v.in_stock ? "Yes" : "No") : "",
            visible: p.active ? "Yes" : "No",
            category: (p.categories as { name: string } | null)?.name ?? "",
            type: typeName[p.classification as Classification],
            form: p.form ?? "",
            short: p.short_description ?? "",
            description: p.description ?? "",
            ingredients: ((p.ingredients ?? []) as { name: string; quantity?: string }[]).map((i) => (i.quantity ? `${i.name}: ${i.quantity}` : i.name)).join("; "),
            uses: ((p.concerns ?? []) as string[]).map((c) => needName.get(c) ?? c).join(", "),
            howToUse: p.how_to_use ?? "",
            storage: p.storage ?? "",
            images: ((p.images ?? []) as string[]).join(", "),
            featured: p.featured ? "Yes" : "No",
            bestseller: p.bestseller ? "Yes" : "No",
          });
        }
      }
      if (!data || data.length < 500) break;
    }
  }

  const help = wb.addWorksheet("How to use");
  help.columns = [{ header: "Column", key: "h", width: 22 }, { header: "What to enter", key: "n", width: 100 }];
  help.getRow(1).font = { bold: true };
  help.addRow({ h: "One row", n: "= one pack size. Add more rows with the same Product Code (or same Brand + Product Name) for more pack sizes." });
  help.addRow({ h: "Blank cells", n: "keep the current value when updating an existing product. To update only stock, keep just Product Code, Pack Size and In Stock." });
  help.addRow({ h: "Deleting", n: "Rows you remove from the sheet are not deleted from the website. Hide products in Admin > Products instead." });
  COLUMNS.forEach((c) => help.addRow({ h: c.header, n: c.note }));

  return Buffer.from(await wb.xlsx.writeBuffer());
}
