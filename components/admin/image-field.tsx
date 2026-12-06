"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";

// Shrinks photos in the browser before upload: max 1600px, JPEG/WebP ~85%.
async function shrink(file: File): Promise<Blob> {
  if (file.size < 300_000) return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const type = file.type === "image/png" ? "image/webp" : "image/jpeg";
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b ?? file), type, 0.85));
}

export async function uploadImage(file: File, folder: string): Promise<string> {
  const blob = await shrink(file);
  const body = new FormData();
  const ext = blob.type === "image/webp" ? "webp" : blob.type === "image/png" ? "png" : "jpg";
  body.set("file", new File([blob], `upload.${ext}`, { type: blob.type || file.type }));
  body.set("folder", folder);
  const res = await fetch("/api/admin/upload", { method: "POST", body });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Upload failed");
  return json.url as string;
}

export function ImageField({ label, value, onChange, folder = "site", hint }: { label: string; value: string; onChange: (url: string) => void; folder?: string; hint?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  return (
    <div>
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest">{label}</span>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="relative grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-2xl border border-dashed border-forest/30 bg-white text-muted hover:border-forest"
          aria-label={`Upload ${label}`}
        >
          {busy ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : value ? (
            // eslint-disable-next-line @next/next/no-img-element -- admin preview of any URL
            <img src={value} alt="" className="h-full w-full object-contain" />
          ) : (
            <ImagePlus className="h-6 w-6" />
          )}
        </button>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex gap-2">
            <button type="button" onClick={() => input.current?.click()} className="h-9 rounded-full bg-forest px-4 text-xs font-semibold text-ivory">{value ? "Replace" : "Upload"}</button>
            {value && <button type="button" onClick={() => onChange("")} className="inline-flex h-9 items-center gap-1 rounded-full border border-line px-3 text-xs font-semibold text-rx"><X className="h-3.5 w-3.5" />Remove</button>}
          </div>
          <input value={value} onChange={(e) => onChange(e.target.value)} placeholder="or paste an image URL" className="h-9 w-full rounded-full border border-line bg-white px-3 text-xs outline-none focus:border-botanical" />
          {hint && <p className="text-[0.7rem] text-muted">{hint}</p>}
          {error && <p className="text-xs text-rx">{error}</p>}
        </div>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          setBusy(true);
          setError("");
          try {
            onChange(await uploadImage(f, folder));
          } catch (err) {
            setError(err instanceof Error ? err.message : "Upload failed");
          } finally {
            setBusy(false);
          }
        }}
      />
    </div>
  );
}
