import { slugify } from "@/lib/catalogue-shared";
import { supabaseAdmin } from "@/lib/server/supabase";
import type { Classification } from "@/lib/types";

export type FeedProduct = {
  externalId: string;
  title: string;
  handle: string;
  vendor: string;
  productType: string;
  description: string;
  images: string[];
  variants: { title: string; price: number; mrp: number; available: boolean }[];
};

const UA = "VardhmanAyurvedicCatalogueBot/1.0 (+catalogue import for an authorised retailer)";

// Only public https hosts; blocks localhost and raw IP addresses.
export function storeOrigin(raw: string) {
  let u: URL;
  try {
    u = new URL(/^https?:\/\//i.test(raw.trim()) ? raw.trim() : `https://${raw.trim()}`);
  } catch {
    throw new Error("Enter a valid website address");
  }
  if (u.protocol !== "https:") throw new Error("Use an https:// address");
  if (/^(localhost|.*\.local|\d+\.\d+\.\d+\.\d+|\[.*\])$/i.test(u.hostname)) throw new Error("That address is not allowed");
  return u.origin;
}

const decode = (s: string) =>
  s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&rsquo;|&lsquo;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));

export function htmlToText(html: string) {
  return decode(
    html
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
      .replace(/<\/(p|div|h[1-6]|li|tr)>/gi, "\n")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<li[^>]*>/gi, "• ")
      .replace(/<[^>]+>/g, ""),
  )
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n")
    .slice(0, 6000);
}

type RawVariant = { title: string; price: string; compare_at_price: string | null; available?: boolean };
type RawProduct = { id: number; title: string; handle: string; vendor: string; product_type: string; body_html: string | null; images: { src: string }[]; variants: RawVariant[] };

export async function fetchShopifyFeed(raw: string, maxPages = 20): Promise<{ origin: string; products: FeedProduct[] }> {
  const origin = storeOrigin(raw);
  const products: FeedProduct[] = [];
  for (let page = 1; page <= maxPages; page++) {
    const res = await fetch(`${origin}/products.json?limit=250&page=${page}`, { headers: { "User-Agent": UA, Accept: "application/json" }, signal: AbortSignal.timeout(20000) });
    if (!res.ok || !(res.headers.get("content-type") ?? "").includes("json")) {
      if (page === 1) throw new Error("This website does not publish a product feed. Use the Excel import for this brand instead.");
      break;
    }
    const json = (await res.json()) as { products?: RawProduct[] };
    const batch = json.products ?? [];
    for (const p of batch) {
      products.push({
        externalId: String(p.id),
        title: p.title,
        handle: p.handle,
        vendor: p.vendor ?? "",
        productType: p.product_type ?? "",
        description: htmlToText(p.body_html ?? ""),
        images: (p.images ?? []).map((i) => i.src).filter(Boolean).slice(0, 6),
        variants: (p.variants ?? []).map((v) => {
          const price = Math.round(Number(v.price));
          const compare = Math.round(Number(v.compare_at_price ?? 0));
          return { title: v.title === "Default Title" ? "Standard" : v.title, price, mrp: compare > price ? compare : price, available: v.available !== false };
        }),
      });
    }
    if (batch.length < 250) break;
    await new Promise((r) => setTimeout(r, 400));
  }
  return { origin, products };
}

const COSMETIC = /\b(soap|shampoo|conditioner|face|facial|cream|lotion|lip|body ?wash|toothpaste|kajal|serum|scrub|sunscreen|moisturi[sz]er|deodorant|hair (oil|cream|gel)|baby|talc|mask|wipes|peel|cleanser|toner|foot care)\b/i;

export const guessClassification = (p: FeedProduct, fallback: Classification): Classification =>
  COSMETIC.test(`${p.title} ${p.productType}`) ? "cosmetic" : fallback;

async function copyImage(src: string, path: string, origin: string) {
  const db = supabaseAdmin()!;
  const url = new URL(src.startsWith("//") ? `https:${src}` : src);
  if (url.protocol !== "https:" || !(url.hostname === "cdn.shopify.com" || url.origin === origin)) return null;
  url.searchParams.set("width", "1000");
  const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(20000) });
  const type = res.headers.get("content-type") ?? "";
  if (!res.ok || !/^image\/(jpeg|png|webp)/.test(type)) return null;
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > 5 * 1024 * 1024) return null;
  const ext = type.includes("png") ? "png" : type.includes("webp") ? "webp" : "jpg";
  const { error } = await db.storage.from("site-media").upload(`${path}.${ext}`, buf, { contentType: type, upsert: true, cacheControl: "31536000" });
  return error ? null : db.storage.from("site-media").getPublicUrl(`${path}.${ext}`).data.publicUrl;
}

export type ImportOptions = { companySlug: string; categorySlug: string | null; classification: Classification; detectCosmetics: boolean; visible: boolean; copyPhotos: boolean; sourceOrigin: string };

// Creates or updates products from a feed batch. Existing products (same brand + feed id)
// keep their edits; only prices, pack sizes and availability are refreshed.
export async function importFeedProducts(items: FeedProduct[], opt: ImportOptions) {
  const db = supabaseAdmin()!;
  const ids = items.map((i) => i.externalId);
  const { data: existing } = await db.from("products").select("slug, external_id, images").eq("company_slug", opt.companySlug).in("external_id", ids);
  const byExternal = new Map((existing ?? []).map((e) => [String(e.external_id), e]));
  const { data: brand } = await db.from("companies").select("name").eq("slug", opt.companySlug).single();
  let created = 0;
  let updated = 0;
  const failed: string[] = [];

  for (const item of items) {
    try {
      const prev = byExternal.get(item.externalId);
      let slug = prev?.slug as string | undefined;
      if (!slug) {
        const base = slugify(`${brand?.name ?? ""} ${item.title}`) || `product-${item.externalId}`;
        slug = base;
        for (let n = 2; (await db.from("products").select("slug").eq("slug", slug).maybeSingle()).data; n++) slug = `${base}-${n}`;
      }

      let images = (prev?.images as string[] | undefined) ?? [];
      if (!images.length && item.images.length) {
        if (opt.copyPhotos) {
          const copied = await Promise.all(item.images.slice(0, 3).map((src, i) => copyImage(src, `products/${slug}-${i + 1}`, opt.sourceOrigin).catch(() => null)));
          images = copied.filter((u): u is string => Boolean(u));
        } else images = item.images.slice(0, 3).filter((src) => { try { const u = new URL(src); return u.protocol === "https:"; } catch { return false; } });
      }

      if (prev) {
        await db.from("products").update({ images, source_url: `${opt.sourceOrigin}/products/${item.handle}`, updated_at: new Date().toISOString() }).eq("slug", slug);
      } else {
        const classification = opt.detectCosmetics ? guessClassification(item, opt.classification) : opt.classification;
        const short = item.description.split("\n")[0]?.slice(0, 300) ?? "";
        const { error } = await db.from("products").insert({
          slug,
          name: item.title.slice(0, 200),
          company_slug: opt.companySlug,
          category_slug: opt.categorySlug,
          classification,
          purchasable: classification !== "prescription",
          form: item.productType.slice(0, 60),
          short_description: short,
          description: item.description,
          images,
          active: opt.visible,
          source: "brand-site",
          source_url: `${opt.sourceOrigin}/products/${item.handle}`,
          external_id: item.externalId,
          storage: "Store in a cool, dry place away from direct sunlight.",
        });
        if (error) throw new Error(error.message);
      }

      const variants = item.variants.filter((v) => v.price > 0);
      const seen = new Set<string>();
      const rows = variants
        .filter((v) => (seen.has(v.title.toLowerCase()) ? false : (seen.add(v.title.toLowerCase()), true)))
        .map((v, i) => ({ id: `${slug}-${slugify(v.title) || i}`, product_slug: slug!, label: v.title.slice(0, 60), mrp: v.mrp, price: v.price, in_stock: v.available, sort_order: i }));
      if (rows.length) {
        const { error } = await db.from("product_variants").upsert(rows);
        if (error) throw new Error(error.message);
      }
      if (prev) updated++;
      else created++;
    } catch (e) {
      failed.push(`${item.title}: ${e instanceof Error ? e.message : "failed"}`);
    }
  }
  return { created, updated, failed };
}
