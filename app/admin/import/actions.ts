"use server";

import { revalidatePath, updateTag } from "next/cache";
import { slugify } from "@/lib/catalogue-shared";
import { requireAdmin } from "@/lib/server/admin-auth";
import { BATCH_ROWS, COLUMNS, type SheetRow } from "@/lib/excel-sheet";
import { planImport } from "@/lib/server/excel";
import { fetchShopifyFeed, importFeedProducts, storeOrigin, type FeedProduct, type ImportOptions } from "@/lib/server/shopify";
import { supabaseAdmin } from "@/lib/server/supabase";
import type { Classification } from "@/lib/types";

export type ExcelResult = Awaited<ReturnType<typeof planImport>>;

// The browser reads the file and sends it in batches, so each call stays well inside
// the server's time and size limits.
function cleanRows(input: unknown): SheetRow[] {
  if (!Array.isArray(input) || input.length > BATCH_ROWS * 2) throw new Error("Batch is too large");
  const keys = new Set<string>(COLUMNS.map((c) => c.key));
  return input.map((raw) => {
    const r = (raw ?? {}) as Record<string, unknown>;
    const row: SheetRow = { _row: Number(r._row) || 0 };
    for (const [k, v] of Object.entries(r)) if (keys.has(k) && v !== undefined && v !== null && v !== "") (row as Record<string, unknown>)[k] = String(v).slice(0, 8000);
    return row;
  });
}

export async function checkExcelBatch(rows: unknown): Promise<ExcelResult | { error: string }> {
  await requireAdmin();
  try {
    return await planImport(cleanRows(rows), false);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not check these rows" };
  }
}

export async function importExcelBatch(rows: unknown): Promise<ExcelResult | { error: string }> {
  await requireAdmin();
  try {
    return await planImport(cleanRows(rows), true);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Import failed" };
  }
}

export async function finishExcelImport() {
  await requireAdmin();
  updateTag("catalogue");
  revalidatePath("/", "layout");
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
