"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { classificationLabel, concerns } from "@/lib/catalogue-shared";
import type { Classification } from "@/lib/types";

type Option = { slug: string; name: string };

const priceBuckets = [
  { id: "u150", label: "Under ₹150" },
  { id: "150-300", label: "₹150 to ₹300" },
  { id: "300-600", label: "₹300 to ₹600" },
  { id: "o600", label: "Above ₹600" },
];

const sorts = [
  { id: "relevance", label: "Recommended" },
  { id: "new", label: "Newest" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "name", label: "Name: A to Z" },
];

const list = (v: string | null) => (v ? v.split(",").filter(Boolean) : []);

function useCatalogueUrl() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    if (!("page" in patch)) next.delete("page");
    const s = next.toString();
    start(() => router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false }));
  };
  const toggle = (key: string, value: string) => {
    const set = new Set(list(params.get(key)));
    if (set.has(value)) set.delete(value);
    else set.add(value);
    update({ [key]: [...set].join(",") || null });
  };
  return { params, update, toggle, pending, clear: () => start(() => router.replace(pathname, { scroll: false })) };
}

export function CatalogueSearch() {
  const { params, update } = useCatalogueUrl();
  const q = params.get("q") ?? "";
  return <SearchBox key={q} initial={q} onSearch={(v) => update({ q: v || null })} />;
}

function SearchBox({ initial, onSearch }: { initial: string; onSearch: (v: string) => void }) {
  const [value, setValue] = useState(initial);
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSearch(value.trim()); }} className="relative" role="search">
      <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search by product, ingredient, brand or need"
        aria-label="Search the catalogue"
        className="h-14 w-full rounded-full border border-line bg-white pl-13 pr-28 text-base shadow-soft outline-none transition focus:border-botanical"
      />
      <button type="submit" className="absolute right-2 top-2 h-10 rounded-full bg-forest px-5 text-sm font-semibold text-ivory hover:bg-forest-deep">Search</button>
    </form>
  );
}

export function CatalogueFilters({ companies, categories, lockCategory, lockBrand }: { companies: Option[]; categories: Option[]; lockCategory?: string; lockBrand?: string }) {
  const { params, toggle, update } = useCatalogueUrl();
  const has = (key: string, v: string) => list(params.get(key)).includes(v);
  const stock = params.get("stock") === "1";
  return (
    <div className="space-y-7">
      {!lockCategory && categories.length > 0 && (
        <FilterGroup title="Category">
          {categories.map((c) => <Check key={c.slug} label={c.name} checked={has("category", c.slug)} onChange={() => toggle("category", c.slug)} />)}
        </FilterGroup>
      )}
      <FilterGroup title="Product type">
        {(Object.keys(classificationLabel) as Classification[]).map((t) => <Check key={t} label={classificationLabel[t]} checked={has("type", t)} onChange={() => toggle("type", t)} />)}
      </FilterGroup>
      <FilterGroup title="Shop by need">
        {concerns.map((c) => <Check key={c.slug} label={c.name} checked={has("use", c.slug)} onChange={() => toggle("use", c.slug)} />)}
      </FilterGroup>
      {!lockBrand && companies.length > 0 && (
        <FilterGroup title="Brand / company" collapsible>
          <BrandFilter companies={companies} has={(v) => has("brand", v)} toggle={(v) => toggle("brand", v)} />
        </FilterGroup>
      )}
      <FilterGroup title="Price">
        {priceBuckets.map((b) => <Check key={b.id} label={b.label} checked={has("price", b.id)} onChange={() => toggle("price", b.id)} />)}
      </FilterGroup>
      <FilterGroup title="Availability">
        <Check label="In stock only" checked={stock} onChange={() => update({ stock: stock ? null : "1" })} />
      </FilterGroup>
    </div>
  );
}

function BrandFilter({ companies, has, toggle }: { companies: Option[]; has: (v: string) => boolean; toggle: (v: string) => void }) {
  const [q, setQ] = useState("");
  const shown = companies.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      {companies.length > 8 && <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a brand" className="mb-1 h-9 w-full rounded-full border border-line bg-white px-3 text-sm outline-none focus:border-botanical" />}
      <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
        {shown.map((c) => <Check key={c.slug} label={c.name} checked={has(c.slug)} onChange={() => toggle(c.slug)} />)}
      </div>
    </>
  );
}

export function CatalogueToolbar({ total, companies, categories, lockCategory, lockBrand }: { total: number; companies: Option[]; categories: Option[]; lockCategory?: string; lockBrand?: string }) {
  const { params, update, toggle, clear, pending } = useCatalogueUrl();
  const [drawer, setDrawer] = useState(false);
  const name = (opts: Option[], slug: string) => opts.find((o) => o.slug === slug)?.name ?? slug;

  const q = params.get("q");
  const chips = [
    ...(q ? [{ label: `"${q}"`, clear: () => update({ q: null }) }] : []),
    ...(lockCategory ? [] : list(params.get("category")).map((c) => ({ label: name(categories, c), clear: () => toggle("category", c) }))),
    ...(lockBrand ? [] : list(params.get("brand")).map((c) => ({ label: name(companies, c), clear: () => toggle("brand", c) }))),
    ...list(params.get("type")).map((t) => ({ label: classificationLabel[t as Classification] ?? t, clear: () => toggle("type", t) })),
    ...list(params.get("use")).map((u) => ({ label: concerns.find((c) => c.slug === u)?.name ?? u, clear: () => toggle("use", u) })),
    ...list(params.get("price")).map((p) => ({ label: priceBuckets.find((b) => b.id === p)?.label ?? p, clear: () => toggle("price", p) })),
    ...(params.get("stock") === "1" ? [{ label: "In stock", clear: () => update({ stock: null }) }] : []),
  ];

  return (
    <div className={pending ? "opacity-70 transition-opacity" : ""}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted"><span className="font-semibold text-forest">{total}</span> {total === 1 ? "product" : "products"}</p>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setDrawer(true)} className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-forest lg:hidden">
            <SlidersHorizontal className="h-4 w-4" /> Filters{chips.length ? ` (${chips.length})` : ""}
          </button>
          <label className="relative">
            <span className="sr-only">Sort by</span>
            <select value={params.get("sort") ?? "relevance"} onChange={(e) => update({ sort: e.target.value === "relevance" ? null : e.target.value })} className="h-10 appearance-none rounded-full border border-line bg-white pl-4 pr-9 text-sm font-medium text-forest outline-none">
              {sorts.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          </label>
        </div>
      </div>

      {chips.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {chips.map((c) => (
            <button key={c.label} type="button" onClick={c.clear} className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-3 py-1.5 text-xs font-semibold text-forest hover:bg-sage">
              {c.label} <X className="h-3 w-3" />
            </button>
          ))}
          <button type="button" onClick={clear} className="text-xs font-semibold text-earth-deep underline underline-offset-2">Clear all</button>
        </div>
      )}

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-forest-deep/50" onClick={() => setDrawer(false)} />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[85vh] flex-col rounded-t-[2rem] bg-ivory-soft shadow-lift">
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <p className="font-serif text-xl text-forest">Filters</p>
              <button type="button" onClick={() => setDrawer(false)} aria-label="Close filters" className="grid h-10 w-10 place-items-center rounded-full hover:bg-sage-soft"><X className="h-5 w-5" /></button>
            </div>
            <div className="overflow-y-auto px-6 py-6">
              <CatalogueFilters companies={companies} categories={categories} lockCategory={lockCategory} lockBrand={lockBrand} />
            </div>
            <div className="border-t border-line p-4">
              <button type="button" onClick={() => setDrawer(false)} className="h-12 w-full rounded-full bg-forest font-semibold text-ivory">Show {total} products</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function CataloguePagination({ page, pages }: { page: number; pages: number }) {
  const { update } = useCatalogueUrl();
  if (pages < 2) return null;
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 2);
  return (
    <nav className="mt-10 flex flex-wrap justify-center gap-2" aria-label="Pagination">
      {nums.map((n, idx) => (
        <span key={n} className="flex items-center gap-2">
          {idx > 0 && n - nums[idx - 1] > 1 && <span className="text-muted">…</span>}
          <button
            type="button"
            onClick={() => { update({ page: n === 1 ? null : String(n) }); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            aria-current={n === page ? "page" : undefined}
            className={`h-10 min-w-10 rounded-full px-3 text-sm font-semibold ${n === page ? "bg-forest text-ivory" : "border border-line bg-white text-forest hover:bg-sage-soft"}`}
          >
            {n}
          </button>
        </span>
      ))}
    </nav>
  );
}

function FilterGroup({ title, children, collapsible = false }: { title: string; children: React.ReactNode; collapsible?: boolean }) {
  const [open, setOpen] = useState(!collapsible);
  return (
    <fieldset>
      <legend className="w-full">
        <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between text-xs font-bold uppercase tracking-[0.16em] text-forest">
          {title}
          <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} />
        </button>
      </legend>
      {open && <div className="mt-3 space-y-2">{children}</div>}
    </fieldset>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink/80 hover:text-forest">
      <input type="checkbox" checked={checked} onChange={onChange} className="h-4 w-4 rounded accent-forest" />
      {label}
    </label>
  );
}
