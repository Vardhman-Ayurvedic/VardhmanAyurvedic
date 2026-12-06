import { supabaseAdmin } from "@/lib/server/supabase";

export async function loadOptions() {
  const db = supabaseAdmin()!;
  const [{ data: companies }, { data: categories }] = await Promise.all([
    db.from("companies").select("slug, name").order("name"),
    db.from("categories").select("slug, name").order("sort_order").order("name"),
  ]);
  return { companies: companies ?? [], categories: categories ?? [] };
}
