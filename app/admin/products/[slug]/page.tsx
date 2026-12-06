import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin/admin-frame";
import { loadOptions } from "@/components/admin/load-options";
import { ProductEditor } from "@/components/admin/product-editor";
import { supabaseAdmin } from "@/lib/server/supabase";

export default function EditProductPage({ params }: PageProps<"/admin/products/[slug]">) {
  return (
    <AdminPage active="products" title="Edit product">
      <EditProduct params={params} />
    </AdminPage>
  );
}

async function EditProduct({ params }: { params: PageProps<"/admin/products/[slug]">["params"] }) {
  const { slug } = await params;
  const db = supabaseAdmin()!;
  const [{ data: p }, options] = await Promise.all([db.from("products").select("*, product_variants(*)").eq("slug", slug).maybeSingle(), loadOptions()]);
  if (!p) notFound();
  const variants = ((p.product_variants ?? []) as { id: string; label: string; mrp: number; price: number; in_stock: boolean; sort_order: number }[]).sort((a, b) => a.sort_order - b.sort_order);

  return (
    <ProductEditor
      {...options}
      initial={{
        originalSlug: p.slug,
        name: p.name,
        companySlug: p.company_slug,
        categorySlug: p.category_slug,
        classification: p.classification,
        form: p.form ?? "",
        purchasable: p.purchasable,
        wholesaleAvailable: p.wholesale_available,
        shortDescription: p.short_description ?? "",
        description: p.description ?? "",
        highlights: p.highlights ?? [],
        ingredients: p.ingredients ?? [],
        concerns: p.concerns ?? [],
        howToUse: p.how_to_use ?? "",
        storage: p.storage ?? "",
        images: p.images ?? [],
        featured: p.featured,
        bestseller: p.bestseller,
        active: p.active,
        variants: variants.map((v) => ({ id: v.id, label: v.label, mrp: v.mrp, price: v.price, inStock: v.in_stock })),
      }}
    />
  );
}
