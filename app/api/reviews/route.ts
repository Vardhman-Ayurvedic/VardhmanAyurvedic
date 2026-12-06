import { getProduct } from "@/lib/catalogue";
import { notifyStore, rowsToHtml } from "@/lib/server/email";
import { supabaseAdmin } from "@/lib/server/supabase";
import { bad, clean } from "@/lib/server/validate";

const MAX_FILE = 8 * 1024 * 1024;

export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return bad("Invalid submission");
  }
  if (clean(form.get("website"))) return Response.json({ ok: true, delivered: true });

  const r = {
    product_slug: clean(form.get("productSlug"), 120),
    name: clean(form.get("name"), 80),
    city: clean(form.get("city"), 80),
    rating: Number(form.get("rating")),
    title: clean(form.get("title"), 120),
    body: clean(form.get("body"), 2000),
    instagram_url: clean(form.get("instagramUrl"), 300),
  };

  const product = r.product_slug ? await getProduct(r.product_slug) : null;
  if (r.product_slug && !product) return bad("Please pick a product from the list");
  if (!r.name || !r.body) return bad("Please add your name and your experience");
  if (!(r.rating >= 1 && r.rating <= 5)) return bad("Please choose a star rating");
  if (r.instagram_url && !/^https:\/\/(www\.)?instagram\.com\//.test(r.instagram_url)) return bad("Instagram link must start with https://instagram.com/");
  if (!form.get("consent")) return bad("Please confirm we can publish your review");

  const db = supabaseAdmin();
  let saved = false;
  if (db) {
    let media_path: string | null = null;
    const file = form.get("photo");
    if (file instanceof File && file.size > 0) {
      if (file.size > MAX_FILE || !file.type.startsWith("image/")) return bad("Photo must be an image under 8 MB");
      const path = `${crypto.randomUUID()}-${file.name.replace(/[^\w.-]/g, "_")}`;
      const up = await db.storage.from("review-media").upload(path, Buffer.from(await file.arrayBuffer()), { contentType: file.type });
      if (!up.error) media_path = path;
    }
    const { error } = await db.from("reviews").insert({ ...r, product_slug: r.product_slug || null, media_path, status: "pending" });
    if (error) console.error("Review insert failed", error.message);
    else saved = true;
  }

  const emailed = await notifyStore(
    `New review to approve from ${r.name}`,
    rowsToHtml("New customer review (pending approval)", [
      ["Product", product?.name ?? "General"],
      ["Name", `${r.name}${r.city ? `, ${r.city}` : ""}`],
      ["Rating", `${r.rating} / 5`],
      ["Title", r.title],
      ["Review", r.body],
      ["Instagram", r.instagram_url],
    ]),
  );

  return Response.json({ ok: true, delivered: saved || emailed });
}
