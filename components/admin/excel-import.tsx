"use client";

import { useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, FileSpreadsheet, Upload } from "lucide-react";
import { checkExcelBatch, finishExcelImport, importExcelBatch, type ExcelResult } from "@/app/admin/import/actions";
import { BATCH_ROWS, parseSheet, productKey, type SheetRow } from "@/lib/excel-sheet";

type Totals = { create: number; update: number; failed: number; problems: string[]; notes: string[]; problemCount: number; noteCount: number; newBrands: Set<string>; sample: ExcelResult["sample"]; applied?: boolean; error?: string };

const blank = (): Totals => ({ create: 0, update: 0, failed: 0, problems: [], notes: [], problemCount: 0, noteCount: 0, newBrands: new Set(), sample: [] });

// Splits rows into batches of about BATCH_ROWS, never splitting one product's pack sizes.
function toBatches(rows: SheetRow[]) {
  const groups = new Map<string, SheetRow[]>();
  for (const r of rows) {
    const k = productKey(r);
    const g = groups.get(k);
    if (g) g.push(r);
    else groups.set(k, [r]);
  }
  const batches: SheetRow[][] = [];
  let cur: SheetRow[] = [];
  for (const g of groups.values()) {
    if (cur.length && cur.length + g.length > BATCH_ROWS) {
      batches.push(cur);
      cur = [];
    }
    cur.push(...g);
  }
  if (cur.length) batches.push(cur);
  return batches;
}

export function ExcelImport() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [batches, setBatches] = useState<SheetRow[][] | null>(null);
  const [result, setResult] = useState<Totals | null>(null);
  const [busy, setBusy] = useState<"" | "reading" | "checking" | "importing">("");
  const [progress, setProgress] = useState({ done: 0, total: 0 });

  const run = async (mode: "checking" | "importing", list: SheetRow[][]) => {
    const fn = mode === "checking" ? checkExcelBatch : importExcelBatch;
    const totals = blank();
    const rowCount = list.reduce((n, b) => n + b.length, 0);
    setBusy(mode);
    setProgress({ done: 0, total: rowCount });
    let done = 0;
    for (const batch of list) {
      let res = await fn(batch).catch(() => null);
      if (!res || "error" in res) res = await fn(batch).catch((e) => ({ error: e instanceof Error ? e.message : "Network error" }));
      if (!res || "error" in res) {
        totals.error = `${mode === "importing" ? "Import stopped" : "Check stopped"} at row ${batch[0]._row}: ${res && "error" in res ? res.error : "no response"}.${mode === "importing" && done ? " Rows before this were saved; uploading the same file again is safe." : ""}`;
        break;
      }
      totals.create += res.summary.create;
      totals.update += res.summary.update;
      totals.failed += res.summary.failed;
      totals.problemCount += res.summary.problems;
      totals.noteCount += res.summary.notes;
      totals.problems.push(...res.problems.slice(0, 300 - totals.problems.length));
      totals.notes.push(...res.notes.slice(0, 300 - totals.notes.length));
      res.newBrands.forEach((b) => totals.newBrands.add(b));
      if (totals.sample.length < 300) totals.sample.push(...res.sample.slice(0, 300 - totals.sample.length));
      done += batch.length;
      setProgress({ done, total: rowCount });
    }
    if (mode === "importing") {
      if (done) await finishExcelImport().catch(() => undefined);
      totals.applied = !totals.error;
    }
    setResult(totals);
    setBusy("");
  };

  const check = async () => {
    if (!file) return;
    setResult(null);
    setBusy("reading");
    try {
      if (file.size > 20 * 1024 * 1024) throw new Error("File is larger than 20 MB. Split it into smaller files.");
      const rows = await parseSheet(await file.arrayBuffer(), file.name);
      if (!rows.length) throw new Error("No product rows found. Check the first row has the column headings.");
      const list = toBatches(rows);
      setBatches(list);
      await run("checking", list);
    } catch (e) {
      setResult({ ...blank(), error: e instanceof Error ? e.message : "Could not read the file" });
      setBusy("");
    }
  };

  const pending = busy !== "";
  const pct = progress.total ? Math.round((progress.done / progress.total) * 100) : 0;
  const label = busy === "reading" ? "Reading file..." : busy === "checking" ? `Checking ${pct}%` : busy === "importing" ? `Importing ${pct}%` : "Check file";
  const problems = result?.problems ?? [];
  const warnings = [...(result?.newBrands.size ? [`New brands that will be created (${result.newBrands.size}): ${[...result.newBrands].slice(0, 60).join(", ")}${result.newBrands.size > 60 ? "..." : ""}`] : []), ...(result?.notes ?? [])];

  return (
    <section className="card p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 font-serif text-2xl text-forest"><FileSpreadsheet className="h-6 w-6 text-botanical" />Excel import & export</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Download the catalogue, change prices, stock or details in Excel, and upload it back. One row per pack size. Blank cells keep the current value, so a sheet with just Product Code, Pack Size and In Stock updates stock only.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/api/admin/export" className="inline-flex h-10 items-center gap-2 rounded-full bg-forest px-4 text-sm font-semibold text-ivory"><Download className="h-4 w-4" />Download catalogue</a>
          <a href="/api/admin/export?template=1" className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-forest"><Download className="h-4 w-4" />Blank template</a>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-forest/30 bg-ivory/50 p-4">
        <input ref={fileRef} type="file" accept=".xlsx,.csv" className="hidden" onChange={(e) => { setFile(e.target.files?.[0] ?? null); setResult(null); setBatches(null); }} />
        <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-5 text-sm font-semibold text-forest"><Upload className="h-4 w-4" />Choose file</button>
        <span className="text-sm text-muted">{file ? file.name : "No file chosen (.xlsx or .csv)"}</span>
        <button type="button" disabled={!file || pending} onClick={check} className="ml-auto h-11 rounded-full bg-forest px-6 text-sm font-semibold text-ivory disabled:opacity-50">{busy === "importing" ? "Check file" : label}</button>
      </div>

      {(busy === "checking" || busy === "importing") && (
        <div className="mt-4">
          <div className="h-2 overflow-hidden rounded-full bg-line"><div className="h-full bg-botanical transition-all" style={{ width: `${pct}%` }} /></div>
          <p className="mt-2 text-sm text-muted">{busy === "importing" ? "Importing" : "Checking"} {progress.done.toLocaleString("en-IN")} of {progress.total.toLocaleString("en-IN")} rows. Keep this page open.</p>
        </div>
      )}

      {result?.error && <p className="mt-4 rounded-2xl bg-rx/10 p-4 text-sm text-rx">{result.error}</p>}

      {result && !result.error && (
        <div className="mt-6 space-y-4">
          <div className={`flex flex-wrap items-center gap-4 rounded-2xl p-4 text-sm ${result.applied ? "bg-sage-soft" : "bg-ivory"}`}>
            {result.applied && <CheckCircle2 className="h-5 w-5 text-botanical" />}
            <span><b className="text-forest">{result.create.toLocaleString("en-IN")}</b> new products</span>
            <span><b className="text-forest">{result.update.toLocaleString("en-IN")}</b> updated</span>
            {result.newBrands.size > 0 && <span><b className="text-forest">{result.newBrands.size}</b> new brands</span>}
            {result.failed > 0 && <span className="text-rx"><b>{result.failed.toLocaleString("en-IN")}</b> with problems (skipped)</span>}
            {result.applied ? (
              <span className="font-semibold text-botanical">Imported. The website is updated.</span>
            ) : (
              <button type="button" disabled={pending || !batches || !(result.create + result.update)} onClick={() => batches && run("importing", batches)} className="ml-auto h-11 rounded-full bg-earth px-6 font-semibold text-white disabled:opacity-50">
                {busy === "importing" ? label : `Import ${(result.create + result.update).toLocaleString("en-IN")} products`}
              </button>
            )}
          </div>
          {problems.length > 0 && (
            <details open className="rounded-2xl border border-rx/20 bg-rx/5 p-4 text-sm text-rx">
              <summary className="cursor-pointer font-semibold">Problems to fix ({result.problemCount.toLocaleString("en-IN")}{result.problemCount > problems.length ? `, first ${problems.length} shown` : ""})</summary>
              <ul className="mt-2 max-h-56 list-disc space-y-1 overflow-y-auto pl-5">{problems.slice(0, 300).map((p, i) => <li key={i}>{p}</li>)}</ul>
            </details>
          )}
          {warnings.length > 0 && (
            <details className="rounded-2xl border border-earth/30 bg-earth/5 p-4 text-sm text-earth-deep">
              <summary className="flex cursor-pointer items-center gap-2 font-semibold"><AlertTriangle className="h-4 w-4" />Notes ({(result.noteCount + (result.newBrands.size ? 1 : 0)).toLocaleString("en-IN")})</summary>
              <ul className="mt-2 max-h-56 list-disc space-y-1 overflow-y-auto pl-5">{warnings.slice(0, 300).map((p, i) => <li key={i}>{p}</li>)}</ul>
            </details>
          )}
          <div className="max-h-80 overflow-y-auto rounded-2xl border border-line">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-ivory text-xs uppercase tracking-wider text-muted"><tr><th className="p-3">Product</th><th className="p-3">Brand</th><th className="p-3">Sizes</th><th className="p-3">Change</th></tr></thead>
              <tbody>
                {result.sample.map((p) => (
                  <tr key={p.slug} className="border-t border-line">
                    <td className="p-3 font-medium text-forest">{p.name}</td>
                    <td className="p-3 text-muted">{p.brand}</td>
                    <td className="p-3">{p.packs}</td>
                    <td className="p-3">{p.errors.length ? <span className="text-rx">Skipped</span> : p.action === "create" ? <span className="text-botanical">New</span> : "Update"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
