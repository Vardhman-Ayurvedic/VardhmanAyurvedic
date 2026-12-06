// Spreadsheet columns and reading. Safe to use in the browser and on the server, so large
// files can be read in the admin's browser and sent to the server in small batches.
import type ExcelJS from "exceljs";
import { concerns } from "@/lib/catalogue-shared";

// One spreadsheet row = one pack size of a product. Rows with the same Product Code
// (or the same Brand + Product Name) belong to the same product.
export const COLUMNS = [
  { key: "code", header: "Product Code", note: "Leave empty for new products. Filled in when you export; keep it to update that product." },
  { key: "name", header: "Product Name", note: "Required for new products." },
  { key: "brand", header: "Brand", note: "Required for new products. A new brand is created if it does not exist." },
  { key: "pack", header: "Pack Size", note: "Required. e.g. 100 g, 60 tablets, 200 ml" },
  { key: "mrp", header: "MRP", note: "Number, in rupees" },
  { key: "price", header: "Price", note: "Selling price in rupees. Required for new pack sizes." },
  { key: "inStock", header: "In Stock", note: "Yes / No" },
  { key: "visible", header: "Show On Website", note: "Yes / No" },
  { key: "category", header: "Category", note: "Category name, e.g. Churna & Powders" },
  { key: "type", header: "Type", note: "OTC / Prescription / Cosmetic / Raw Herb" },
  { key: "form", header: "Form", note: "Tablet, Churna, Oil, Syrup..." },
  { key: "short", header: "Short Description", note: "" },
  { key: "description", header: "Description", note: "" },
  { key: "ingredients", header: "Ingredients", note: "Separate with ; e.g. Ashwagandha: 250 mg; Brahmi" },
  { key: "uses", header: "Shop By Need", note: `Separate with , from: ${concerns.map((c) => c.name).join(", ")}` },
  { key: "howToUse", header: "How To Use", note: "" },
  { key: "storage", header: "Storage", note: "" },
  { key: "images", header: "Image URLs", note: "Separate with , (first is the main photo)" },
  { key: "featured", header: "Featured", note: "Yes / No" },
  { key: "bestseller", header: "Bestseller", note: "Yes / No" },
] as const;

export type SheetKey = (typeof COLUMNS)[number]["key"];
export type SheetRow = Partial<Record<SheetKey, string>> & { _row: number };

export const MAX_ROWS = 50000;
export const BATCH_ROWS = 1000;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");
const keyFor = (header: string) => COLUMNS.find((c) => norm(c.header) === norm(header) || c.key.toLowerCase() === norm(header))?.key;

function cellText(v: ExcelJS.CellValue): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") {
    if (v instanceof Date) return v.toISOString().slice(0, 10);
    if ("text" in v && typeof v.text === "string") return v.text.trim();
    if ("result" in v) return cellText(v.result as ExcelJS.CellValue);
    if ("richText" in v) return v.richText.map((r) => r.text).join("").trim();
  }
  return String(v).trim();
}

function parseCsv(text: string): string[][] {
  const out: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      out.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell || row.length) {
    row.push(cell);
    out.push(row);
  }
  return out;
}

function toRows(grid: { n: number; cells: string[] }[]): SheetRow[] {
  const [head, ...body] = grid;
  if (!head) return [];
  const map = new Map<number, SheetKey>();
  head.cells.forEach((h, col) => {
    const k = keyFor(h);
    if (k) map.set(col, k);
  });
  const rows: SheetRow[] = [];
  for (const { n, cells } of body) {
    const r: SheetRow = { _row: n };
    map.forEach((key, col) => {
      const t = (cells[col] ?? "").trim();
      if (t) r[key] = t;
    });
    if (Object.keys(r).length > 1) rows.push(r);
  }
  return rows.slice(0, MAX_ROWS);
}

export async function parseSheet(data: ArrayBuffer, fileName: string): Promise<SheetRow[]> {
  if (/\.csv$/i.test(fileName)) {
    const text = new TextDecoder().decode(data).replace(/^﻿/, "");
    return toRows(parseCsv(text).map((cells, i) => ({ n: i + 1, cells })));
  }
  const { default: Excel } = await import("exceljs");
  const wb = new Excel.Workbook();
  await wb.xlsx.load(data);
  const ws = wb.worksheets.find((w) => w.name.toLowerCase() === "products") ?? wb.worksheets[0];
  if (!ws) return [];
  const grid: { n: number; cells: string[] }[] = [];
  ws.eachRow({ includeEmpty: false }, (row, n) => {
    const cells: string[] = [];
    row.eachCell({ includeEmpty: false }, (cell, col) => {
      cells[col - 1] = cellText(cell.value);
    });
    grid.push({ n, cells });
  });
  if (grid[0]?.n !== 1) return [];
  return toRows(grid);
}

// Rows that belong to the same product, so a batch never splits one product's pack sizes.
export const productKey = (r: SheetRow) => (r.code?.trim() || `${r.brand ?? ""}|${r.name ?? ""}`).toLowerCase();
