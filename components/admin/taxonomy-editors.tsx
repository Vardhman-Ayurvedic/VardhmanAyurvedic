"use client";

import { useState, useTransition } from "react";
import { ChevronDown, Plus } from "lucide-react";
import { deleteCategory, deleteCompany, saveCategory, saveCompany, type CategoryInput, type CompanyInput } from "@/app/admin/catalogue-actions";
import { ImageField } from "@/components/admin/image-field";

const input = "h-11 w-full rounded-2xl border border-line bg-white px-4 text-sm outline-none focus:border-botanical";
const label = "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest";

function Row({ title, subtitle, image, active, children, defaultOpen = false }: { title: string; subtitle: string; image: string; active: boolean; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="card overflow-hidden">
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-4 p-4 text-left">
        <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-ivory font-serif text-lg text-earth-deep">
          {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
          {image ? <img src={image} alt="" className="h-full w-full object-contain" /> : title.slice(0, 1)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold text-forest">{title || "New"}</span>
          <span className="block truncate text-xs text-muted">{subtitle}</span>
        </span>
        {!active && <span className="rounded-full bg-rx/10 px-2.5 py-0.5 text-[0.65rem] font-bold uppercase text-rx">Hidden</span>}
        <ChevronDown className={`h-5 w-5 text-muted transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="border-t border-line p-5">{children}</div>}
    </div>
  );
}

function useSaver() {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const run = (fn: () => Promise<{ ok: boolean; error?: string } | void>, okText = "Saved") =>
    start(async () => {
      const r = await fn();
      setMsg(r && !r.ok ? { ok: false, text: r.error ?? "Could not save" } : { ok: true, text: okText });
    });
  return { pending, msg, run };
}

export function BrandForm({ initial, count }: { initial: CompanyInput; count: number }) {
  const [b, setB] = useState(initial);
  const { pending, msg, run } = useSaver();
  const isNew = !initial.originalSlug;
  const body = (
    <div className="grid gap-4 md:grid-cols-2">
      <label className="block"><span className={label}>Brand name</span><input value={b.name} onChange={(e) => setB({ ...b, name: e.target.value })} className={input} /></label>
      <label className="block"><span className={label}>Website</span><input value={b.website} onChange={(e) => setB({ ...b, website: e.target.value })} placeholder="https://" className={input} /></label>
      <label className="block md:col-span-2"><span className={label}>Tagline</span><input value={b.tagline} onChange={(e) => setB({ ...b, tagline: e.target.value })} className={input} /></label>
      <label className="block md:col-span-2"><span className={label}>About the brand</span><textarea value={b.description} onChange={(e) => setB({ ...b, description: e.target.value })} rows={3} className={`${input} h-auto py-3`} /></label>
      <ImageField label="Logo" value={b.logoUrl} onChange={(logoUrl) => setB({ ...b, logoUrl })} folder="brands" hint="PNG with a transparent background looks best." />
      <div className="space-y-4">
        <label className="flex items-center gap-2.5 text-sm"><input type="checkbox" checked={b.active} onChange={(e) => setB({ ...b, active: e.target.checked })} className="h-5 w-5 accent-forest" />Show this brand and its products on the website</label>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" disabled={pending} onClick={() => run(async () => { const r = await saveCompany(b); if (r.ok && isNew) setB(initial); return r; })} className="h-11 rounded-full bg-forest px-6 text-sm font-semibold text-ivory disabled:opacity-60">{pending ? "Saving..." : isNew ? "Add brand" : "Save brand"}</button>
          {!isNew && <button type="button" disabled={pending} onClick={() => confirm(`Delete ${b.name}?`) && run(() => deleteCompany(initial.originalSlug!), "Deleted")} className="h-11 rounded-full px-4 text-sm font-semibold text-rx hover:bg-rx/5">Delete</button>}
          {msg && <span className={`text-sm ${msg.ok ? "text-botanical" : "text-rx"}`}>{msg.text}</span>}
        </div>
      </div>
    </div>
  );
  if (isNew) return <div className="card p-5">{body}</div>;
  return <Row title={b.name} subtitle={`${count} products${b.tagline ? ` · ${b.tagline}` : ""}`} image={b.logoUrl} active={b.active}>{body}</Row>;
}

export function CategoryForm({ initial, count }: { initial: CategoryInput; count: number }) {
  const [c, setC] = useState(initial);
  const { pending, msg, run } = useSaver();
  const isNew = !initial.originalSlug;
  const body = (
    <div className="grid gap-4 md:grid-cols-2">
      <label className="block"><span className={label}>Category name</span><input value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} className={input} /></label>
      <label className="block"><span className={label}>Display order</span><input type="number" value={c.sortOrder} onChange={(e) => setC({ ...c, sortOrder: Number(e.target.value) })} className={input} /></label>
      <label className="block md:col-span-2"><span className={label}>Short line</span><input value={c.short} onChange={(e) => setC({ ...c, short: e.target.value })} className={input} /></label>
      <label className="block md:col-span-2"><span className={label}>Description</span><textarea value={c.description} onChange={(e) => setC({ ...c, description: e.target.value })} rows={2} className={`${input} h-auto py-3`} /></label>
      <ImageField label="Category image" value={c.imageUrl} onChange={(imageUrl) => setC({ ...c, imageUrl })} folder="categories" />
      <div className="space-y-4">
        <label className="flex items-center gap-2.5 text-sm"><input type="checkbox" checked={c.active} onChange={(e) => setC({ ...c, active: e.target.checked })} className="h-5 w-5 accent-forest" />Show on website</label>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" disabled={pending} onClick={() => run(async () => { const r = await saveCategory(c); if (r.ok && isNew) setC(initial); return r; })} className="h-11 rounded-full bg-forest px-6 text-sm font-semibold text-ivory disabled:opacity-60">{pending ? "Saving..." : isNew ? "Add category" : "Save category"}</button>
          {!isNew && <button type="button" disabled={pending} onClick={() => confirm(`Delete ${c.name}? Its products stay, without a category.`) && run(() => deleteCategory(initial.originalSlug!), "Deleted")} className="h-11 rounded-full px-4 text-sm font-semibold text-rx hover:bg-rx/5">Delete</button>}
          {msg && <span className={`text-sm ${msg.ok ? "text-botanical" : "text-rx"}`}>{msg.text}</span>}
        </div>
      </div>
    </div>
  );
  if (isNew) return <div className="card p-5">{body}</div>;
  return <Row title={c.name} subtitle={`${count} products${c.short ? ` · ${c.short}` : ""}`} image={c.imageUrl} active={c.active}>{body}</Row>;
}

export function AddNew({ label: text, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return open ? (
    <div>{children}</div>
  ) : (
    <button type="button" onClick={() => setOpen(true)} className="inline-flex h-11 items-center gap-2 rounded-full border border-dashed border-forest/40 px-5 text-sm font-semibold text-forest hover:bg-sage-soft"><Plus className="h-4 w-4" />{text}</button>
  );
}
