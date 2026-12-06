import { cacheLife, cacheTag } from "next/cache";
import { supabaseAdmin } from "@/lib/server/supabase";
import type { Review } from "@/lib/types";

// Approved customer reviews from Supabase. Cached and tagged so approving a review
// in the admin dashboard updates the public pages straight away.
export async function getApprovedReviews(): Promise<Review[]> {
  "use cache";
  cacheTag("reviews");
  cacheLife("hours");

  const db = supabaseAdmin();
  if (!db) return [];
  const { data, error } = await db
    .from("reviews")
    .select("id, product_slug, name, city, rating, title, body, created_at")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(60);
  if (error || !data) return [];
  return data.map((r) => ({
    id: String(r.id),
    productSlug: r.product_slug ?? "",
    name: r.name,
    city: r.city ?? "",
    rating: r.rating,
    title: r.title ?? "",
    body: r.body,
    date: r.created_at,
    isDemo: false,
  }));
}

export async function publicReviews(demo: Review[]) {
  const approved = await getApprovedReviews();
  return approved.length ? approved : demo;
}
