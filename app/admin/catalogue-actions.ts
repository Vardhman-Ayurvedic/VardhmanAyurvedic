"use server";

import { updateTag } from "next/cache";
import { slugify } from "@/lib/catalogue-shared";
import { CONTENT_KEYS } from "@/lib/content";
import { requireAdmin } from "@/lib/server/admin-auth";
import { supabaseAdmin } from "@/lib/server/supabase";
import type { Classification } from "@/lib/types";

const CLASSES: Classification[] = ["otc", "prescription", "cosmetic", "raw_herb"];
const str = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const num = (v: unknown) => (Number.isFinite(Number(v)) ? Math.round(Number(v)) : NaN);

async function db() {
  await requireAdmin();
  const client = supabaseAdmin();
  if (!client) throw new Error("Database not connected");
  return client;
}

async function uniqueSlug(table: "products" | "companies" | "categories", base: string) {
  const client = supabaseAdmin()!;
  let slug = base || "item";
  for (let n = 2; ; n++) {
    const { data } = await client.from(table).select("slug").eq("slug", slug).maybeSingle();
    if (!data) return slug;
    slug = `${base}-${n}`;
  }
}

export type ProductInput = {
  originalSlug?: string;
  name: string;
  companySlug: string;
  categorySlug: string | null;
  classification: Classification;
  form: string;
  purchasable: boolean;
  wholesaleAvailable: boolean;
  shortDescription: string;
  description: string;
  highlights: string[];
  ingredients: { name: string; quantity?: string }[];
  concerns: string[];
  howToUse: string;
  storage: string;
  images: string[];
  featured: boolean;
  bestseller: boolean;
  active: boolean;
  variants: { id?: string; label: string; mrp: number; price: number; inStock: boolean }[];
};

export async function saveProduct(input: ProductInput): Promise<{ ok: boolean; slug?: string; error?: string }> {
  const client = await db();
  const name = str(input.name, 200);
  if (!name) return { ok: false, error: "Product name is required" };
  if (!CLASSES.includes(input.classification)) return { ok: false, error: "Choose a product type" };
  const { data: company } = await client.from("companies").select("slug, name").eq("slug", input.companySlug).maybeSingle();
  if (!company) return { ok: false, error: "Choose a brand" };

  const variants = (input.variants ?? [])
    .map((v) => ({ id: str(v.id, 120), label: str(v.label, 60), price: num(v.price), mrp: num(v.mrp), inStock: Boolean(v.inStock) }))
    .filter((v) => v.label);
  if (!variants.length) return { ok: false, error: "Add at least one pack size with a price" };
  if (new Set(variants.map((v) => v.label.toLowerCase())).size !== variants.length) return { ok: false, error: "Pack sizes must be different" };
  for (const v of variants) {
    if (!(v.price >= 0)) return { ok: false, error: `Enter a price for ${v.label}` };
    if (!(v.mrp >= v.price)) v.mrp = v.price;
  }

  const slug = input.originalSlug || (await uniqueSlug("products", slugify(`${company.name} ${name}`)));
  const row = {
    slug,
    name,
    company_slug: company.slug,
    category_slug: input.categorySlug || null,
    classification: input.classification,
    form: str(input.form, 60),
    purchasable: input.classification !== "prescription" && Boolean(input.purchasable),
    wholesale_available: Boolean(input.wholesaleAvailable),
    short_description: str(input.shortDescription, 400),
    description: str(input.description, 8000),
    highlights: (input.highlights ?? []).map((h) => str(h, 200)).filter(Boolean).slice(0, 12),
    ingredients: (input.ingredients ?? []).map((i) => ({ name: str(i.name, 120), ...(str(i.quantity, 40) && { quantity: str(i.quantity, 40) }) })).filter((i) => i.name).slice(0, 40),
    concerns: (input.concerns ?? []).map((c) => str(c, 40)).filter(Boolean),
    how_to_use: str(input.howToUse, 2000),
    storage: str(input.storage, 500),
    images: (input.images ?? []).map((i) => str(i, 600)).filter((i) => /^https?:\/\//.test(i)).slice(0, 10),
    featured: Boolean(input.featured),
    bestseller: Boolean(input.bestseller),
    active: Boolean(input.active),
    updated_at: new Date().toISOString(),
  };
  const { error } = await client.from("products").upsert(row);
  if (error) return { ok: false, error: error.message };

  const keep = variants.map((v) => v.id || `${slug}-${slugify(v.label)}`);
  const { data: existing } = await client.from("product_variants").select("id").eq("product_slug", slug);
  const remove = (existing ?? []).map((v) => String(v.id)).filter((id) => !keep.includes(id));
  if (remove.length) await client.from("product_variants").delete().in("id", remove);
  const { error: vErr } = await client
    .from("product_variants")
    .upsert(variants.map((v, i) => ({ id: keep[i], product_slug: slug, label: v.label, mrp: v.mrp, price: v.price, in_stock: v.inStock, sort_order: i })));
  if (vErr) return { ok: false, error: vErr.message };

  updateTag("catalogue");
  return { ok: true, slug };
}

export async function setProductVisible(slug: string, active: boolean) {
  const client = await db();
  await client.from("products").update({ active, updated_at: new Date().toISOString() }).eq("slug", slug);
  updateTag("catalogue");
}

export async function setProductStock(slug: string, inStock: boolean) {
  const client = await db();
  await client.from("product_variants").update({ in_stock: inStock }).eq("product_slug", slug);
  updateTag("catalogue");
}

export async function bulkProducts(op: "show" | "hide" | "in" | "out" | "delete", slugs: string[]) {
  const client = await db();
  const list = slugs.map((s) => str(s, 120)).filter(Boolean).slice(0, 1000);
  if (!list.length) return;
  if (op === "show" || op === "hide") await client.from("products").update({ active: op === "show" }).in("slug", list);
  if (op === "in" || op === "out") await client.from("product_variants").update({ in_stock: op === "in" }).in("product_slug", list);
  if (op === "delete") await client.from("products").delete().in("slug", list);
  updateTag("catalogue");
}

export type CompanyInput = { originalSlug?: string; name: string; tagline: string; description: string; website: string; logoUrl: string; active: boolean };

export async function saveCompany(input: CompanyInput): Promise<{ ok: boolean; error?: string }> {
  const client = await db();
  const name = str(input.name, 120);
  if (!name) return { ok: false, error: "Brand name is required" };
  const slug = input.originalSlug || (await uniqueSlug("companies", slugify(name)));
  const { error } = await client.from("companies").upsert({
    slug,
    name,
    tagline: str(input.tagline, 160),
    description: str(input.description, 2000),
    website: str(input.website, 300) || null,
    logo_url: str(input.logoUrl, 600) || null,
    active: Boolean(input.active),
  });
  if (error) return { ok: false, error: error.message };
  updateTag("catalogue");
  return { ok: true };
}

export async function deleteCompany(slug: string): Promise<{ ok: boolean; error?: string }> {
  const client = await db();
  const { count } = await client.from("products").select("slug", { count: "exact", head: true }).eq("company_slug", slug);
  if (count) return { ok: false, error: `This brand has ${count} products. Hide the brand instead, or delete its products first.` };
  await client.from("companies").delete().eq("slug", slug);
  updateTag("catalogue");
  return { ok: true };
}

export type CategoryInput = { originalSlug?: string; name: string; short: string; description: string; imageUrl: string; active: boolean; sortOrder: number };

export async function saveCategory(input: CategoryInput): Promise<{ ok: boolean; error?: string }> {
  const client = await db();
  const name = str(input.name, 120);
  if (!name) return { ok: false, error: "Category name is required" };
  const slug = input.originalSlug || (await uniqueSlug("categories", slugify(name)));
  const { error } = await client.from("categories").upsert({
    slug,
    name,
    short: str(input.short, 160),
    description: str(input.description, 1000),
    image_url: str(input.imageUrl, 600) || null,
    active: Boolean(input.active),
    sort_order: num(input.sortOrder) || 0,
  });
  if (error) return { ok: false, error: error.message };
  updateTag("catalogue");
  return { ok: true };
}

export async function deleteCategory(slug: string) {
  const client = await db();
  await client.from("products").update({ category_slug: null }).eq("category_slug", slug);
  await client.from("categories").delete().eq("slug", slug);
  updateTag("catalogue");
}

export async function saveContent(key: string, value: unknown): Promise<{ ok: boolean; error?: string }> {
  const client = await db();
  if (!(CONTENT_KEYS as readonly string[]).includes(key)) return { ok: false, error: "Unknown section" };
  if (typeof value !== "object" || value === null) return { ok: false, error: "Invalid content" };
  if (JSON.stringify(value).length > 100_000) return { ok: false, error: "Content is too long" };
  const { error } = await client.from("site_content").upsert({ key, value, updated_at: new Date().toISOString() });
  if (error) return { ok: false, error: error.message };
  updateTag("content");
  return { ok: true };
}
