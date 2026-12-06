// Builds a reference product list (name, brand, pack size, MRP only) from public retailer
// catalogues, as an Excel file in the Admin > Import format with every product hidden.
// Descriptions and photos are intentionally NOT collected.
// Run: npx tsx scripts/build-reference-list.ts "<output.xlsx>"
import ExcelJS from "exceljs";

type Row = { name: string; brand: string; pack: string; mrp: number | null; inStock: boolean | null; form: string; source: string; url: string };

const UA = "VardhmanAyurvedicReferenceList/1.0 (one-time product name list for an Ayurvedic retailer)";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const clean = (s: string) => s.replace(/&amp;/g, "&").replace(/&#8211;|&ndash;/g, "-").replace(/&#039;|&#8217;/g, "'").replace(/\s+/g, " ").trim();

async function get(url: string, tries = 3): Promise<Response> {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(30000) });
      if (res.status === 429 || res.status >= 500) throw new Error(`HTTP ${res.status}`);
      return res;
    } catch (e) {
      if (i >= tries) throw e;
      await sleep(3000 * i);
    }
  }
}

async function pool<T>(items: T[], size: number, fn: (t: T, i: number) => Promise<void>) {
  let next = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (next < items.length) {
        const i = next++;
        await fn(items[i], i).catch((e) => console.error("skip", e instanceof Error ? e.message : e));
        await sleep(350);
      }
    }),
  );
}

const SIZE = /(\d+(?:\.\d+)?\s?(?:ml|ltr|l|kg|gm|g|grams?|tabs?|tablets?|caps?|capsules?|pills?|pcs|n)\b(?:\s?x\s?\d+)?)/i;

// ---------- Ayubazar (WooCommerce public Store API) ----------
async function ayubazar(): Promise<Row[]> {
  const base = "https://ayubazar.com/wp-json";
  const brandOf = new Map<number, string>();
  const brands = (await (await get(`${base}/wp/v2/pwb-brand?per_page=100&_fields=id,name`)).json()) as { id: number; name: string }[];
  for (const b of brands) {
    for (let page = 1; ; page++) {
      const res = await get(`${base}/wp/v2/product?pwb-brand=${b.id}&per_page=100&page=${page}&_fields=id`);
      if (!res.ok) break;
      const ids = (await res.json()) as { id: number }[];
      ids.forEach((x) => brandOf.set(x.id, clean(b.name)));
      if (ids.length < 100) break;
      await sleep(300);
    }
    await sleep(300);
  }
  console.log(`ayubazar: ${brands.length} brands, ${brandOf.size} products mapped`);

  type P = { id: number; parent: number; name: string; type: string; permalink: string; prices: { regular_price: string; currency_minor_unit: number }; is_in_stock: boolean; variation: string; categories: { name: string }[] };
  const fetchAll = async (q: string) => {
    const out: P[] = [];
    for (let page = 1; ; page++) {
      const res = await get(`${base}/wc/store/v1/products?per_page=100&page=${page}${q}`);
      if (!res.ok) break;
      const batch = (await res.json()) as P[];
      out.push(...batch);
      if (batch.length < 100) break;
      await sleep(400);
    }
    return out;
  };
  const products = await fetchAll("");
  const variations = await fetchAll("&type=variation");
  console.log(`ayubazar: ${products.length} products, ${variations.length} pack sizes`);

  const byParent = new Map<number, P[]>();
  variations.forEach((v) => byParent.set(v.parent, [...(byParent.get(v.parent) ?? []), v]));
  const money = (p: P) => (p.prices.regular_price ? Math.round(Number(p.prices.regular_price) / 10 ** p.prices.currency_minor_unit) : null);

  const rows: Row[] = [];
  for (const p of products) {
    const parts = clean(p.name).split("||").map((s) => s.trim()).filter(Boolean);
    const name = parts[0];
    const brand = brandOf.get(p.id) ?? "";
    const form = p.categories?.[0]?.name ?? "";
    const vs = byParent.get(p.id) ?? [];
    if (vs.length) {
      for (const v of vs) rows.push({ name, brand, pack: clean(v.variation.replace(/^[^:]+:\s*/, "")), mrp: money(v), inStock: v.is_in_stock, form, source: "ayubazar.com", url: p.permalink });
    } else {
      const pack = parts.slice(1).find((s) => SIZE.test(s)) ?? name.match(SIZE)?.[1] ?? "Standard";
      rows.push({ name, brand, pack: clean(pack), mrp: money(p), inStock: p.is_in_stock, form, source: "ayubazar.com", url: p.permalink });
    }
  }
  return rows;
}

// ---------- Deshkidava (product pages with schema.org data) ----------
async function deshkidava(): Promise<Row[]> {
  const xml = await (await get("https://deshkidava.com/sitemap.xml")).text();
  const urls = [...xml.matchAll(/<loc>(https:\/\/deshkidava\.com\/product\/[^<]+)<\/loc>/g)].map((m) => m[1]);
  console.log(`deshkidava: ${urls.length} product pages`);
  const rows: Row[] = [];
  let done = 0;
  await pool(urls, 3, async (url) => {
    const res = await get(url);
    if (!res.ok) return;
    const html = await res.text();
    const ld = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)]
      .map((m) => {
        try {
          return JSON.parse(m[1]);
        } catch {
          return null;
        }
      })
      .find((d) => d?.["@type"] === "Product");
    if (!ld) return;
    const name = clean(String(ld.name ?? ""));
    const brand = clean(String(ld.brand?.name ?? ""));
    const inStock = /InStock/i.test(String(ld.offers?.availability ?? "")) ? true : /OutOfStock/i.test(String(ld.offers?.availability ?? "")) ? false : null;
    const variants = [...html.matchAll(/name="attribute_id_\d+"\s+value="([^"]+)"[\s\S]{0,400}?label-mrp">\s*MRP\s*:\s*₹\s*([\d,.]+)/g)];
    if (variants.length) {
      for (const [, pack, mrp] of variants) rows.push({ name, brand, pack: clean(pack), mrp: Math.round(Number(mrp.replace(/,/g, ""))), inStock, form: "", source: "deshkidava.com", url });
    } else {
      rows.push({ name, brand, pack: name.match(SIZE)?.[1] ?? "Standard", mrp: ld.offers?.price ? Math.round(Number(ld.offers.price)) : null, inStock, form: "", source: "deshkidava.com", url });
    }
    if (++done % 250 === 0) console.log(`deshkidava: ${done}/${urls.length}`);
  });
  return rows;
}

async function main() {
  const out = process.argv[2] ?? "reference-list.xlsx";
  const all = [...(await ayubazar()), ...(await deshkidava())].filter((r) => r.name && r.brand);

  // Same brand + product + pack size from both sites is listed once.
  const key = (r: Row) => `${r.brand}|${r.name}|${r.pack}`.toLowerCase().replace(/[^a-z0-9|]/g, "");
  const seen = new Map<string, Row & { alsoOn: string }>();
  for (const r of all) {
    const k = key(r);
    const prev = seen.get(k);
    if (prev) {
      if (prev.source !== r.source) prev.alsoOn = r.source;
    } else seen.set(k, { ...r, alsoOn: "" });
  }
  const rows = [...seen.values()].sort((a, b) => a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name));

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Products", { views: [{ state: "frozen", ySplit: 1 }] });
  ws.columns = [
    { header: "Product Name", key: "name", width: 44 },
    { header: "Brand", key: "brand", width: 28 },
    { header: "Pack Size", key: "pack", width: 22 },
    { header: "MRP", key: "mrp", width: 10 },
    { header: "Price", key: "price", width: 10 },
    { header: "In Stock", key: "inStock", width: 10 },
    { header: "Show On Website", key: "visible", width: 16 },
    { header: "Form", key: "form", width: 18 },
    { header: "Reference: seen on", key: "source", width: 18 },
    { header: "Reference: also on", key: "alsoOn", width: 18 },
    { header: "Reference: link", key: "url", width: 50 },
  ];
  ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF164E41" } };
  for (const r of rows) ws.addRow({ ...r, price: r.mrp ?? "", mrp: r.mrp ?? "", inStock: "", visible: "No" });
  ws.autoFilter = { from: "A1", to: "K1" };

  const brands = wb.addWorksheet("Brands");
  brands.columns = [{ header: "Brand", key: "b", width: 40 }, { header: "Products", key: "n", width: 12 }];
  const counts = new Map<string, number>();
  rows.forEach((r) => counts.set(r.brand, (counts.get(r.brand) ?? 0) + 1));
  [...counts].sort((a, b) => b[1] - a[1]).forEach(([b, n]) => brands.addRow({ b, n }));

  const help = wb.addWorksheet("How to use");
  help.columns = [{ header: "Step", key: "s", width: 110 }];
  [
    "1. Delete the rows for products Vardhman does not stock (filter by Brand to work brand by brand).",
    "2. Set Price to Vardhman's selling price (it starts equal to MRP). Fill In Stock with Yes or No.",
    "3. Keep Show On Website as No for now, or change to Yes for products ready to sell.",
    "4. Upload in Admin > Import & Excel. Products are created hidden; add photos and descriptions from the brand's own website or packaging, then switch them on.",
    "The Reference columns are ignored by the importer. Names, pack sizes and MRPs come from public retailer listings: please check them against the actual packs.",
  ].forEach((s) => help.addRow({ s }));

  await wb.xlsx.writeFile(out);
  console.log(`wrote ${rows.length} rows (${counts.size} brands) to ${out}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
