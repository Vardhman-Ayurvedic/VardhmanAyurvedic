import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, Building2, Handshake, Leaf, Package, ShieldCheck, Sprout, Store, Truck, Users } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";
import { ProductCard } from "@/components/product/product-card";
import { ReelsGrid } from "@/components/reels-grid";
import { TestimonialsGrid } from "@/components/testimonials";
import { StoreVisit } from "@/components/store-visit";
import { BrandCarousel } from "@/components/brand-carousel";
import { OffersCarousel } from "@/components/home/offers-carousel";
import { concerns, getCategories, getCompanies, searchProducts } from "@/lib/catalogue";
import { getSiteContent } from "@/lib/content";
import { reels, reviews } from "@/lib/data/community";
import { img, photo } from "@/lib/images";
import { legacyLabel, site } from "@/lib/site";
import { publicReviews } from "@/lib/server/reviews";

export default async function HomePage() {
  const [content, categories, companies, favourites, shownReviews] = await Promise.all([
    getSiteContent(),
    getCategories(),
    getCompanies(),
    searchProducts({ featured: true, pageSize: 8 }),
    publicReviews(reviews),
  ]);
  const { hero, store } = content;

  return (
    <>
      {/* HERO: legacy message + offers */}
      <section className="relative overflow-hidden leaf-texture">
        <div className="container-x grid items-center gap-10 pb-16 pt-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pb-24 lg:pt-14">
          <div>
            <p className="eyebrow animate-fade-up">{hero.eyebrow}</p>
            <h1 className="mt-5 font-serif text-[2.6rem] leading-[1.02] tracking-tight text-forest animate-fade-up sm:text-6xl lg:text-[4.2rem]">
              {hero.title} <em className="font-normal text-botanical">{hero.highlight}</em> since 1988.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted animate-fade-up">{hero.intro}</p>
            <div className="mt-8 flex flex-wrap gap-3 animate-fade-up">
              <Link href="/products" className="inline-flex h-13 items-center gap-2 rounded-full bg-forest px-7 font-semibold text-ivory shadow-soft transition hover:bg-forest-deep">
                Shop Products <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/wholesale-enquiry" className="inline-flex h-13 items-center gap-2 rounded-full border border-forest/25 bg-white/60 px-7 font-semibold text-forest transition hover:border-forest">
                Wholesale Enquiry
              </Link>
            </div>

            <dl className="mt-12 grid max-w-lg grid-cols-3 divide-x divide-line rounded-3xl border border-line bg-white/70 py-5 shadow-soft backdrop-blur">
              {[
                ["1988", "Established"],
                [site.companiesCount, "Associated companies"],
                [legacyLabel.replace(" years", ""), "Years of trust"],
              ].map(([v, l]) => (
                <div key={l} className="px-3 text-center">
                  <dt className="sr-only">{l}</dt>
                  <dd className="font-serif text-3xl text-forest sm:text-4xl">{v}</dd>
                  <dd className="mt-1 text-[0.68rem] font-medium uppercase tracking-wider text-muted">{l}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 flex items-center gap-2 text-sm font-medium text-botanical">
              <ShieldCheck className="h-4 w-4" /> {legacyLabel} of trust across Gujarat
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
            <OffersCarousel offers={content.offers} />
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="border-y border-line bg-white/60">
        <div className="container-x grid grid-cols-2 gap-6 py-6 md:grid-cols-4">
          {[
            [ShieldCheck, "100% genuine", "Sourced from associated manufacturers"],
            [Truck, "Free delivery", `On orders above ₹${store.freeShippingAbove}`],
            [Package, store.codAvailable ? "Cash on Delivery" : "Secure payments", store.codAvailable ? "Pay when your order arrives" : "UPI, cards and netbanking"],
            [Store, "Visit our store", `${site.city}, ${site.state}`],
          ].map(([Icon, t, s]) => {
            const I = Icon as typeof ShieldCheck;
            return (
              <div key={t as string} className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-sage-soft text-forest"><I className="h-5 w-5" /></span>
                <div>
                  <p className="text-sm font-semibold text-forest">{t as string}</p>
                  <p className="text-xs text-muted">{s as string}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* INTRO */}
      <section className="container-x grid items-center gap-12 py-20 lg:grid-cols-2 lg:gap-20 lg:py-28">
        <div className="relative reveal">
          <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem] shadow-lift">
            <Image src={photo(img.spiceShop)} alt="Traditional herb bowls arranged at an Ayurvedic store" fill sizes="(min-width: 1024px) 45vw, 92vw" className="object-cover" />
          </div>
          <div className="absolute -bottom-6 left-6 right-6 grid grid-cols-3 gap-3 sm:left-auto sm:right-8 sm:w-80">
            {["Wholesale", "Retail", `${site.companiesCount} Brands`].map((t) => (
              <div key={t} className="rounded-2xl bg-white px-3 py-3 text-center text-xs font-semibold text-forest shadow-soft">{t}</div>
            ))}
          </div>
        </div>
        <div>
          <SectionHeading
            eyebrow="Who we are"
            title={<>Rooted in tradition. <span className="text-botanical">Growing with trust.</span></>}
            intro={`Since ${site.established}, Vardhman Ayurvedic has worked across wholesale and retail, bringing Ayurvedic medicines, herbal raw materials, churnas, cosmetics and wellness products to customers, retailers and practitioners across Gujarat.`}
          />
          <ul className="mt-8 space-y-4 reveal">
            {[
              ["A family business", `Founded by ${site.founder} and carried forward by the next generation.`],
              ["A wide, dependable range", "Classical and proprietary medicines, raw herbs, cosmetics and personal care under one roof."],
              ["Guidance you can trust", "Our team helps you find the right product, or the right manufacturer, for your need."],
            ].map(([t, d]) => (
              <li key={t} className="flex gap-4">
                <Leaf className="mt-1 h-5 w-5 shrink-0 text-earth" />
                <div>
                  <p className="font-semibold text-forest">{t}</p>
                  <p className="text-sm leading-relaxed text-muted">{d}</p>
                </div>
              </li>
            ))}
          </ul>
          <Link href="/about" className="mt-8 inline-flex items-center gap-2 font-semibold text-forest transition-all hover:gap-3">
            Discover our story <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* CATEGORIES */}
      {categories.length > 0 && (
        <section className="bg-ivory/60 py-20 lg:py-28">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHeading eyebrow="Shop by category" title="Discover the diversity of Ayurveda" />
              <Link href="/products" className="inline-flex items-center gap-2 font-semibold text-forest">View all products <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4 lg:gap-6">
              {categories.slice(0, 8).map((c) => (
                <Link key={c.slug} href={`/categories/${c.slug}`} className="group relative overflow-hidden rounded-[1.75rem] shadow-soft reveal">
                  <div className="relative aspect-[4/5] bg-forest-deep">
                    {c.image && <Image src={photo(c.image, 800)} alt={c.name} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover transition duration-700 group-hover:scale-105" />}
                    <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/85 via-forest-deep/20 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4 text-ivory sm:p-5">
                      <p className="font-serif text-lg leading-tight sm:text-xl">{c.name}</p>
                      <p className="mt-1 hidden text-xs text-ivory/75 sm:block">{c.short}</p>
                      <p className="mt-2 text-[0.7rem] font-semibold uppercase tracking-widest text-sage">{c.productCount} products</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAVOURITES */}
      {favourites.items.length > 0 && (
        <section className="container-x py-20 lg:py-28">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading eyebrow="Customer favourites" title="Trusted on our shelves for years" />
            <Link href="/products" className="inline-flex items-center gap-2 font-semibold text-forest">Shop all <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {favourites.items.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* SHOP BY NEED */}
      <section className="container-x">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-sage-soft px-6 py-12 sm:px-12 lg:px-16 lg:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.4fr]">
            <SectionHeading eyebrow="Shop by need" title="Find products by how you use them" intro="Browse by everyday wellness needs. Uses are shown exactly as described by manufacturers." />
            <div className="flex flex-wrap gap-3 reveal">
              {concerns.map((c) => (
                <Link key={c.slug} href={`/products?use=${c.slug}`} className="rounded-full border border-forest/15 bg-white px-5 py-3 text-sm font-semibold text-forest shadow-soft transition hover:-translate-y-0.5 hover:bg-forest hover:text-ivory">
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* LEGACY */}
      <section className="relative mt-20 overflow-hidden bg-forest text-ivory grain lg:mt-28">
        <Image src={photo(img.tree, 1800)} alt="" fill sizes="100vw" className="object-cover opacity-15" />
        <div className="container-x relative py-20 lg:py-28">
          <SectionHeading light align="center" eyebrow="Our legacy" title="Every great journey begins with a small step" intro="A story built on relationships, patience and the trust of generations of customers across Gujarat." />
          <ol className="mt-16 grid gap-6 md:grid-cols-3">
            {[
              ["1988", "The beginning", `Founded by ${site.founder} as a small wholesale shop with associations with just two companies.`],
              ["The growth", "Building relationships", "Through dedication and honest service, the business expanded its range and its network of Ayurvedic companies."],
              ["Today", "A growing network", `Associated with ${site.companiesCount} companies and running dedicated wholesale and retail divisions.`],
            ].map(([k, t, d], i) => (
              <li key={k} className="reveal relative rounded-[1.75rem] border border-ivory/15 bg-ivory/5 p-7 backdrop-blur">
                <span className="font-serif text-5xl text-sage">{k}</span>
                <p className="mt-4 font-serif text-xl text-ivory">{t}</p>
                <p className="mt-2 text-sm leading-relaxed text-ivory/75">{d}</p>
                <span className="absolute right-6 top-7 text-xs font-semibold text-ivory/40">0{i + 1}</span>
              </li>
            ))}
          </ol>
          <div className="mt-12 text-center">
            <Link href="/about" className="inline-flex h-12 items-center gap-2 rounded-full bg-ivory px-7 font-semibold text-forest transition hover:bg-white">
              Explore our complete journey <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* DIVISIONS */}
      <section className="container-x py-20 lg:py-28">
        <SectionHeading align="center" eyebrow="How we serve" title="Two divisions. One commitment to Ayurveda." />
        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          {[
            {
              icon: Building2,
              title: "Wholesale Distribution",
              text: "Connecting retailers, pharmacies, clinics and businesses with Ayurvedic medicines, herbal raw materials and products through our distribution network.",
              points: ["Bulk supply", `${site.companiesCount} company associations`, "Herbal raw materials", "Requirement-based sourcing"],
              cta: "Send wholesale enquiry",
              href: "/wholesale-enquiry",
              image: img.driedHerbs,
              dark: true,
            },
            {
              icon: Store,
              title: "Retail Ayurvedic Store",
              text: "Your destination for Ayurvedic medicines, herbal cosmetics, raw herbs, churnas and everyday wellness essentials, in store and online.",
              points: ["OTC Ayurvedic products", "Raw herbs and churnas", "Herbal cosmetics", "Personal guidance"],
              cta: "Shop retail",
              href: "/products",
              image: img.skincareSet,
              dark: false,
            },
          ].map((d) => (
            <div key={d.title} className={`reveal group relative overflow-hidden rounded-[2rem] ${d.dark ? "bg-forest-deep text-ivory" : "card"}`}>
              <div className="grid h-full sm:grid-cols-[1fr_0.8fr]">
                <div className="flex flex-col p-8 lg:p-10">
                  <span className={`grid h-12 w-12 place-items-center rounded-2xl ${d.dark ? "bg-ivory/10 text-sage" : "bg-sage-soft text-forest"}`}><d.icon className="h-6 w-6" /></span>
                  <h3 className={`mt-6 font-serif text-2xl lg:text-3xl ${d.dark ? "text-ivory" : "text-forest"}`}>{d.title}</h3>
                  <p className={`mt-3 text-sm leading-relaxed ${d.dark ? "text-ivory/75" : "text-muted"}`}>{d.text}</p>
                  <ul className="mt-6 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                    {d.points.map((p) => (
                      <li key={p} className="flex items-center gap-2"><Sprout className={`h-4 w-4 ${d.dark ? "text-sage" : "text-botanical"}`} />{p}</li>
                    ))}
                  </ul>
                  <Link href={d.href} className={`mt-8 inline-flex w-fit items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition ${d.dark ? "bg-ivory text-forest hover:bg-white" : "bg-forest text-ivory hover:bg-forest-deep"}`}>
                    {d.cta} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="relative hidden min-h-full sm:block">
                  <Image src={photo(d.image, 700)} alt="" fill sizes="25vw" className="object-cover transition duration-700 group-hover:scale-105" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* BRANDS */}
      {companies.length > 0 && (
        <section className="bg-white/70 py-20 lg:py-28">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHeading eyebrow="Our network" title="Strong relationships. Stronger network." intro={`We are associated with ${site.companiesCount} Ayurvedic and herbal companies.`} />
              <Link href="/brands" className="inline-flex items-center gap-2 font-semibold text-forest">All brands <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
          <BrandCarousel companies={companies} className="mt-12" />
        </section>
      )}

      {/* EXPERIENCES */}
      <section className="container-x py-20 lg:py-28">
        <SectionHeading align="center" eyebrow="Real experiences" title="Trusted by customers. Experienced by people." intro="Reviews appear here after customers submit them and our team approves them." />
        <TestimonialsGrid reviews={shownReviews.slice(0, 3)} className="mt-12" />
      </section>

      <section className="bg-ivory/60 py-20 lg:py-28">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading eyebrow={`@${store.instagramHandle}`} title="Follow the world of Ayurveda" intro="Store stories, product guides and real customer experiences from our Instagram community." />
            <a href={store.instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full bg-forest px-6 font-semibold text-ivory hover:bg-forest-deep">
              Follow us on Instagram
            </a>
          </div>
          <ReelsGrid reels={reels.map((r) => ({ ...r, url: store.instagramUrl }))} className="mt-12" />
        </div>
      </section>

      {/* WHY US */}
      <section className="container-x py-20 lg:py-28">
        <SectionHeading align="center" eyebrow="Why Vardhman" title="Experience built on trust" />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {[
            [Award, "Legacy since 1988", `${legacyLabel} of trust across Gujarat.`],
            [Handshake, `${site.companiesCount} companies`, "Long-standing manufacturer relationships."],
            [Building2, "Wholesale & retail", "One partner for businesses and families."],
            [Leaf, "Diverse range", "Medicines, herbs, cosmetics and wellness."],
            [Users, "People first", "Honest guidance at the counter and online."],
          ].map(([Icon, t, d]) => {
            const I = Icon as typeof Award;
            return (
              <div key={t as string} className="card reveal p-6 text-center transition hover:-translate-y-1 hover:shadow-lift">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-sage-soft text-forest"><I className="h-6 w-6" /></span>
                <p className="mt-5 font-serif text-lg text-forest">{t as string}</p>
                <p className="mt-2 text-sm text-muted">{d as string}</p>
              </div>
            );
          })}
        </div>
      </section>

      <StoreVisit store={store} />
    </>
  );
}
