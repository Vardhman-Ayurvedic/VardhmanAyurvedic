import { adminApiGuard } from "@/lib/server/admin-auth";
import { supabaseAdmin } from "@/lib/server/supabase";

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const FOLDERS = ["products", "brands", "categories", "site"];

export async function POST(req: Request) {
  const denied = await adminApiGuard();
  if (denied) return denied;
  const db = supabaseAdmin();
  if (!db) return Response.json({ error: "Database not connected" }, { status: 503 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const folder = String(form?.get("folder") ?? "site");
  if (!(file instanceof File)) return Response.json({ error: "No file" }, { status: 400 });
  const ext = TYPES[file.type];
  if (!ext) return Response.json({ error: "Use a JPG, PNG or WebP image" }, { status: 400 });
  if (file.size > 4 * 1024 * 1024) return Response.json({ error: "Image must be under 4 MB" }, { status: 400 });

  const path = `${FOLDERS.includes(folder) ? folder : "site"}/${crypto.randomUUID()}.${ext}`;
  const { error } = await db.storage.from("site-media").upload(path, Buffer.from(await file.arrayBuffer()), { contentType: file.type, cacheControl: "31536000" });
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ url: db.storage.from("site-media").getPublicUrl(path).data.publicUrl });
}
