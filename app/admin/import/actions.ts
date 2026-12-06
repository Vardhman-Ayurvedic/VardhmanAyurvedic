"use server";

import { revalidatePath, updateTag } from "next/cache";
import { slugify } from "@/lib/catalogue-shared";
import { requireAdmin } from "@/lib/server/admin-auth";
import { planImport, readSheet } from "@/lib/server/excel";
import { fetchShopifyFeed, importFeedProducts, storeOrigin, type FeedProduct, type ImportOptions } from "@/lib/server/shopify";
import { supabaseAdmin } from "@/lib/server/supabase";
import type { Classification } from "@/lib/types";

export type ExcelResult = Awaited<ReturnType<typeof planImport>> & { error?: string; applied?: boolean };

async function sheetFrom(formData: FormData) {
  const file = formData.get("file");
  if (!(file instanceof File) || !file.size) throw new Error("Choose an Excel (.xlsx) or CSV file");
  if (!/\.(xlsx|csv)$/i.test(file.name)) throw new Error("Use an .xlsx or .csv file");
  if (file.size > 3.5 * 1024 * 1024) throw new Error("File is larger than 3.5 MB. Split it into smaller files.");
  return readSheet(file);
}

const empty = { plan: [], rowErrors: [], summary: { create: 0, update: 0, failed: 0, newBrands: 0 } };

export async function previewExcel(formData: FormData): Promise<ExcelResult> {
  await requireAdmin();
  try {
    const rows = await sheetFrom(formData);
    if (!rows.length) return { ...empty, error: "No product rows found. Check the first row has the column headings." };
    return await planImport(rows, false);
  } catch (e) {
    return { ...empty, error: e instanceof Error ? e.message : "Could not read the file" };
  }
}

export async function applyExcel(formData: FormData): Promise<ExcelResult> {
  await requireAdmin();
  try {
    const result = await planImport(await sheetFrom(formData), true);
    updateTag("catalogue");
    revalidatePath("/", "layout");
    return { ...result, applied: true };
  } catch (e) {
    return { ...empty, error: e instanceof Error ? e.message : "Import failed" };
  }
}

export async function loadFeed(url: string): Promise<{ origin?: string; products?: FeedProduct[]; vendor?: string; error?: string }> {
  await requireAdmin();
  try {
    const { origin, products } = await fetchShopifyFeed(url);
    if (!products.length) return { error: "No products found on that website." };
    const vendors = new Map<string, number>();
    products.forEach((p) => p.vendor && vendors.set(p.vendor, (vendors.get(p.vendor) ?? 0) + 1));
    const vendor = [...vendors].sort((a, b) => b[1] - a[1])[0]?.[0] ?? new URL(origin).hostname.replace(/^www\./, "").split(".")[0];
    return { origin, products, vendor };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not read that website" };
  }
}

export type FeedImportInput = Omit<ImportOptions, "companySlug" | "sourceOrigin"> & { origin: string; companySlug: string; newBrandName?: string };

export async function importFeedBatch(items: FeedProduct[], input: FeedImportInput) {
  await requireAdmin();
  const db = supabaseAdmin()!;
  const origin = storeOrigin(input.origin);
  let companySlug = input.companySlug;
  if (!companySlug && input.newBrandName?.trim()) {
    companySlug = slugify(input.newBrandName);
    await db.from("companies").upsert({ slug: companySlug, name: input.newBrandName.trim().slice(0, 120), website: origin, active: true }, { onConflict: "slug", ignoreDuplicates: true });
  }
  if (!companySlug) return { created: 0, updated: 0, failed: ["Choose a brand"], companySlug };
  const classes: Classification[] = ["otc", "prescription", "cosmetic", "raw_herb"];
  const result = await importFeedProducts(items.slice(0, 40), {
    companySlug,
    categorySlug: input.categorySlug || null,
    classification: classes.includes(input.classification) ? input.classification : "otc",
    detectCosmetics: Boolean(input.detectCosmetics),
    visible: Boolean(input.visible),
    copyPhotos: Boolean(input.copyPhotos),
    sourceOrigin: origin,
  });
  updateTag("catalogue");
  revalidatePath("/", "layout");
  return { ...result, companySlug };
}
