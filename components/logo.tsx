import Link from "next/link";
import { LeafMark } from "@/components/icons";

export function Logo({ light = false, logoUrl = "" }: { light?: boolean; logoUrl?: string }) {
  return (
    <Link href="/" className="group flex shrink-0 items-center gap-2.5" aria-label="Vardhman Ayurvedic home">
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded logo, any aspect ratio
        <img src={logoUrl} alt="Vardhman Ayurvedic" className={`h-12 w-auto max-w-56 object-contain sm:h-14 ${light ? "rounded-xl bg-ivory p-1.5" : ""}`} />
      ) : (
        <>
          <LeafMark className={`h-11 w-11 shrink-0 sm:h-13 sm:w-13 ${light ? "text-sage" : "text-forest"}`} />
          <span className="leading-none">
            <span className={`block font-serif text-[1.45rem] font-semibold tracking-tight sm:text-[1.85rem] ${light ? "text-ivory" : "text-forest"}`}>Vardhman</span>
            <span className={`mt-0.5 block font-serif text-[1.05rem] italic tracking-wide sm:text-[1.3rem] ${light ? "text-sage" : "text-earth-deep"}`}>Ayurvedic</span>
          </span>
        </>
      )}
    </Link>
  );
}
