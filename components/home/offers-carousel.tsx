"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { Offer } from "@/lib/content";
import { photo } from "@/lib/images";

export function OffersCarousel({ offers }: { offers: Offer[] }) {
  const slides = offers.filter((o) => o.active);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 8000);
    return () => clearInterval(t);
  }, [paused, slides.length]);

  if (!slides.length) return null;
  const go = (d: number) => setI((n) => (n + d + slides.length) % slides.length);

  return (
    <div
      className="relative aspect-[4/5] w-full overflow-hidden rounded-[2.5rem] bg-forest-deep shadow-lift sm:aspect-[5/5] lg:aspect-[4/5]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Offers and new arrivals"
    >
      {slides.map((o, n) => (
        <div key={o.id} className={`absolute inset-0 transition-opacity duration-700 ${n === i ? "opacity-100" : "pointer-events-none opacity-0"}`} aria-hidden={n !== i}>
          {o.image && <Image src={photo(o.image, 1200)} alt="" fill preload={n === 0} sizes="(min-width: 1024px) 45vw, 92vw" className="object-cover" />}
          <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/90 via-forest-deep/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-7 text-ivory sm:p-9">
            {o.badge && <span className="inline-flex rounded-full bg-earth px-3 py-1 text-[0.7rem] font-bold uppercase tracking-widest text-white">{o.badge}</span>}
            <p className="mt-3 font-serif text-3xl leading-tight sm:text-4xl">{o.title}</p>
            {o.text && <p className="mt-2 max-w-md text-sm text-ivory/80 sm:text-base">{o.text}</p>}
            {o.href && (
              <Link href={o.href} tabIndex={n === i ? 0 : -1} className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-ivory px-5 text-sm font-semibold text-forest transition hover:bg-white">
                {o.cta || "Explore"} <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      ))}
      {slides.length > 1 && (
        <>
          <div className="absolute right-5 top-5 flex gap-2">
            <button type="button" onClick={() => go(-1)} aria-label="Previous offer" className="grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white backdrop-blur hover:bg-white/35"><ChevronLeft className="h-5 w-5" /></button>
            <button type="button" onClick={() => go(1)} aria-label="Next offer" className="grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white backdrop-blur hover:bg-white/35"><ChevronRight className="h-5 w-5" /></button>
          </div>
          <div className="absolute left-7 top-6 flex gap-1.5 sm:left-9">
            {slides.map((o, n) => (
              <button key={o.id} type="button" onClick={() => setI(n)} aria-label={`Show offer ${n + 1}`} className={`h-1.5 rounded-full transition-all ${n === i ? "w-7 bg-ivory" : "w-3 bg-ivory/45"}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
