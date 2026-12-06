"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { ArrowLeft, ArrowUp, ExternalLink, ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import { saveProduct, type ProductInput } from "@/app/admin/catalogue-actions";
import { uploadImage } from "@/components/admin/image-field";
import { classificationLabel, concerns } from "@/lib/catalogue-shared";
import type { Classification } from "@/lib/types";

type Option = { slug: string; name: string };

const input = "h-11 w-full rounded-2xl border border-line bg-white px-4 text-sm outline-none focus:border-botanical";
const label = "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest";

export function ProductEditor({ initial, companies, categories }: { initial: ProductInput; companies: Option[]; categories: Option[] }) {
  const [p, setP] = useState<ProductInput>(initial);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [pending, start] = useTransition();
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const isNew = !initial.originalSlug;

  const set = <K extends keyof ProductInput>(k: K, v: ProductInput[K]) => {
    setSaved(false);
    setP((x) => ({ ...x, [k]: v }));
  };
  const setVariant = (i: number, patch: Partial<ProductInput["variants"][number]>) => set("variants", p.variants.map((v, n) => (n === i ? { ...v, ...patch } : v)));

  const lines = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean);

  async function addPhotos(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    const list = [...files].slice(0, 10);
    setUploading((n) => n + list.length);
    for (const f of list) {
      try {
        const url = await uploadImage(f, "products");
        setP((x) => ({ ...x, images: [...x.images, url] }));
        setSaved(false);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Upload failed");
      } finally {
        setUploading((n) => n - 1);
      }
    }
  }

  function save() {
    setError("");
    start(async () => {
      const res = await saveProduct(p);
      if (!res.ok) return setError(res.error ?? "Could not save");
      setSaved(true);
      if (isNew && res.slug) router.replace(`/admin/products/${res.slug}?saved=1`);
    });
  }

  return (
    <div className="space-y-6 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/products" className="inline-flex items-center gap-2 text-sm font-semibold text-forest hover:underline"><ArrowLeft className="h-4 w-4" />All products</Link>
        {!isNew && <Link href={`/products/${initial.originalSlug}`} target="_blank" className="inline-flex items-center gap-1.5 text-sm font-semibold text-botanical hover:underline">View on website <ExternalLink className="h-3.5 w-3.5" /></Link>}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="card space-y-4 p-6">
            <label className="block"><span className={label}>Product name</span><input value={p.name} onChange={(e) => set("name", e.target.value)} className={input} /></label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block"><span className={label}>Brand</span>
                <select value={p.companySlug} onChange={(e) => set("companySlug", e.target.value)} className={input}>
                  <option value="">Choose a brand</option>
                  {companies.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
              </label>
              <label className="block"><span className={label}>Category</span>
                <select value={p.categorySlug ?? ""} onChange={(e) => set("categorySlug", e.target.value || null)} className={input}>
                  <option value="">No category</option>
                  {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
              </label>
              <label className="block"><span className={label}>Type</span>
                <select value={p.classification} onChange={(e) => set("classification", e.target.value as Classification)} className={input}>
                  {(Object.keys(classificationLabel) as Classification[]).map((c) => <option key={c} value={c}>{classificationLabel[c]}</option>)}
                </select>
              </label>
              <label className="block"><span className={label}>Form</span><input value={p.form} onChange={(e) => set("form", e.target.value)} placeholder="Tablet, Churna, Oil, Syrup..." className={input} /></label>
            </div>
            <label className="block"><span className={label}>Short description</span><input value={p.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} className={input} /></label>
            <label className="block"><span className={label}>Full description</span><textarea value={p.description} onChange={(e) => set("description", e.target.value)} rows={6} className={`${input} h-auto py-3`} /></label>
          </section>

          <section className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl text-forest">Pack sizes & prices</h2>
              <button type="button" onClick={() => set("variants", [...p.variants, { label: "", mrp: 0, price: 0, inStock: true }])} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-semibold text-forest hover:bg-sage-soft"><Plus className="h-3.5 w-3.5" />Add size</button>
            </div>
            <div className="mt-4 space-y-3">
              {p.variants.map((v, i) => (
                <div key={v.id ?? `new-${i}`} className="grid grid-cols-2 items-end gap-3 rounded-2xl bg-ivory/60 p-3 sm:grid-cols-[1.3fr_1fr_1fr_auto_auto]">
                  <label className="col-span-2 block sm:col-span-1"><span className={label}>Size</span><input value={v.label} onChange={(e) => setVariant(i, { label: e.target.value })} placeholder="100 g, 60 tablets" className={input} /></label>
                  <label className="block"><span className={label}>MRP ₹</span><input type="number" min={0} value={v.mrp || ""} onChange={(e) => setVariant(i, { mrp: Number(e.target.value) })} className={input} /></label>
                  <label className="block"><span className={label}>Price ₹</span><input type="number" min={0} value={v.price || ""} onChange={(e) => setVariant(i, { price: Number(e.target.value) })} className={input} /></label>
                  <label className="flex h-11 items-center gap-2 text-sm"><input type="checkbox" checked={v.inStock} onChange={(e) => setVariant(i, { inStock: e.target.checked })} className="h-4 w-4 accent-forest" />In stock</label>
                  <button type="button" onClick={() => set("variants", p.variants.filter((_, n) => n !== i))} aria-label="Remove size" className="grid h-11 w-11 place-items-center rounded-full text-rx hover:bg-rx/5"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
              {!p.variants.length && <p className="text-sm text-muted">Add at least one pack size.</p>}
            </div>
          </section>

          <section className="card space-y-4 p-6">
            <h2 className="font-serif text-xl text-forest">Details</h2>
            <label className="block"><span className={label}>Key points (one per line)</span><textarea value={p.highlights.join("\n")} onChange={(e) => set("highlights", lines(e.target.value))} rows={3} className={`${input} h-auto py-3`} /></label>
            <label className="block"><span className={label}>Ingredients (one per line, e.g. “Ashwagandha: 250 mg”)</span>
              <textarea
                value={p.ingredients.map((i) => (i.quantity ? `${i.name}: ${i.quantity}` : i.name)).join("\n")}
                onChange={(e) => set("ingredients", lines(e.target.value).map((l) => { const [n, ...q] = l.split(":"); return { name: n.trim(), quantity: q.join(":").trim() || undefined }; }))}
                rows={4}
                className={`${input} h-auto py-3`}
              />
            </label>
            <label className="block"><span className={label}>How to use</span><textarea value={p.howToUse} onChange={(e) => set("howToUse", e.target.value)} rows={2} className={`${input} h-auto py-3`} /></label>
            <label className="block"><span className={label}>Storage</span><input value={p.storage} onChange={(e) => set("storage", e.target.value)} className={input} /></label>
            <div>
              <span className={label}>Shop by need</span>
              <div className="flex flex-wrap gap-2">
                {concerns.map((c) => {
                  const on = p.concerns.includes(c.slug);
                  return (
                    <button key={c.slug} type="button" onClick={() => set("concerns", on ? p.concerns.filter((x) => x !== c.slug) : [...p.concerns, c.slug])} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${on ? "bg-forest text-ivory" : "border border-line bg-white text-forest"}`}>
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="card space-y-4 p-6">
            <h2 className="font-serif text-xl text-forest">Visibility</h2>
            {[
              ["active", "Show on website"],
              ["purchasable", "Allow online purchase"],
              ["wholesaleAvailable", "Available for wholesale"],
              ["featured", "Feature on home page"],
              ["bestseller", "Bestseller badge"],
            ].map(([k, l]) => (
              <label key={k} className="flex items-center justify-between gap-3 text-sm">
                {l}
                <input type="checkbox" checked={Boolean(p[k as keyof ProductInput])} disabled={k === "purchasable" && p.classification === "prescription"} onChange={(e) => set(k as "active", e.target.checked)} className="h-5 w-5 accent-forest" />
              </label>
            ))}
            {p.classification === "prescription" && <p className="rounded-xl bg-rx/5 p-3 text-xs text-rx">Prescription products can never be bought online; customers send an enquiry with their prescription.</p>}
          </section>

          <section className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl text-forest">Photos</h2>
              <button type="button" onClick={() => fileInput.current?.click()} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-forest px-3 text-xs font-semibold text-ivory"><ImagePlus className="h-3.5 w-3.5" />Upload</button>
            </div>
            <p className="mt-1 text-xs text-muted">The first photo is the main one. Large photos are resized automatically.</p>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {p.images.map((src, i) => (
                <div key={src} className="group relative aspect-square overflow-hidden rounded-2xl border border-line bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
                  <img src={src} alt="" className="h-full w-full object-contain" />
                  {i === 0 && <span className="absolute left-1.5 top-1.5 rounded-full bg-forest px-2 py-0.5 text-[0.6rem] font-bold text-ivory">MAIN</span>}
                  <div className="absolute inset-x-1.5 bottom-1.5 flex justify-end gap-1">
                    {i > 0 && <button type="button" aria-label="Move up" onClick={() => set("images", [p.images[i], ...p.images.filter((_, n) => n !== i)])} className="grid h-7 w-7 place-items-center rounded-full bg-white/90 text-forest shadow"><ArrowUp className="h-3.5 w-3.5" /></button>}
                    <button type="button" aria-label="Remove photo" onClick={() => set("images", p.images.filter((_, n) => n !== i))} className="grid h-7 w-7 place-items-center rounded-full bg-white/90 text-rx shadow"><X className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              ))}
              {Array.from({ length: uploading }, (_, i) => (
                <div key={`up-${i}`} className="grid aspect-square place-items-center rounded-2xl border border-dashed border-line"><Loader2 className="h-5 w-5 animate-spin text-muted" /></div>
              ))}
            </div>
            <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={(e) => { addPhotos(e.target.files); e.target.value = ""; }} />
          </section>
        </div>
      </div>

      <div className="admin-savebar fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ivory-soft/95 backdrop-blur">
        <div className="container-x flex items-center justify-end gap-3 py-3">
          {error && <p className="mr-auto text-sm text-rx">{error}</p>}
          {saved && !error && <p className="mr-auto text-sm font-semibold text-botanical">Saved. The website is updated.</p>}
          <button type="button" onClick={save} disabled={pending || uploading > 0} className="h-11 rounded-full bg-forest px-8 text-sm font-semibold text-ivory hover:bg-forest-deep disabled:opacity-60">
            {pending ? "Saving..." : isNew ? "Create product" : "Save changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
