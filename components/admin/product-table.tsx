"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Package } from "lucide-react";
import { bulkProducts, setProductStock, setProductVisible } from "@/app/admin/catalogue-actions";
import { ClassBadge } from "@/components/product/bits";
import { inr } from "@/lib/site";
import { photo } from "@/lib/images";
import type { Classification } from "@/lib/types";

export type AdminProductRow = {
  slug: string;
  name: string;
  brand: string;
  category: string | null;
  classification: Classification;
  active: boolean;
  inStock: boolean;
  minPrice: number | null;
  image: string | null;
  source: string;
};

function Switch({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:opacity-50 ${on ? "bg-botanical" : "bg-line"}`}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-5.5" : "left-0.5"}`} />
    </button>
  );
}

export function ProductTable({ rows }: { rows: AdminProductRow[] }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [pending, start] = useTransition();
  const all = rows.length > 0 && selected.length === rows.length;
  const run = (fn: () => Promise<unknown>) => start(async () => { await fn(); });

  const bulk = (op: Parameters<typeof bulkProducts>[0]) => {
    if (op === "delete" && !confirm(`Permanently delete ${selected.length} products? This cannot be undone. Hiding them is usually better.`)) return;
    run(async () => {
      await bulkProducts(op, selected);
      setSelected([]);
    });
  };

  return (
    <div className={pending ? "opacity-70" : ""}>
      {selected.length > 0 && (
        <div className="sticky top-24 z-10 mb-3 flex flex-wrap items-center gap-2 rounded-2xl bg-forest px-4 py-3 text-sm text-ivory shadow-lift">
          <span className="font-semibold">{selected.length} selected</span>
          <button type="button" onClick={() => bulk("show")} className="rounded-full bg-ivory/15 px-3 py-1.5 hover:bg-ivory/25">Show on website</button>
          <button type="button" onClick={() => bulk("hide")} className="rounded-full bg-ivory/15 px-3 py-1.5 hover:bg-ivory/25">Hide</button>
          <button type="button" onClick={() => bulk("in")} className="rounded-full bg-ivory/15 px-3 py-1.5 hover:bg-ivory/25">Mark in stock</button>
          <button type="button" onClick={() => bulk("out")} className="rounded-full bg-ivory/15 px-3 py-1.5 hover:bg-ivory/25">Mark out of stock</button>
          <button type="button" onClick={() => bulk("delete")} className="rounded-full bg-rx/80 px-3 py-1.5 hover:bg-rx">Delete</button>
          <button type="button" onClick={() => setSelected([])} className="ml-auto text-xs underline">Clear</button>
        </div>
      )}
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[52rem] text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="p-3 pl-4"><input type="checkbox" aria-label="Select all" checked={all} onChange={() => setSelected(all ? [] : rows.map((r) => r.slug))} className="h-4 w-4 accent-forest" /></th>
              <th className="p-3">Product</th>
              <th className="p-3">Type</th>
              <th className="p-3">From</th>
              <th className="p-3">On website</th>
              <th className="p-3">In stock</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.slug} className="border-b border-line last:border-0">
                <td className="p-3 pl-4"><input type="checkbox" aria-label={`Select ${r.name}`} checked={selected.includes(r.slug)} onChange={() => setSelected((s) => (s.includes(r.slug) ? s.filter((x) => x !== r.slug) : [...s, r.slug]))} className="h-4 w-4 accent-forest" /></td>
                <td className="p-3">
                  <Link href={`/admin/products/${r.slug}`} className="flex items-center gap-3">
                    <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-ivory">
                      {/* eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail */}
                      {r.image ? <img src={photo(r.image, 120)} alt="" className="h-full w-full object-cover" loading="lazy" /> : <Package className="h-5 w-5 text-sage" />}
                    </span>
                    <span>
                      <span className="block font-semibold text-forest hover:underline">{r.name}</span>
                      <span className="block text-xs text-muted">{r.brand}{r.category ? ` · ${r.category}` : ""}{r.source !== "manual" ? ` · ${r.source}` : ""}</span>
                    </span>
                  </Link>
                </td>
                <td className="p-3"><ClassBadge value={r.classification} /></td>
                <td className="p-3">{r.minPrice === null ? "—" : inr(r.minPrice)}</td>
                <td className="p-3"><Switch on={r.active} label={`Show ${r.name} on website`} disabled={pending} onChange={(v) => run(() => setProductVisible(r.slug, v))} /></td>
                <td className="p-3"><Switch on={r.inStock} label={`${r.name} in stock`} disabled={pending} onChange={(v) => run(() => setProductStock(r.slug, v))} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="p-8 text-center text-muted">No products match.</p>}
      </div>
    </div>
  );
}
