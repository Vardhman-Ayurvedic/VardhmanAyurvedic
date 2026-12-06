import { AdminPage } from "@/components/admin/admin-frame";
import { loadOptions } from "@/components/admin/load-options";
import { ProductEditor } from "@/components/admin/product-editor";

export default function NewProductPage() {
  return (
    <AdminPage active="products" title="Add product">
      <NewProduct />
    </AdminPage>
  );
}

async function NewProduct() {
  const { companies, categories } = await loadOptions();
  return (
    <ProductEditor
      companies={companies}
      categories={categories}
      initial={{
        name: "",
        companySlug: "",
        categorySlug: null,
        classification: "otc",
        form: "",
        purchasable: true,
        wholesaleAvailable: true,
        shortDescription: "",
        description: "",
        highlights: [],
        ingredients: [],
        concerns: [],
        howToUse: "",
        storage: "Store in a cool, dry place away from direct sunlight.",
        images: [],
        featured: false,
        bestseller: false,
        active: true,
        variants: [{ label: "", mrp: 0, price: 0, inStock: true }],
      }}
    />
  );
}
