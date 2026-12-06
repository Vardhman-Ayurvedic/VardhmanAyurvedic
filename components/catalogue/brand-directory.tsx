"use client";

import Link from "next/link";
import { useState } from "react";
import { Search } from "lucide-react";
import type { Company } from "@/lib/types";

export function BrandDirectory({ companies }: { companies: Company[] }) {
  const [q, setQ] = useState("");
  const shown = companies.filter((c) => `${c.name} ${c.tagline}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <div className="relative max-w-xl">
        <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a company or manufacturer" aria-label="Search brands" className="h-14 w-full rounded-full border border-line bg-white pl-13 pr-5 shadow-soft outline-none focus:border-botanical" />
      </div>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((c) => (
          <Link key={c.slug} href={`/brands/${c.slug}`} className="card group flex items-center gap-5 p-6 transition hover:-translate-y-1 hover:shadow-lift">
            {c.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded logo
              <img src={c.logoUrl} alt="" className="h-18 w-24 shrink-0 rounded-2xl bg-white object-contain p-2" loading="lazy" />
            ) : (
              <span className="grid h-18 w-18 shrink-0 place-items-center rounded-2xl border border-dashed border-earth/50 bg-ivory font-serif text-3xl text-earth-deep transition group-hover:border-forest group-hover:text-forest">{c.monogram}</span>
            )}
            <span>
              <span className="block font-serif text-xl text-forest">{c.name}</span>
              <span className="mt-1 block text-sm text-muted">{c.tagline}</span>
              <span className="mt-2 block text-xs font-semibold uppercase tracking-wider text-botanical">{c.productCount} products</span>
            </span>
          </Link>
        ))}
        {!shown.length && <p className="text-muted">No company matches “{q}”.</p>}
      </div>
    </div>
  );
}
