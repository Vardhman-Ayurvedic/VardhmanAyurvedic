import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminPage } from "@/components/admin/admin-frame";
import { ProductTable, type AdminProductRow } from "@/components/admin/product-table";
import { supabaseAdmin } from "@/lib/server/supabase";

const PER_PAGE = 50;

export default function AdminProductsPage({ searchParams }: PageProps<"/admin/products">) {
  return (
    <AdminPage
      active="products"
      title="Products"
      actions={<Link href="/admin/products/new" className="inline-flex h-10 items-center gap-2 rounded-full bg-forest px-4 text-sm font-semibold text-ivory hover:bg-forest-deep"><Plus className="h-4 w-4" />Add product</Link>}
    >
      <ProductList searchParams={searchParams} />
    </AdminPage>
  );
}

async function ProductList({ searchParams }: { searchParams: PageProps<"/admin/products">["searchParams"] }) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const q = one(sp.q).trim();
  const brand = one(sp.brand);
  const status = one(sp.status);
  const page = Math.max(1, Number(one(sp.page)) || 1);
  const db = supabaseAdmin()!;

  let query = db.from("products").select("slug, name, classification, active, in_stock, min_price, images, source, companies(name), categories(name)", { count: "exact" });
  if (q) query = query.ilike("search_text", `%${q.toLowerCase().replace(/[%_,()]/g, "")}%`);
  if (brand) query = query.eq("company_slug", brand);
  if (status === "visible") query = query.eq("active", true);
  if (status === "hidden") query = query.eq("active", false);
  if (status === "out") query = query.eq("in_stock", false);
  if (status === "demo") query = query.eq("source", "demo");
  if (status === "imported") query = query.neq("source", "manual").neq("source", "demo");

  const [{ data, count }, { data: brands }] = await Promise.all([
    query.order("updated_at", { ascending: false }).range((page - 1) * PER_PAGE, page * PER_PAGE - 1),
    db.from("companies").select("slug, name").order("name"),
  ]);

  const rows: AdminProductRow[] = (data ?? []).map((r) => ({
    slug: r.slug,
    name: r.name,
    brand: (r.companies as unknown as { name: string } | null)?.name ?? "",
    category: (r.categories as unknown as { name: string } | null)?.name ?? null,
    classification: r.classification,
    active: r.active,
    inStock: r.in_stock,
    minPrice: r.min_price,
    image: (r.images as string[])?.[0] ?? null,
    source: r.source,
  }));
  const pages = Math.ceil((count ?? 0) / PER_PAGE);
  const link = (p: number) => `/admin/products?${new URLSearchParams({ ...(q && { q }), ...(brand && { brand }), ...(status && { status }), ...(p > 1 && { page: String(p) }) })}`;

  return (
    <div className="space-y-4">
      <form className="flex flex-wrap gap-2" method="get">
        <input name="q" defaultValue={q} placeholder="Search name, brand, ingredient" className="h-11 min-w-56 flex-1 rounded-full border border-line bg-white px-4 text-sm outline-none focus:border-botanical" />
        <select name="brand" defaultValue={brand} className="h-11 rounded-full border border-line bg-white px-4 text-sm">
          <option value="">All brands</option>
          {(brands ?? []).map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
        </select>
        <select name="status" defaultValue={status} className="h-11 rounded-full border border-line bg-white px-4 text-sm">
          <option value="">Any status</option>
          <option value="visible">On website</option>
          <option value="hidden">Hidden</option>
          <option value="out">Out of stock</option>
          <option value="imported">Imported</option>
          <option value="demo">Demo products</option>
        </select>
        <button className="h-11 rounded-full bg-forest px-5 text-sm font-semibold text-ivory">Filter</button>
      </form>
      <p className="text-sm text-muted">{count ?? 0} products</p>
      <ProductTable rows={rows} />
      {pages > 1 && (
        <nav className="flex flex-wrap gap-2">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link key={n} href={link(n)} className={`grid h-9 min-w-9 place-items-center rounded-full px-3 text-sm font-semibold ${n === page ? "bg-forest text-ivory" : "bg-white text-forest"}`}>{n}</Link>
          ))}
        </nav>
      )}
    </div>
  );
}
