import Link from "next/link";
import type { Company } from "@/lib/types";

export function BrandCard({ c }: { c: Company }) {
  return (
    <Link
      href={`/brands/${c.slug}`}
      className="group flex w-48 shrink-0 flex-col items-center rounded-3xl border border-line bg-ivory-soft px-4 py-6 text-center transition hover:-translate-y-1 hover:border-sage hover:bg-white hover:shadow-soft sm:w-56"
    >
      {c.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded logos of any shape
        <img src={c.logoUrl} alt={c.name} className="h-16 w-32 object-contain" loading="lazy" />
      ) : (
        <span className="grid h-16 w-16 place-items-center rounded-2xl border border-dashed border-earth/50 font-serif text-2xl text-earth-deep transition group-hover:border-forest group-hover:text-forest">{c.monogram}</span>
      )}
      <span className="mt-3 line-clamp-1 text-sm font-semibold text-forest">{c.name}</span>
      <span className="mt-0.5 text-xs text-muted">{c.productCount} {c.productCount === 1 ? "product" : "products"}</span>
    </Link>
  );
}

const MAX_BRANDS = 40;
const SECONDS_PER_CARD = 4;

// Slowly scrolling row of brands (brands with the most products first); pauses on hover
// and stops for reduced-motion users. Speed stays the same however many brands there are.
export function BrandCarousel({ companies, className = "" }: { companies: Company[]; className?: string }) {
  if (!companies.length) return null;
  const shown = [...companies].sort((a, b) => b.productCount - a.productCount || a.name.localeCompare(b.name)).slice(0, MAX_BRANDS);
  const loop = shown.length < 8 ? [...shown, ...shown] : shown;
  return (
    <div className={`group/marquee relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)] ${className}`}>
      <div className="flex w-max gap-4 py-2 animate-marquee group-hover/marquee:[animation-play-state:paused] motion-reduce:animate-none" style={{ animationDuration: `${loop.length * SECONDS_PER_CARD}s` }}>
        {[...loop, ...loop].map((c, n) => (
          <div key={`${c.slug}-${n}`} aria-hidden={n >= loop.length}>
            <BrandCard c={c} />
          </div>
        ))}
      </div>
    </div>
  );
}
