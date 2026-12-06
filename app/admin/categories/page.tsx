import { AdminPage } from "@/components/admin/admin-frame";
import { productCounts } from "@/components/admin/counts";
import { AddNew, CategoryForm } from "@/components/admin/taxonomy-editors";
import { supabaseAdmin } from "@/lib/server/supabase";

export default function AdminCategoriesPage() {
  return (
    <AdminPage active="categories" title="Categories">
      <Categories />
    </AdminPage>
  );
}

async function Categories() {
  const [{ data }, counts] = await Promise.all([supabaseAdmin()!.from("categories").select("*").order("sort_order").order("name"), productCounts("category_slug")]);
  return (
    <div className="space-y-3">
      <AddNew label="Add a category">
        <CategoryForm count={0} initial={{ name: "", short: "", description: "", imageUrl: "", active: true, sortOrder: (data?.length ?? 0) + 1 }} />
      </AddNew>
      {(data ?? []).map((c) => (
        <CategoryForm
          key={c.slug}
          count={counts.get(c.slug) ?? 0}
          initial={{ originalSlug: c.slug, name: c.name, short: c.short ?? "", description: c.description ?? "", imageUrl: c.image_url ?? "", active: c.active, sortOrder: c.sort_order ?? 0 }}
        />
      ))}
    </div>
  );
}
