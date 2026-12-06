// Catalogue reads from Supabase. Public reads are cached and tagged "catalogue";
// admin edits call updateTag("catalogue") so the site updates immediately.
import { cacheLife, cacheTag } from "next/cache";
import { supabaseAdmin } from "@/lib/server/supabase";
import type { Category, Classification, Company, Product } from "@/lib/types";

export { classificationLabel, concerns, discountPct, firstVariant, minPrice } from "@/lib/catalogue-shared";

export const PAGE_SIZE = 24;

type Row = Record<string, unknown>;

const PRODUCT_SELECT = "*, product_variants(*), companies!inner(name, active), categories(name)";

export function toProduct(r: Row): Product {
  const variants = ((r.product_variants as Row[]) ?? [])
    .sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0))
    .map((v) => ({ id: String(v.id), label: String(v.label), mrp: Number(v.mrp), price: Number(v.price), inStock: Boolean(v.in_stock) }));
  const classification = r.classification as Classification;
  return {
    slug: String(r.slug),
    name: String(r.name),
    companySlug: String(r.company_slug),
    companyName: String((r.companies as Row | null)?.name ?? ""),
    categorySlug: (r.category_slug as string) ?? null,
    categoryName: ((r.categories as Row | null)?.name as string) ?? null,
    classification,
    form: String(r.form ?? ""),
    purchasable: classification !== "prescription" && Boolean(r.purchasable),
    wholesaleAvailable: Boolean(r.wholesale_available),
    variants,
    images: ((r.images as string[]) ?? []).filter(Boolean),
    shortDescription: String(r.short_description ?? ""),
    description: String(r.description ?? ""),
    highlights: (r.highlights as string[]) ?? [],
    ingredients: (r.ingredients as Product["ingredients"]) ?? [],
    concerns: (r.concerns as string[]) ?? [],
    howToUse: String(r.how_to_use ?? ""),
    storage: String(r.storage ?? ""),
    faqs: defaultFaqs(classification),
    featured: Boolean(r.featured),
    bestseller: Boolean(r.bestseller),
    active: Boolean(r.active),
    inStock: Boolean(r.in_stock),
    minPrice: r.min_price === null || r.min_price === undefined ? null : Number(r.min_price),
    source: String(r.source ?? "manual"),
    sourceUrl: (r.source_url as string) ?? null,
    isDemo: r.source === "demo",
  };
}

function defaultFaqs(c: Classification) {
  return [
    { q: "Is this product genuine?", a: "Vardhman Ayurvedic sources directly from associated manufacturers and authorised distributors. Every pack carries the manufacturer's batch number and expiry date." },
    c === "prescription"
      ? { q: "Do I need a prescription?", a: "Yes. This product is supplied only against a valid prescription from a registered practitioner. Send an enquiry and our team will guide you." }
      : { q: "Can I buy this in bulk?", a: "Yes. Retailers, clinics and businesses can request wholesale pricing using the wholesale enquiry option on this page." },
    { q: "Can I collect it from the store?", a: "Yes. You can enquire on WhatsApp and pick up the product from our store." },
  ];
}

const monogram = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("") || name.slice(0, 1).toUpperCase();

function toCompany(r: Row, count = 0): Company {
  const name = String(r.name);
  return {
    slug: String(r.slug),
    name,
    monogram: monogram(name),
    tagline: String(r.tagline ?? ""),
    description: String(r.description ?? ""),
    logoUrl: (r.logo_url as string) ?? null,
    website: (r.website as string) ?? null,
    active: Boolean(r.active),
    productCount: count,
  };
}

function toCategory(r: Row, count = 0): Category {
  return {
    slug: String(r.slug),
    name: String(r.name),
    short: String(r.short ?? ""),
    description: String(r.description ?? ""),
    image: String(r.image_url ?? ""),
    active: Boolean(r.active),
    productCount: count,
  };
}

async function activeCounts() {
  const byCompany = new Map<string, number>();
  const byCategory = new Map<string, number>();
  const db = supabaseAdmin();
  if (!db) return { byCompany, byCategory };
  const { data, error } = await db.rpc("product_counts");
  if (!error) {
    for (const r of (data ?? []) as { kind: string; slug: string; visible: number }[]) {
      (r.kind === "company" ? byCompany : byCategory).set(r.slug, Number(r.visible));
    }
    return { byCompany, byCategory };
  }
  // Database function not deployed yet: count by paging through products instead.
  for (let from = 0; ; from += 1000) {
    const { data: rows } = await db.from("products").select("company_slug, category_slug").eq("active", true).range(from, from + 999);
    for (const r of rows ?? []) {
      byCompany.set(r.company_slug, (byCompany.get(r.company_slug) ?? 0) + 1);
      if (r.category_slug) byCategory.set(r.category_slug, (byCategory.get(r.category_slug) ?? 0) + 1);
    }
    if (!rows || rows.length < 1000) break;
  }
  return { byCompany, byCategory };
}

export async function getCompanies(): Promise<Company[]> {
  "use cache";
  cacheTag("catalogue");
  cacheLife("hours");
  const db = supabaseAdmin();
  if (!db) return [];
  const [{ data }, counts] = await Promise.all([db.from("companies").select("*").eq("active", true).order("sort_order").order("name"), activeCounts()]);
  return (data ?? []).map((r) => toCompany(r, counts.byCompany.get(String(r.slug)) ?? 0));
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheTag("catalogue");
  cacheLife("hours");
  const db = supabaseAdmin();
  if (!db) return [];
  const [{ data }, counts] = await Promise.all([db.from("categories").select("*").eq("active", true).order("sort_order").order("name"), activeCounts()]);
  return (data ?? []).map((r) => toCategory(r, counts.byCategory.get(String(r.slug)) ?? 0));
}

export async function getCompany(slug: string) {
  return (await getCompanies()).find((c) => c.slug === slug) ?? null;
}

export async function getCategory(slug: string) {
  return (await getCategories()).find((c) => c.slug === slug) ?? null;
}

export async function getProduct(slug: string): Promise<Product | null> {
  "use cache";
  cacheTag("catalogue");
  cacheLife("hours");
  const db = supabaseAdmin();
  if (!db) return null;
  const { data } = await db.from("products").select(PRODUCT_SELECT).eq("slug", slug).eq("active", true).eq("companies.active", true).maybeSingle();
  return data ? toProduct(data) : null;
}

export type SearchParams = {
  q?: string;
  category?: string[];
  brand?: string[];
  type?: string[];
  use?: string[];
  price?: string[];
  stock?: boolean;
  sort?: string;
  page?: number;
  pageSize?: number;
  featured?: boolean;
  exclude?: string;
};

export const PRICE_BUCKETS = [
  { id: "u150", label: "Under ₹150", min: null, max: 149 },
  { id: "150-300", label: "₹150 to ₹300", min: 150, max: 300 },
  { id: "300-600", label: "₹300 to ₹600", min: 301, max: 600 },
  { id: "o600", label: "Above ₹600", min: 601, max: null },
] as const;

export async function searchProducts(params: SearchParams): Promise<{ items: Product[]; total: number }> {
  "use cache";
  cacheTag("catalogue");
  cacheLife("hours");
  const db = supabaseAdmin();
  if (!db) return { items: [], total: 0 };

  const pageSize = params.pageSize ?? PAGE_SIZE;
  const page = Math.max(1, params.page ?? 1);
  let query = db.from("products").select(PRODUCT_SELECT, { count: "exact" }).eq("active", true).eq("companies.active", true);

  if (params.category?.length) query = query.in("category_slug", params.category);
  if (params.brand?.length) query = query.in("company_slug", params.brand);
  if (params.type?.length) query = query.in("classification", params.type);
  if (params.use?.length) query = query.overlaps("concerns", params.use);
  if (params.stock) query = query.eq("in_stock", true);
  if (params.featured) query = query.or("featured.eq.true,bestseller.eq.true");
  if (params.exclude) query = query.neq("slug", params.exclude);
  for (const term of (params.q ?? "").toLowerCase().split(/\s+/).filter(Boolean).slice(0, 6)) {
    query = query.ilike("search_text", `%${term.replace(/[%_,()]/g, "")}%`);
  }
  const buckets = PRICE_BUCKETS.filter((b) => params.price?.includes(b.id));
  if (buckets.length) {
    query = query.or(
      buckets
        .map((b) => (b.min === null ? `min_price.lte.${b.max}` : b.max === null ? `min_price.gte.${b.min}` : `and(min_price.gte.${b.min},min_price.lte.${b.max})`))
        .join(","),
    );
  }

  if (params.sort === "price-asc") query = query.order("min_price", { ascending: true, nullsFirst: false });
  else if (params.sort === "price-desc") query = query.order("min_price", { ascending: false, nullsFirst: false });
  else if (params.sort === "name") query = query.order("name");
  else if (params.sort === "new") query = query.order("created_at", { ascending: false });
  else query = query.order("in_stock", { ascending: false }).order("bestseller", { ascending: false }).order("featured", { ascending: false }).order("name");

  const from = (page - 1) * pageSize;
  const { data, count, error } = await query.range(from, from + pageSize - 1);
  if (error) console.error("searchProducts", error.message);
  return { items: (data ?? []).map(toProduct), total: count ?? 0 };
}

export async function relatedProducts(p: Product, limit = 4) {
  const sameCategory = p.categorySlug ? await searchProducts({ category: [p.categorySlug], exclude: p.slug, pageSize: limit }) : { items: [] };
  if (sameCategory.items.length >= limit) return sameCategory.items;
  const sameBrand = await searchProducts({ brand: [p.companySlug], exclude: p.slug, pageSize: limit });
  const seen = new Set(sameCategory.items.map((x) => x.slug));
  return [...sameCategory.items, ...sameBrand.items.filter((x) => !seen.has(x.slug))].slice(0, limit);
}

export async function allProductSlugs(): Promise<string[]> {
  "use cache";
  cacheTag("catalogue");
  cacheLife("hours");
  const db = supabaseAdmin();
  if (!db) return [];
  const slugs: string[] = [];
  for (let from = 0; ; from += 1000) {
    const { data } = await db.from("products").select("slug").eq("active", true).range(from, from + 999);
    slugs.push(...(data ?? []).map((r) => String(r.slug)));
    if (!data || data.length < 1000) break;
  }
  return slugs;
}

export async function productNames(): Promise<{ slug: string; name: string }[]> {
  "use cache";
  cacheTag("catalogue");
  cacheLife("hours");
  const db = supabaseAdmin();
  if (!db) return [];
  const { data } = await db.from("products").select("slug, name").eq("active", true).order("name").limit(5000);
  return (data ?? []).map((r) => ({ slug: String(r.slug), name: String(r.name) }));
}
