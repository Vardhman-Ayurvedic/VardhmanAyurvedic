import { supabaseAdmin } from "@/lib/server/supabase";

// Total products (visible or hidden) per brand or category, counted in the database.
export async function productCounts(column: "company_slug" | "category_slug") {
  const db = supabaseAdmin()!;
  const kind = column === "company_slug" ? "company" : "category";
  const { data, error } = await db.rpc("product_counts");
  if (!error) return new Map(((data ?? []) as { kind: string; slug: string; total: number }[]).filter((r) => r.kind === kind).map((r) => [r.slug, Number(r.total)]));

  // Database function not deployed yet: count by paging through products instead.
  const counts = new Map<string, number>();
  for (let from = 0; ; from += 1000) {
    const { data: rows } = await db.from("products").select(column).range(from, from + 999);
    for (const r of rows ?? []) {
      const k = (r as Record<string, string | null>)[column];
      if (k) counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    if (!rows || rows.length < 1000) break;
  }
  return counts;
}
