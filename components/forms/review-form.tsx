"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Star } from "lucide-react";
import { inputCls, labelCls } from "@/components/forms/enquiry-form";

export function ReviewForm({ products }: { products: { slug: string; name: string }[] }) {
  const params = useSearchParams();
  const preset = params.get("product") ?? "";
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [status, setStatus] = useState<{ state: "idle" | "sending" | "ok" | "error"; message?: string }>({ state: "idle" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!rating) return setStatus({ state: "error", message: "Please choose a star rating." });
    const form = e.currentTarget;
    const data = new FormData(form);
    data.set("rating", String(rating));
    setStatus({ state: "sending" });
    try {
      const res = await fetch("/api/reviews", { method: "POST", body: data });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      form.reset();
      setRating(0);
      setStatus({ state: "ok" });
    } catch (err) {
      setStatus({ state: "error", message: err instanceof Error ? err.message : "Something went wrong" });
    }
  }

  if (status.state === "ok") {
    return (
      <div className="rounded-3xl bg-sage-soft/60 p-10 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-botanical" />
        <p className="mt-3 font-serif text-2xl text-forest">Thank you for sharing</p>
        <p className="mt-2 text-sm text-muted">Your review will appear on the website once our team has approved it.</p>
        <button type="button" onClick={() => setStatus({ state: "idle" })} className="mt-4 text-xs font-semibold text-earth-deep underline">Write another review</button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className="block sm:col-span-2">
        <span className={labelCls}>Product</span>
        <select name="productSlug" defaultValue={preset} className={inputCls}>
          <option value="">General experience with Vardhman Ayurvedic</option>
          {products.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
        </select>
      </label>
      <div className="sm:col-span-2">
        <span className={labelCls}>Your rating</span>
        <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" onClick={() => setRating(n)} onMouseEnter={() => setHover(n)} aria-label={`${n} star${n > 1 ? "s" : ""}`} aria-pressed={rating === n}>
              <Star className={`h-8 w-8 transition ${(hover || rating) >= n ? "fill-gold text-gold" : "fill-line text-line"}`} />
            </button>
          ))}
        </div>
      </div>
      <label className="block"><span className={labelCls}>Name</span><input name="name" required className={inputCls} /></label>
      <label className="block"><span className={labelCls}>City</span><input name="city" className={inputCls} /></label>
      <label className="block sm:col-span-2"><span className={labelCls}>Title</span><input name="title" className={inputCls} placeholder="Sum up your experience" /></label>
      <label className="block sm:col-span-2"><span className={labelCls}>Your experience</span><textarea name="body" required rows={4} className={`${inputCls} h-auto py-3`} placeholder="Tell others about the product or your visit to our store" /></label>
      <label className="block"><span className={labelCls}>Photo (optional)</span><input name="photo" type="file" accept="image/*" className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-sage-soft file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-forest" /></label>
      <label className="block"><span className={labelCls}>Instagram Reel link (optional)</span><input name="instagramUrl" type="url" className={inputCls} placeholder="https://instagram.com/reel/..." /></label>
      <label className="flex items-start gap-2.5 text-xs text-muted sm:col-span-2">
        <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 accent-forest" />
        I allow Vardhman Ayurvedic to publish my review, photo and Reel on its website and social media. I understand my experience is personal and not medical advice.
      </label>
      {status.state === "error" && <p className="text-sm font-medium text-rx sm:col-span-2">{status.message}</p>}
      <button type="submit" disabled={status.state === "sending"} className="h-12 rounded-full bg-forest px-8 font-semibold text-ivory hover:bg-forest-deep disabled:opacity-60 sm:w-fit">
        {status.state === "sending" ? "Submitting..." : "Submit review"}
      </button>
    </form>
  );
}
