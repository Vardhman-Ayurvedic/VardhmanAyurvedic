import { Database } from "lucide-react";
import { setEnquiryStatus, setOrderStatus, setReviewStatus } from "@/app/admin/actions";
import { getProduct } from "@/lib/catalogue";
import { supabaseAdmin } from "@/lib/server/supabase";
import { inr } from "@/lib/site";
import { ORDER_STATUSES, statusLabel } from "@/lib/orders";

export function Notice({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="card mx-auto max-w-2xl p-8 sm:p-10">
      <span className="text-botanical">{icon}</span>
      <h2 className="mt-4 font-serif text-2xl text-forest">{title}</h2>
      <p className="mt-3 text-sm leading-relaxed text-muted">{children}</p>
    </div>
  );
}

export function DbMissing() {
  return (
    <Notice title="Database not connected" icon={<Database className="h-8 w-8" />}>
      Add <code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> and <code>SUPABASE_SERVICE_ROLE_KEY</code>, then run the database migrations.
    </Notice>
  );
}

const customerWhatsApp = (phone: string, text: string) =>
  `https://wa.me/91${String(phone).replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(text)}`;

const fmt = (d: string) => new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

export function StatusSelect({ action, id, value, options }: { action: (f: FormData) => Promise<void>; id: string | number; value: string; options: string[] }) {
  return (
    <form action={action} className="flex items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <select name="status" defaultValue={value} className="h-9 rounded-full border border-line bg-white px-3 text-xs font-semibold text-forest">
        {options.map((o) => <option key={o} value={o}>{o.replace("_", " ")}</option>)}
      </select>
      <button className="h-9 rounded-full bg-forest px-3 text-xs font-semibold text-ivory">Save</button>
    </form>
  );
}

export async function OrdersTab() {
  const { data: orders } = await supabaseAdmin()!.from("orders").select("*").order("created_at", { ascending: false }).limit(100);
  if (!orders?.length) return <p className="text-muted">No orders yet.</p>;
  return (
    <div className="space-y-3">
      {orders.map((o) => (
        <details key={o.id} className="card p-5">
          <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3">
            <span>
              <span className="font-semibold text-forest">{o.id}</span>
              <span className="ml-3 text-sm text-muted">{o.customer_name} · {o.city} · {fmt(o.created_at)}</span>
            </span>
            <span className="flex items-center gap-3 text-sm">
              <span className="rounded-full bg-sage-soft px-3 py-1 text-xs font-semibold text-forest">{o.payment_method === "cod" ? "COD" : "Online"}</span>
              <span className="rounded-full bg-ivory px-3 py-1 text-xs font-semibold capitalize text-earth-deep">{String(o.status).replace("_", " ")}</span>
              <span className="font-semibold text-forest">{inr(o.total)}</span>
            </span>
          </summary>
          <div className="mt-5 grid gap-6 border-t border-line pt-5 md:grid-cols-2">
            <div className="text-sm">
              <p className="font-semibold text-forest">Deliver to</p>
              <p className="mt-1 text-muted">{o.customer_name}<br />{o.address}<br />{o.city}, {o.state} {o.pincode}</p>
              <p className="mt-2"><a href={`tel:${o.phone}`} className="text-botanical underline">{o.phone}</a> · <a href={customerWhatsApp(o.phone, `Hello ${o.customer_name}, this is Vardhman Ayurvedic about your order ${o.id}.`)} target="_blank" rel="noopener noreferrer" className="text-botanical underline">WhatsApp</a>{o.email ? ` · ${o.email}` : ""}</p>
              {o.notes && <p className="mt-2 text-muted">Note: {o.notes}</p>}
            </div>
            <div className="text-sm">
              <p className="font-semibold text-forest">Items</p>
              <ul className="mt-1 space-y-1 text-muted">
                {(o.items as { name: string; variant: string; quantity: number; price: number }[]).map((i, n) => (
                  <li key={n}>{i.quantity} x {i.name} ({i.variant}) · {inr(i.price * i.quantity)}</li>
                ))}
                <li>Delivery: {o.shipping ? inr(o.shipping) : "Free"}</li>
              </ul>
              <form action={setOrderStatus} className="mt-4 space-y-2">
                <input type="hidden" name="id" value={o.id} />
                <div className="flex flex-wrap gap-2">
                  <select name="status" defaultValue={o.status} className="h-9 rounded-full border border-line bg-white px-3 text-xs font-semibold text-forest">
                    {ORDER_STATUSES.map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
                  </select>
                  <input name="note" placeholder="Note for customer (optional), e.g. courier + tracking no." className="h-9 min-w-56 flex-1 rounded-full border border-line bg-white px-3 text-xs" />
                  <button className="h-9 rounded-full bg-forest px-4 text-xs font-semibold text-ivory">Update</button>
                </div>
                <p className="text-[0.7rem] text-muted">The customer sees this on their order page and gets an email when the status changes.</p>
              </form>
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}

export async function EnquiriesTab() {
  const db = supabaseAdmin()!;
  const { data: rows } = await db.from("enquiries").select("*").order("created_at", { ascending: false }).limit(100);
  if (!rows?.length) return <p className="text-muted">No enquiries yet.</p>;
  const paths = rows.map((r) => r.prescription_path).filter(Boolean) as string[];
  const signed = paths.length ? (await db.storage.from("prescriptions").createSignedUrls(paths, 3600)).data ?? [] : [];
  const urlFor = (p: string) => signed.find((s) => s.path === p)?.signedUrl ?? undefined;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {rows.map((e) => (
        <div key={e.id} className="card p-5 text-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="rounded-full bg-sage-soft px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-forest">{e.kind}</span>
              <p className="mt-2 font-semibold text-forest">{e.business_name ? `${e.business_name} · ` : ""}{e.name}</p>
              <p className="text-xs text-muted">{fmt(e.created_at)}</p>
            </div>
            <StatusSelect action={setEnquiryStatus} id={e.id} value={e.status} options={["new", "contacted", "closed"]} />
          </div>
          <dl className="mt-3 space-y-1 text-muted">
            <div><a href={`tel:${e.phone}`} className="text-botanical underline">{e.phone}</a>{e.email ? ` · ${e.email}` : ""}{e.city ? ` · ${e.city}` : ""}</div>
            {e.product_name && <div><span className="font-semibold text-forest">Product:</span> {e.product_name}</div>}
            {e.requirements && <div><span className="font-semibold text-forest">Needs:</span> {e.requirements}</div>}
            {e.quantity && <div><span className="font-semibold text-forest">Qty:</span> {e.quantity}</div>}
            {e.gst && <div><span className="font-semibold text-forest">GST:</span> {e.gst}</div>}
            {e.message && <div className="whitespace-pre-wrap">{e.message}</div>}
            {e.prescription_path && urlFor(e.prescription_path) && (
              <div><a href={urlFor(e.prescription_path)} target="_blank" rel="noopener noreferrer" className="font-semibold text-rx underline">View prescription</a></div>
            )}
          </dl>
        </div>
      ))}
    </div>
  );
}

export async function ReviewsTab() {
  const { data: rows } = await supabaseAdmin()!.from("reviews").select("*").order("status", { ascending: false }).order("created_at", { ascending: false }).limit(100);
  if (!rows?.length) return <p className="text-muted">No reviews submitted yet.</p>;
  const names = new Map((await Promise.all([...new Set(rows.map((r) => r.product_slug).filter(Boolean))].map(async (slug) => [slug, (await getProduct(slug))?.name ?? slug] as const))));
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {rows.map((r) => (
        <div key={r.id} className="card p-5 text-sm">
          <div className="flex items-center justify-between">
            <span className={`rounded-full px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wider ${r.status === "approved" ? "bg-sage-soft text-forest" : r.status === "rejected" ? "bg-rx/10 text-rx" : "bg-earth/15 text-earth-deep"}`}>{r.status}</span>
            <span className="text-gold">{"★".repeat(r.rating)}</span>
          </div>
          <p className="mt-3 font-semibold text-forest">{r.title || "Untitled"}</p>
          <p className="mt-1 whitespace-pre-wrap text-muted">{r.body}</p>
          <p className="mt-2 text-xs text-muted">{r.name}{r.city ? `, ${r.city}` : ""} · {r.product_slug ? names.get(r.product_slug) ?? r.product_slug : "General"} · {fmt(r.created_at)}</p>
          {r.instagram_url && <a href={r.instagram_url} target="_blank" rel="noopener noreferrer" className="mt-1 block text-xs text-botanical underline">Instagram link</a>}
          <div className="mt-4 flex gap-2">
            {["approved", "rejected"].map((s) => (
              <form key={s} action={setReviewStatus}>
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="status" value={s} />
                <button disabled={r.status === s} className={`h-9 rounded-full px-4 text-xs font-semibold disabled:opacity-40 ${s === "approved" ? "bg-forest text-ivory" : "border border-rx/40 text-rx"}`}>
                  {s === "approved" ? "Approve" : "Reject"}
                </button>
              </form>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

