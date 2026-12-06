import Link from "next/link";
import { Quote } from "lucide-react";
import { DemoTag, Stars } from "@/components/product/bits";
import { getProduct } from "@/lib/catalogue";
import type { Review } from "@/lib/types";

export async function TestimonialsGrid({ reviews, className = "" }: { reviews: Review[]; className?: string }) {
  const products = await Promise.all(reviews.map((r) => (r.productSlug ? getProduct(r.productSlug) : null)));
  return (
    <div className={`grid gap-5 md:grid-cols-3 ${className}`}>
      {reviews.map((r, n) => {
        const p = products[n];
        return (
          <figure key={r.id} className="card reveal relative flex flex-col p-7">
            <Quote className="h-8 w-8 text-sage" />
            <div className="mt-4 flex items-center gap-2">
              <Stars rating={r.rating} />
              {r.isDemo && <DemoTag />}
            </div>
            <p className="mt-3 font-serif text-xl text-forest">{r.title}</p>
            <blockquote className="mt-2 flex-1 text-sm leading-relaxed text-muted">{r.body}</blockquote>
            <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-forest font-serif text-ivory">{r.name.charAt(0)}</span>
              <span className="text-sm">
                <span className="block font-semibold text-forest">{r.name}, {r.city}</span>
                {p && <Link href={`/products/${p.slug}`} className="text-xs text-earth-deep hover:underline">on {p.name}</Link>}
              </span>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}
