import type { Metadata } from "next";
import Image from "next/image";
import { Building2, ClipboardList, FileSearch, PackageCheck, Store, Truck, Users } from "lucide-react";
import { BrandCarousel } from "@/components/brand-carousel";
import { getCompanies } from "@/lib/catalogue";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { img } from "@/lib/images";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Wholesale & Retail",
  description: `Wholesale supply of Ayurvedic medicines and herbal raw materials from ${site.companiesCount} companies, and a retail Ayurvedic store in ${site.city}.`,
};

const photo = (src: string, w = 1100) => `${src}?auto=format&fit=crop&w=${w}&q=72`;

export default async function ServicesPage() {
  const companies = await getCompanies();
  return (
    <>
      <PageHero eyebrow="Wholesale & Retail" title="Supporting every Ayurvedic requirement" intro="Whether you run a pharmacy, a clinic or a home, we have been the dependable link between Ayurvedic manufacturers and the people who need their products since 1988." image={img.spiceShop}>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="/wholesale-enquiry" className="inline-flex h-12 items-center gap-2 rounded-full bg-ivory px-6 font-semibold text-forest hover:bg-white"><Building2 className="h-4 w-4" />Wholesale enquiry</a>
          <a href="#retail" className="inline-flex h-12 items-center gap-2 rounded-full border border-ivory/30 px-6 font-semibold hover:bg-ivory/10"><Store className="h-4 w-4" />For customers</a>
        </div>
      </PageHero>

      {/* WHOLESALE */}
      <section id="wholesale" className="container-x scroll-mt-24 py-20 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading eyebrow="Wholesale division" title="Reliable supply for retailers, pharmacies and clinics" intro={`Through associations with ${site.companiesCount} companies, we supply Ayurvedic medicines, raw herbs, churnas, oils and herbal cosmetics in bulk quantities.`} />
            <ul className="reveal mt-8 grid gap-4 sm:grid-cols-2">
              {[
                ["Wide brand access", `${site.companiesCount} manufacturers through one partner`],
                ["Raw herbs in bulk", "Roots, leaves, barks and seeds by the kilo"],
                ["Requirement-based sourcing", "Tell us what you need, we find it"],
                ["Long-term relationships", "Decades of trade with retailers"],
              ].map(([t, d]) => (
                <li key={t} className="rounded-2xl border border-line bg-white p-5">
                  <p className="font-semibold text-forest">{t}</p>
                  <p className="mt-1 text-sm text-muted">{d}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="reveal relative aspect-[4/5] overflow-hidden rounded-[2.5rem] shadow-lift">
            <Image src={photo(img.driedHerbs)} alt="Dried medicinal herbs ready for wholesale supply" fill sizes="(min-width: 1024px) 45vw, 92vw" className="object-cover" />
          </div>
        </div>

        <div className="mt-20">
          <p className="eyebrow text-center">How wholesale works</p>
          <ol className="mt-8 grid gap-5 md:grid-cols-4">
            {[
              [ClipboardList, "Share your requirement", "Send the products, brands and quantities you need."],
              [FileSearch, "We check availability", "Our team confirms stock, pack sizes and pricing."],
              [PackageCheck, "Confirm the order", "Agree on terms and dispatch timelines."],
              [Truck, "Dispatch & support", "Goods are packed and dispatched, with ongoing support."],
            ].map(([Icon, t, d], i) => {
              const I = Icon as typeof Truck;
              return (
                <li key={t as string} className="card reveal relative p-6">
                  <span className="absolute right-5 top-5 font-serif text-4xl text-sage/60">0{i + 1}</span>
                  <I className="h-7 w-7 text-botanical" />
                  <p className="mt-4 font-serif text-lg text-forest">{t as string}</p>
                  <p className="mt-2 text-sm text-muted">{d as string}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="bg-white/70 py-20 lg:py-24">
        <div className="container-x">
          <SectionHeading eyebrow="Brand network" title="Some of the companies we work with" />
        </div>
        <BrandCarousel companies={companies} className="mt-10" />
      </section>

      {/* RETAIL */}
      <section id="retail" className="container-x scroll-mt-24 py-20 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="reveal relative order-2 aspect-[4/5] overflow-hidden rounded-[2.5rem] shadow-lift lg:order-1">
            <Image src={photo(img.skincareSet)} alt="Herbal skincare and personal care products" fill sizes="(min-width: 1024px) 45vw, 92vw" className="object-cover" />
          </div>
          <div className="order-1 lg:order-2">
            <SectionHeading eyebrow="Retail division" title="Your neighbourhood Ayurvedic store" intro={`Visit our ${site.city} store or order online. Our counter team has helped families find the right Ayurvedic products for over three decades.`} />
            <ul className="reveal mt-8 space-y-3">
              {["Ayurvedic medicines, OTC and on prescription", "Raw herbs, churnas and classical preparations", "Herbal cosmetics and personal care", "Guidance on brands and pack sizes", "Home delivery and store pickup"].map((t) => (
                <li key={t} className="flex items-center gap-3 text-ink/80"><Users className="h-4 w-4 text-botanical" />{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ENQUIRIES */}
      <section className="container-x">
        <SectionHeading align="center" eyebrow="Get in touch" title="Looking for products? Let's connect." />
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <div id="wholesale-enquiry" className="card scroll-mt-24 p-6 sm:p-8">
            <p className="flex items-center gap-2 font-serif text-2xl text-forest"><Building2 className="h-6 w-6 text-botanical" />Wholesale enquiry</p>
            <p className="mt-2 text-sm text-muted">For retailers, distributors, pharmacies, clinics and business associates.</p>
            <div className="mt-6"><EnquiryForm kind="wholesale" submitLabel="Submit wholesale enquiry" /></div>
          </div>
          <div className="card p-6 sm:p-8">
            <p className="flex items-center gap-2 font-serif text-2xl text-forest"><Store className="h-6 w-6 text-botanical" />Retail enquiry</p>
            <p className="mt-2 text-sm text-muted">Looking for a specific product? Ask us about availability.</p>
            <div className="mt-6"><EnquiryForm kind="retail" submitLabel="Submit retail enquiry" /></div>
          </div>
        </div>
      </section>
    </>
  );
}
