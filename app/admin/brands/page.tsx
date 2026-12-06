import { AdminPage } from "@/components/admin/admin-frame";
import { productCounts } from "@/components/admin/counts";
import { AddNew, BrandForm } from "@/components/admin/taxonomy-editors";
import { supabaseAdmin } from "@/lib/server/supabase";

export default function AdminBrandsPage() {
  return (
    <AdminPage active="brands" title="Brands">
      <Brands />
    </AdminPage>
  );
}

async function Brands() {
  const [{ data }, counts] = await Promise.all([supabaseAdmin()!.from("companies").select("*").order("name"), productCounts("company_slug")]);
  return (
    <div className="space-y-3">
      <AddNew label="Add a brand">
        <BrandForm count={0} initial={{ name: "", tagline: "", description: "", website: "", logoUrl: "", active: true }} />
      </AddNew>
      <p className="pt-2 text-sm text-muted">{data?.length ?? 0} brands. Click a brand to edit its logo and details. Hiding a brand hides all its products.</p>
      {(data ?? []).map((c) => (
        <BrandForm
          key={c.slug}
          count={counts.get(c.slug) ?? 0}
          initial={{ originalSlug: c.slug, name: c.name, tagline: c.tagline ?? "", description: c.description ?? "", website: c.website ?? "", logoUrl: c.logo_url ?? "", active: c.active }}
        />
      ))}
    </div>
  );
}
