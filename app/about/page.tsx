import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Eye, Handshake, Heart, ImageIcon, Leaf, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { img, photo } from "@/lib/images";
import { getSiteContent } from "@/lib/content";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Our Story",
  description: `The journey of Vardhman Ayurvedic, founded in ${site.established} by ${site.founder} in ${site.city}, from a small wholesale shop to a network of ${site.companiesCount} companies.`,
};

export default async function AboutPage() {
  const { story } = await getSiteContent();
  const chapters = story.chapters;
  return (
    <>
      <PageHero
        eyebrow={`Since ${site.established}`}
        title="A journey built on trust"
        intro={`From a small wholesale shop with two company associations to a trusted name working with ${site.companiesCount} companies. This is the story of Vardhman Ayurvedic.`}
        image={img.tree}
      />

      {/* FOUNDER */}
      <section className="container-x grid items-center gap-12 py-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20 lg:py-28">
        <div className="reveal relative mx-auto w-full max-w-md">
          {story.founderPhoto ? (
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] shadow-lift">
              <Image src={photo(story.founderPhoto, 900)} alt={site.founder} fill sizes="(min-width: 1024px) 35vw, 90vw" className="object-cover" />
            </div>
          ) : (
            <div className="grid aspect-[4/5] place-items-center rounded-[2.5rem] border-2 border-dashed border-earth/40 bg-ivory text-center">
              <div className="px-8">
                <ImageIcon className="mx-auto h-10 w-10 text-earth" />
                <p className="mt-3 font-serif text-xl text-forest">{site.founder}</p>
                <p className="mt-1 text-xs text-muted">Founder photograph can be added in Admin</p>
              </div>
            </div>
          )}
          <div className="absolute -bottom-6 -right-4 rounded-2xl bg-forest px-6 py-4 text-ivory shadow-lift">
            <p className="font-serif text-3xl">1988</p>
            <p className="text-xs text-ivory/70">Year founded</p>
          </div>
        </div>
        <div>
          <SectionHeading eyebrow="Our founder" title={<>It started with one shop and <span className="text-botanical">a promise of trust.</span></>} />
          <div className="reveal mt-6 space-y-4 text-lg leading-relaxed text-muted">
            {story.paragraphs.map((p) => <p key={p}>{p}</p>)}
            {story.quote && <p className="font-serif text-2xl italic text-forest">“{story.quote}”</p>}
          </div>
        </div>
      </section>

      {/* TIMELINE */}
      <section className="bg-ivory/60 py-20 lg:py-28">
        <div className="container-x">
          <SectionHeading align="center" eyebrow="Our journey" title="From 1988 to today" intro="The story of Vardhman Ayurvedic, from one shop to a trusted name across Gujarat." />
          <ol className="relative mt-16 space-y-16 before:absolute before:left-4 before:top-0 before:h-full before:w-px before:bg-sage md:before:left-1/2">
            {chapters.map((c, i) => (
              <li key={c.title} className="reveal relative grid gap-8 pl-12 md:grid-cols-2 md:gap-16 md:pl-0">
                <span className="absolute left-4 top-2 z-10 h-4 w-4 -translate-x-1/2 rounded-full border-4 border-ivory-soft bg-forest md:left-1/2" />
                <div className={`${i % 2 ? "md:order-2 md:pl-4" : "md:pr-4 md:text-right"}`}>
                  <p className="font-serif text-4xl text-botanical">{c.year}</p>
                  <h3 className="mt-2 font-serif text-2xl text-forest">{c.title}</h3>
                  <p className="mt-3 leading-relaxed text-muted">{c.text}</p>
                </div>
                <div className={`${i % 2 ? "md:order-1" : ""}`}>
                  <div className="relative aspect-[16/10] overflow-hidden rounded-[1.75rem] shadow-soft">
                    {c.image ? (
                      <Image src={photo(c.image, 900)} alt="" fill sizes="(min-width: 768px) 40vw, 85vw" className="object-cover" />
                    ) : (
                      <span className="absolute inset-0 grid place-items-center bg-ivory text-xs font-semibold uppercase tracking-wider text-earth-deep">Photo can be added in Admin</span>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* VALUES */}
      <section className="container-x py-20 lg:py-28">
        <SectionHeading align="center" eyebrow="What we believe" title="Our values" />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [ShieldCheck, "Authenticity", "Only genuine products, sourced from manufacturers and authorised channels."],
            [Handshake, "Relationships", "Partnerships with companies and retailers that last for decades."],
            [Heart, "Care", "Patient, honest guidance for every customer who walks in."],
            [Leaf, "Respect for Ayurveda", "Preserving traditional knowledge while serving modern needs."],
          ].map(([Icon, t, d]) => {
            const I = Icon as typeof Leaf;
            return (
              <div key={t as string} className="card reveal p-7">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sage-soft text-forest"><I className="h-6 w-6" /></span>
                <p className="mt-5 font-serif text-xl text-forest">{t as string}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted">{d as string}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* VISION */}
      <section className="container-x">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-forest p-10 text-ivory grain sm:p-14 lg:p-20">
          <Image src={photo(img.jungleLeaves, 1600)} alt="" fill sizes="100vw" className="object-cover opacity-15" />
          <div className="relative max-w-3xl">
            <Eye className="h-10 w-10 text-sage" />
            <h2 className="mt-6 font-serif text-3xl leading-tight sm:text-5xl">Our vision is to be the most trusted Ayurvedic destination for families and businesses, across Gujarat and beyond.</h2>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/products" className="inline-flex h-12 items-center gap-2 rounded-full bg-ivory px-7 font-semibold text-forest hover:bg-white">Explore products <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/contact" className="inline-flex h-12 items-center rounded-full border border-ivory/30 px-7 font-semibold hover:bg-ivory/10">Visit the store</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
