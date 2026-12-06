import { AdminPage } from "@/components/admin/admin-frame";
import { BrandSiteImport } from "@/components/admin/brand-site-import";
import { ExcelImport } from "@/components/admin/excel-import";
import { loadOptions } from "@/components/admin/load-options";

export const maxDuration = 300;

export default function AdminImportPage() {
  return (
    <AdminPage active="import" title="Import & Excel">
      <ImportTools />
    </AdminPage>
  );
}

async function ImportTools() {
  const { companies, categories } = await loadOptions();
  return (
    <div className="space-y-8">
      <ExcelImport />
      <BrandSiteImport companies={companies} categories={categories} />
    </div>
  );
}
