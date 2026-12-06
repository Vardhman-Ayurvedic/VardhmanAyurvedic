// Local check of the Excel import: export, edit, preview, apply. Run: npx tsx --env-file=.env.local scripts/excel-roundtrip.test.ts
import ExcelJS from "exceljs";
import { buildWorkbook, planImport, readSheet } from "../lib/server/excel";
import { supabaseAdmin } from "../lib/server/supabase";

const toFile = async (wb: ExcelJS.Workbook, name: string) => new File([await wb.xlsx.writeBuffer()], name);

async function main() {
  const db = supabaseAdmin()!;
  const exported = await buildWorkbook(false);
  const rows = await readSheet(new File([exported], "export.xlsx"));
  console.log("exported rows:", rows.length, "first:", rows[0]?.code, rows[0]?.pack, rows[0]?.price);

  // Stock-only + price edit on an existing product, a brand-new product, and two bad rows.
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Products");
  ws.addRow(["Product Code", "Product Name", "Brand", "Pack Size", "MRP", "Price", "In Stock", "Category", "Type", "Shop By Need"]);
  ws.addRow(["triphala-churna", "", "", "100 g", "", "99", "No", "", "", ""]);
  ws.addRow(["", "Test Brahmi Ghrita", "Excel Test Brand", "200 g", "300", "260", "Yes", "Ayurvedic Medicines", "OTC", "Stress & Sleep, Unknown Need"]);
  ws.addRow(["", "Test Brahmi Ghrita", "Excel Test Brand", "500 g", "650", "590", "Yes", "", "", ""]);
  ws.addRow(["", "No Brand Row", "", "100 g", "", "50", "", "", "", ""]);
  ws.addRow(["", "Bad Price", "Excel Test Brand", "1 kg", "", "abc", "", "", "Weird", ""]);
  const file = await toFile(wb, "edit.xlsx");

  const preview = await planImport(await readSheet(file), false);
  console.log("preview summary:", preview.summary);
  console.log("row errors:", preview.rowErrors);
  console.log("plan:", preview.plan.map((p) => `${p.action} ${p.slug} packs=${p.packs} errors=${p.errors.join("|")} warnings=${p.warnings.join("|")}`));

  const before = await db.from("product_variants").select("price, in_stock").eq("id", "triphala-churna-0").single();
  console.log("before apply triphala 100 g:", before.data);
  const applied = await planImport(await readSheet(file), true);
  console.log("applied summary:", applied.summary);
  const after = await db.from("product_variants").select("price, mrp, in_stock").eq("id", "triphala-churna-0").single();
  const untouched = await db.from("products").select("name, description").eq("slug", "triphala-churna").single();
  const created = await db.from("products").select("slug, name, company_slug, category_slug, classification, concerns, min_price, in_stock, active").eq("company_slug", "excel-test-brand");
  console.log("after apply triphala 100 g:", after.data, "| name kept:", untouched.data?.name, "| description kept:", Boolean(untouched.data?.description));
  console.log("created:", JSON.stringify(created.data));

  // Clean up test data; restore triphala.
  await db.from("product_variants").update({ price: 95, in_stock: true }).eq("id", "triphala-churna-0");
  await db.from("products").delete().eq("company_slug", "excel-test-brand");
  await db.from("companies").delete().eq("slug", "excel-test-brand");
  console.log("cleaned up");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
