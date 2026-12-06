import Image from "next/image";
import { photo } from "@/lib/images";

export function PageHero({ eyebrow, title, intro, image, children }: { eyebrow: string; title: React.ReactNode; intro?: string; image: string; children?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-forest-deep text-ivory grain">
      <Image src={photo(image, 1800)} alt="" fill preload sizes="100vw" className="object-cover opacity-30" />
      <div className="absolute inset-0 bg-gradient-to-r from-forest-deep via-forest-deep/85 to-forest-deep/40" />
      <div className="container-x relative py-20 sm:py-24 lg:py-28">
        <p className="eyebrow !text-sage animate-fade-up">{eyebrow}</p>
        <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl animate-fade-up">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-base leading-relaxed text-ivory/80 sm:text-lg animate-fade-up">{intro}</p>}
        {children}
      </div>
    </section>
  );
}
