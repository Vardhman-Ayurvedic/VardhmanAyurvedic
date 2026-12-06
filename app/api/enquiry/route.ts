import { notifyStore, rowsToHtml } from "@/lib/server/email";
import { supabaseAdmin } from "@/lib/server/supabase";
import { bad, clean, isEmail, isPhone } from "@/lib/server/validate";

const KINDS = ["product", "wholesale", "retail", "general"] as const;
const MAX_FILE = 5 * 1024 * 1024;
const FILE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "application/pdf"];

export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return bad("Invalid form submission");
  }

  if (clean(form.get("website"))) return Response.json({ ok: true, delivered: true }); // honeypot

  const kind = clean(form.get("kind")) as (typeof KINDS)[number];
  if (!KINDS.includes(kind)) return bad("Unknown enquiry type");

  const e = {
    kind,
    name: clean(form.get("name"), 120),
    phone: clean(form.get("phone"), 20),
    email: clean(form.get("email"), 160),
    business_name: clean(form.get("businessName"), 160),
    city: clean(form.get("city"), 80),
    gst: clean(form.get("gst"), 20),
    buyer_type: clean(form.get("buyerType"), 20),
    product_slug: clean(form.get("productSlug"), 120),
    product_name: clean(form.get("productName"), 200),
    requirements: clean(form.get("requirements"), 2000),
    quantity: clean(form.get("quantity"), 120),
    message: clean(form.get("message"), 2000),
  };

  if (!e.name) return bad("Please enter your name");
  if (!isPhone(e.phone)) return bad("Please enter a valid phone number");
  if (e.email && !isEmail(e.email)) return bad("Please enter a valid email");
  if (kind === "wholesale" && (!e.business_name || !e.requirements)) return bad("Please add your business name and requirements");
  if (!form.get("consent")) return bad("Please agree to be contacted");

  const file = form.get("prescription");
  let attachment: { filename: string; content: string } | undefined;
  let buffer: Buffer | undefined;
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_FILE) return bad("Prescription file must be under 5 MB");
    if (!FILE_TYPES.includes(file.type)) return bad("Prescription must be an image or PDF");
    buffer = Buffer.from(await file.arrayBuffer());
    attachment = { filename: file.name.replace(/[^\w.-]/g, "_"), content: buffer.toString("base64") };
  }

  const db = supabaseAdmin();
  let saved = false;
  if (db) {
    let prescription_path: string | null = null;
    if (buffer && attachment) {
      const path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}-${attachment.filename}`;
      const up = await db.storage.from("prescriptions").upload(path, buffer, { contentType: (file as File).type });
      if (!up.error) prescription_path = path;
      else console.error("Prescription upload failed", up.error.message);
    }
    const { error } = await db.from("enquiries").insert({ ...e, prescription_path });
    if (error) console.error("Enquiry insert failed", error.message);
    else saved = true;
  }

  const emailed = await notifyStore(
    `New ${kind} enquiry${e.product_name ? `: ${e.product_name}` : ""} from ${e.name}`,
    rowsToHtml(`New ${kind} enquiry`, [
      ["Name", e.name],
      ["Phone", e.phone],
      ["Email", e.email],
      ["Business", e.business_name],
      ["City", e.city],
      ["GST", e.gst],
      ["Buyer type", e.buyer_type],
      ["Product", e.product_name],
      ["Requirements", e.requirements],
      ["Quantity", e.quantity],
      ["Message", e.message],
      ["Prescription", attachment ? "Attached" : null],
    ]),
    { replyTo: e.email || undefined, attachments: attachment ? [attachment] : undefined },
  );

  return Response.json({ ok: true, delivered: saved || emailed });
}
