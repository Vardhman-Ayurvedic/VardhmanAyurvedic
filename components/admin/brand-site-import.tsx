"use client";

import { useMemo, useState, useTransition } from "react";
import { CheckCircle2, Globe, Loader2, Search } from "lucide-react";
import { importFeedBatch, loadFeed } from "@/app/admin/import/actions";
import { classificationLabel } from "@/lib/catalogue-shared";
import type { FeedProduct } from "@/lib/server/shopify";
import type { Classification } from "@/lib/types";
import { inr } from "@/lib/site";

type Option = { slug: string; name: string };
const input = "h-11 w-full rounded-2xl border border-line bg-white px-4 text-sm outline-none focus:border-botanical";
const label = "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest";

export function BrandSiteImport({ companies, categories }: { companies: Option[]; categories: Option[] }) {
  const [url, setUrl] = useState("");
  const [feed, setFeed] = useState<{ origin: string; products: FeedProduct[] } | null>(null);
  const [error, setError] = useState("");
  const [loading, startLoad] = useTransition();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [q, setQ] = useState("");
  const [brand, setBrand] = useState("");
  const [newBrand, setNewBrand] = useState("");
  const [category, setCategory] = useState("");
  const [classification, setClassification] = useState<Classification>("otc");
  const [detect, setDetect] = useState(true);
  const [visible, setVisible] = useState(true);
  const [copyPhotos, setCopyPhotos] = useState(true);
  const [progress, setProgress] = useState<{ done: number; total: number; created: number; updated: number; failed: string[] } | null>(null);

  const shown = useMemo(() => (feed?.products ?? []).filter((p) => `${p.title} ${p.productType}`.toLowerCase().includes(q.toLowerCase())), [feed, q]);

  function load() {
    setError("");
    setFeed(null);
    setProgress(null);
    startLoad(async () => {
      const r = await loadFeed(url);
      if (r.error || !r.products || !r.origin) return setError(r.error ?? "Could not read that website");
      setFeed({ origin: r.origin, products: r.products });
      setSelected(new Set(r.products.map((p) => p.externalId)));
      const match = companies.find((c) => c.name.toLowerCase() === (r.vendor ?? "").toLowerCase());
      setBrand(match?.slug ?? "");
      setNewBrand(match ? "" : r.vendor ?? "");
    });
  }

  async function runImport() {
    if (!feed) return;
    const items = feed.products.filter((p) => selected.has(p.externalId));
    let companySlug = brand;
    const state = { done: 0, total: items.length, created: 0, updated: 0, failed: [] as string[] };
    setProgress({ ...state });
    for (let i = 0; i < items.length; i += 10) {
      const r = await importFeedBatch(items.slice(i, i + 10), { origin: feed.origin, companySlug, newBrandName: newBrand, categorySlug: category || null, classification, detectCosmetics: detect, visible, copyPhotos });
      companySlug = r.companySlug;
      state.done = Math.min(items.length, i + 10);
      state.created += r.created;
      state.updated += r.updated;
      state.failed.push(...r.failed);
      setProgress({ ...state });
      if (!companySlug) break;
    }
  }

  const running = progress !== null && progress.done < progress.total;

  return (
    <section className="card p-6 sm:p-8">
      <h2 className="flex items-center gap-2 font-serif text-2xl text-forest"><Globe className="h-6 w-6 text-botanical" />Import from a brand website</h2>
      <p className="mt-1 max-w-3xl text-sm text-muted">
        Works with brand websites built on Shopify (for example Himalaya), which publish their product list. Product names, descriptions, pack sizes, prices and photos are copied in. Run it again later to refresh prices and availability; your own edits are kept. Please make sure you are authorised to use each brand&apos;s product photos.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://himalayawellness.in" className={`${input} min-w-64 flex-1`} />
        <button type="button" disabled={!url || loading} onClick={load} className="h-11 rounded-full bg-forest px-6 text-sm font-semibold text-ivory disabled:opacity-50">{loading ? "Reading website..." : "Load products"}</button>
      </div>
      {error && <p className="mt-4 rounded-2xl bg-rx/10 p-4 text-sm text-rx">{error}</p>}

      {feed && (
        <div className="mt-6 space-y-5">
          <div className="grid gap-4 rounded-2xl bg-ivory/60 p-5 md:grid-cols-2 lg:grid-cols-4">
            <label className="block"><span className={label}>Add under brand</span>
              <select value={brand} onChange={(e) => setBrand(e.target.value)} className={input}>
                <option value="">Create a new brand</option>
                {companies.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
            </label>
            {!brand && <label className="block"><span className={label}>New brand name</span><input value={newBrand} onChange={(e) => setNewBrand(e.target.value)} className={input} /></label>}
            <label className="block"><span className={label}>Category (optional)</span>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className={input}>
                <option value="">No category</option>
                {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
            </label>
            <label className="block"><span className={label}>Default type</span>
              <select value={classification} onChange={(e) => setClassification(e.target.value as Classification)} className={input}>
                {(Object.keys(classificationLabel) as Classification[]).map((c) => <option key={c} value={c}>{classificationLabel[c]}</option>)}
              </select>
            </label>
            <div className="space-y-2 text-sm md:col-span-2 lg:col-span-4">
              <label className="flex items-center gap-2"><input type="checkbox" checked={detect} onChange={(e) => setDetect(e.target.checked)} className="h-4 w-4 accent-forest" />Mark soaps, creams, shampoos and similar as Cosmetic</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="h-4 w-4 accent-forest" />Show new products on the website straight away</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={copyPhotos} onChange={(e) => setCopyPhotos(e.target.checked)} className="h-4 w-4 accent-forest" />Copy photos to our own storage (recommended, so they never break)</label>
              <p className="text-xs text-muted">Check prescription medicines after importing and set their type to Prescription so they cannot be bought online.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-56 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${feed.products.length} products`} className={`${input} pl-9`} />
            </div>
            <button type="button" onClick={() => setSelected(new Set([...selected, ...shown.map((p) => p.externalId)]))} className="h-10 rounded-full border border-line bg-white px-4 text-sm font-semibold text-forest">Select shown</button>
            <button type="button" onClick={() => { const s = new Set(selected); shown.forEach((p) => s.delete(p.externalId)); setSelected(s); }} className="h-10 rounded-full border border-line bg-white px-4 text-sm font-semibold text-forest">Unselect shown</button>
            <span className="text-sm text-muted">{selected.size} selected</span>
          </div>

          <div className="grid max-h-[28rem] gap-2 overflow-y-auto rounded-2xl border border-line p-2 sm:grid-cols-2 lg:grid-cols-3">
            {shown.slice(0, 600).map((p) => {
              const prices = p.variants.map((v) => v.price).filter((n) => n > 0);
              return (
                <label key={p.externalId} className={`flex cursor-pointer gap-3 rounded-xl p-2 text-sm ${selected.has(p.externalId) ? "bg-sage-soft/60" : "hover:bg-ivory"}`}>
                  <input type="checkbox" checked={selected.has(p.externalId)} onChange={() => { const s = new Set(selected); if (s.has(p.externalId)) s.delete(p.externalId); else s.add(p.externalId); setSelected(s); }} className="mt-1 h-4 w-4 shrink-0 accent-forest" />
                  {/* eslint-disable-next-line @next/next/no-img-element -- remote preview thumbnail */}
                  {p.images[0] ? <img src={`${p.images[0]}${p.images[0].includes("?") ? "&" : "?"}width=120`} alt="" className="h-14 w-14 shrink-0 rounded-lg bg-white object-contain" loading="lazy" /> : <span className="h-14 w-14 shrink-0 rounded-lg bg-ivory" />}
                  <span className="min-w-0">
                    <span className="line-clamp-2 font-medium text-forest">{p.title}</span>
                    <span className="block text-xs text-muted">{p.variants.length} size{p.variants.length === 1 ? "" : "s"}{prices.length ? ` · ${inr(Math.min(...prices))}` : ""}{p.variants.every((v) => !v.available) ? " · out of stock" : ""}</span>
                  </span>
                </label>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button type="button" disabled={!selected.size || running || (!brand && !newBrand.trim())} onClick={runImport} className="h-12 rounded-full bg-earth px-7 font-semibold text-white disabled:opacity-50">
              {running ? "Importing..." : `Import ${selected.size} products`}
            </button>
            {progress && (
              <div className="flex-1 text-sm">
                <div className="h-2 overflow-hidden rounded-full bg-line"><div className="h-full bg-botanical transition-all" style={{ width: `${Math.round((progress.done / Math.max(progress.total, 1)) * 100)}%` }} /></div>
                <p className="mt-2 flex items-center gap-2 text-muted">
                  {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4 text-botanical" />}
                  {progress.done} of {progress.total} · {progress.created} new · {progress.updated} updated{progress.failed.length ? ` · ${progress.failed.length} failed` : ""}
                </p>
              </div>
            )}
          </div>
          {progress && progress.failed.length > 0 && (
            <details className="rounded-2xl bg-rx/5 p-4 text-sm text-rx"><summary className="cursor-pointer font-semibold">Failed items</summary><ul className="mt-2 list-disc pl-5">{progress.failed.slice(0, 100).map((f, i) => <li key={i}>{f}</li>)}</ul></details>
          )}
        </div>
      )}
    </section>
  );
}
