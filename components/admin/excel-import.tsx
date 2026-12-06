"use client";

import { useRef, useState, useTransition } from "react";
import { AlertTriangle, CheckCircle2, Download, FileSpreadsheet, Upload } from "lucide-react";
import { applyExcel, previewExcel, type ExcelResult } from "@/app/admin/import/actions";

export function ExcelImport() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ExcelResult | null>(null);
  const [pending, start] = useTransition();

  const send = (fn: typeof previewExcel) => {
    if (!file) return;
    const fd = new FormData();
    fd.set("file", file);
    start(async () => setResult(await fn(fd)));
  };

  const problems = result ? [...result.rowErrors.map((r) => `Row ${r.row}: ${r.error}`), ...result.plan.flatMap((p) => p.errors.map((e) => `${p.name}: ${e}`))] : [];
  const warnings = result ? result.plan.flatMap((p) => p.warnings.map((w) => `${p.name}: ${w}`)) : [];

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
        <input ref={fileRef} type="file" accept=".xlsx,.csv" className="hidden" onChange={(e) => { setFile(e.target.files?.[0] ?? null); setResult(null); }} />
        <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-5 text-sm font-semibold text-forest"><Upload className="h-4 w-4" />Choose file</button>
        <span className="text-sm text-muted">{file ? file.name : "No file chosen (.xlsx or .csv)"}</span>
        <button type="button" disabled={!file || pending} onClick={() => send(previewExcel)} className="ml-auto h-11 rounded-full bg-forest px-6 text-sm font-semibold text-ivory disabled:opacity-50">{pending && !result ? "Checking..." : "Check file"}</button>
      </div>

      {result?.error && <p className="mt-4 rounded-2xl bg-rx/10 p-4 text-sm text-rx">{result.error}</p>}

      {result && !result.error && (
        <div className="mt-6 space-y-4">
          <div className={`flex flex-wrap items-center gap-4 rounded-2xl p-4 text-sm ${result.applied ? "bg-sage-soft" : "bg-ivory"}`}>
            {result.applied && <CheckCircle2 className="h-5 w-5 text-botanical" />}
            <span><b className="text-forest">{result.summary.create}</b> new products</span>
            <span><b className="text-forest">{result.summary.update}</b> updated</span>
            {result.summary.newBrands > 0 && <span><b className="text-forest">{result.summary.newBrands}</b> new brands</span>}
            {result.summary.failed > 0 && <span className="text-rx"><b>{result.summary.failed}</b> with problems (skipped)</span>}
            {result.applied ? (
              <span className="font-semibold text-botanical">Imported. The website is updated.</span>
            ) : (
              <button type="button" disabled={pending || !(result.summary.create + result.summary.update)} onClick={() => send(applyExcel)} className="ml-auto h-11 rounded-full bg-earth px-6 font-semibold text-white disabled:opacity-50">
                {pending ? "Importing..." : `Import ${result.summary.create + result.summary.update} products`}
              </button>
            )}
          </div>
          {problems.length > 0 && (
            <details open className="rounded-2xl border border-rx/20 bg-rx/5 p-4 text-sm text-rx">
              <summary className="cursor-pointer font-semibold">Problems to fix ({problems.length})</summary>
              <ul className="mt-2 max-h-56 list-disc space-y-1 overflow-y-auto pl-5">{problems.slice(0, 300).map((p, i) => <li key={i}>{p}</li>)}</ul>
            </details>
          )}
          {warnings.length > 0 && (
            <details className="rounded-2xl border border-earth/30 bg-earth/5 p-4 text-sm text-earth-deep">
              <summary className="flex cursor-pointer items-center gap-2 font-semibold"><AlertTriangle className="h-4 w-4" />Notes ({warnings.length})</summary>
              <ul className="mt-2 max-h-56 list-disc space-y-1 overflow-y-auto pl-5">{warnings.slice(0, 300).map((p, i) => <li key={i}>{p}</li>)}</ul>
            </details>
          )}
          <div className="max-h-80 overflow-y-auto rounded-2xl border border-line">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-ivory text-xs uppercase tracking-wider text-muted"><tr><th className="p-3">Product</th><th className="p-3">Brand</th><th className="p-3">Sizes</th><th className="p-3">Change</th></tr></thead>
              <tbody>
                {result.plan.slice(0, 500).map((p) => (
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
