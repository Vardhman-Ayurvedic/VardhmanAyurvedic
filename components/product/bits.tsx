import { Star } from "lucide-react";
import { classificationLabel, discountPct } from "@/lib/catalogue-shared";
import { inr } from "@/lib/site";
import type { Classification } from "@/lib/types";

const badgeTone: Record<Classification, string> = {
  otc: "bg-sage-soft text-forest",
  prescription: "bg-rx/10 text-rx",
  cosmetic: "bg-earth/15 text-earth-deep",
  raw_herb: "bg-botanical/12 text-botanical",
};

export function ClassBadge({ value, className = "" }: { value: Classification; className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wider ${badgeTone[value]} ${className}`}>
      {value === "prescription" ? "Rx · Prescription" : classificationLabel[value]}
    </span>
  );
}

export function Stars({ rating, size = "h-3.5 w-3.5" }: { rating: number; size?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={`${size} ${i <= Math.round(rating) ? "fill-gold text-gold" : "fill-line text-line"}`} />
      ))}
    </span>
  );
}

export function Price({ mrp, price, size = "md" }: { mrp: number; price: number; size?: "md" | "lg" }) {
  const off = discountPct(mrp, price);
  return (
    <span className="flex flex-wrap items-baseline gap-x-2">
      <span className={`font-semibold text-forest ${size === "lg" ? "text-3xl font-serif" : "text-lg"}`}>{inr(price)}</span>
      {off > 0 && (
        <>
          <span className="text-sm text-muted line-through">MRP {inr(mrp)}</span>
          <span className="text-sm font-semibold text-botanical">{off}% off</span>
        </>
      )}
    </span>
  );
}

export function DemoTag({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex rounded-full border border-dashed border-earth/60 bg-ivory/80 px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-widest text-earth-deep ${className}`}>
      Demo
    </span>
  );
}
