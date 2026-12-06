import { supabaseAdmin } from "@/lib/server/supabase";

export async function productCounts(column: "company_slug" | "category_slug") {
  const db = supabaseAdmin()!;
  const counts = new Map<string, number>();
  for (let from = 0; ; from += 1000) {
    const { data } = await db.from("products").select(column).range(from, from + 999);
    for (const r of data ?? []) {
      const k = (r as Record<string, string | null>)[column];
      if (k) counts.set(k, (counts.get(k) ?? 0) + 1);
    }
    if (!data || data.length < 1000) break;
  }
  return counts;
}
