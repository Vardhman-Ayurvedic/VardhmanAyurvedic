import { Suspense } from "react";
import { CatalogueFilters, CataloguePagination, CatalogueSearch, CatalogueToolbar } from "@/components/catalogue/catalogue-controls";
import { GridSkeleton } from "@/components/catalogue/grid-skeleton";
import { ProductCard } from "@/components/product/product-card";
import { getCategories, getCompanies, PAGE_SIZE, searchProducts } from "@/lib/catalogue";

type SP = Promise<Record<string, string | string[] | undefined>>;
type Lock = { lockCategory?: string; lockBrand?: string };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const many = (v: string | string[] | undefined) => one(v).split(",").filter(Boolean);

// Catalogue page body: search, filters and paginated results, all driven by the URL.
export function Catalogue({ searchParams, ...lock }: { searchParams: SP } & Lock) {
  return (
    <>
      <Suspense fallback={<div className="h-14 animate-pulse rounded-full bg-white" />}>
        <CatalogueSearch />
      </Suspense>
      <Suspense fallback={<GridSkeleton />}>
        <Results searchParams={searchParams} {...lock} />
      </Suspense>
    </>
  );
}

async function Results({ searchParams, lockCategory, lockBrand }: { searchParams: SP } & Lock) {
  const sp = await searchParams;
  const page = Math.max(1, Number(one(sp.page)) || 1);
  const [companies, categories, { items, total }] = await Promise.all([
    getCompanies(),
    getCategories(),
    searchProducts({
      q: one(sp.q),
      category: lockCategory ? [lockCategory] : many(sp.category),
      brand: lockBrand ? [lockBrand] : many(sp.brand),
      type: many(sp.type),
      use: many(sp.use),
      price: many(sp.price),
      stock: one(sp.stock) === "1",
      sort: one(sp.sort),
      page,
    }),
  ]);
  const options = {
    companies: companies.map((c) => ({ slug: c.slug, name: c.name })),
    categories: categories.map((c) => ({ slug: c.slug, name: c.name })),
    lockCategory,
    lockBrand,
  };
  const pages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[16rem_1fr]">
      <aside className="hidden lg:block">
        <div className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto pr-2">
          <CatalogueFilters {...options} />
        </div>
      </aside>
      <div>
        <CatalogueToolbar total={total} {...options} />
        {items.length ? (
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-6">
            {items.map((p) => <ProductCard key={p.slug} product={p} />)}
          </div>
        ) : (
          <div className="card mt-6 p-10 text-center">
            <p className="font-serif text-2xl text-forest">No products match these filters</p>
            <p className="mt-2 text-sm text-muted">Try removing a filter, or ask us on WhatsApp. We can often source products on request.</p>
          </div>
        )}
        <CataloguePagination page={Math.min(page, Math.max(pages, 1))} pages={pages} />
      </div>
    </div>
  );
}
