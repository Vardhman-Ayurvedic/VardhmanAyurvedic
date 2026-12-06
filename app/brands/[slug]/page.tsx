import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Catalogue } from "@/components/catalogue/catalogue";
import { GridSkeleton } from "@/components/catalogue/grid-skeleton";
import { getCompanies, getCompany } from "@/lib/catalogue";
import { getSiteContent } from "@/lib/content";
import { whatsappLink } from "@/lib/site";

export async function generateStaticParams() {
  const companies = await getCompanies();
  return companies.length ? companies.map((c) => ({ slug: c.slug })) : [{ slug: "all" }];
}

export async function generateMetadata({ params }: PageProps<"/brands/[slug]">): Promise<Metadata> {
  const c = await getCompany((await params).slug);
  return c ? { title: `${c.name} Products`, description: `${c.tagline || "Products"} from ${c.name} at Vardhman Ayurvedic.` } : {};
}

export default function BrandPage({ params, searchParams }: PageProps<"/brands/[slug]">) {
  return (
    <Suspense fallback={<div className="container-x py-14"><div className="h-48 animate-pulse rounded-[2rem] bg-ivory" /><GridSkeleton /></div>}>
      <BrandContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function BrandContent({ params, searchParams }: PageProps<"/brands/[slug]">) {
  const { slug } = await params;
  const [company, { store }] = await Promise.all([getCompany(slug), getSiteContent()]);
  if (!company) notFound();

  return (
    <>
      <section className="leaf-texture border-b border-line">
        <div className="container-x py-14 lg:py-20">
          <p className="text-sm text-muted"><Link href="/brands" className="hover:text-forest">Brands</Link> / {company.name}</p>
          <div className="mt-6 flex flex-col gap-8 md:flex-row md:items-center">
            {company.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded logo
              <img src={company.logoUrl} alt={company.name} className="h-28 w-44 shrink-0 rounded-[2rem] bg-white object-contain p-4 shadow-soft" />
            ) : (
              <span className="grid h-28 w-28 shrink-0 place-items-center rounded-[2rem] border border-dashed border-earth/60 bg-white font-serif text-5xl text-earth-deep shadow-soft">{company.monogram}</span>
            )}
            <div className="max-w-2xl">
              <h1 className="font-serif text-4xl text-forest sm:text-5xl">{company.name}</h1>
              {company.tagline && <p className="mt-2 text-lg text-botanical">{company.tagline}</p>}
              {company.description && <p className="mt-3 text-muted">{company.description}</p>}
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={whatsappLink(store.whatsapp, `Hello, I would like the full product list from ${company.name}.`)} target="_blank" rel="noopener noreferrer" className="rounded-full bg-forest px-6 py-3 text-sm font-semibold text-ivory hover:bg-forest-deep">
                  Request full range on WhatsApp
                </a>
                <Link href="/wholesale-enquiry" className="rounded-full border border-forest px-6 py-3 text-sm font-semibold text-forest hover:bg-sage-soft">Wholesale enquiry</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="container-x py-12 lg:py-16">
        <h2 className="mb-6 font-serif text-2xl text-forest">{company.productCount} products from {company.name}</h2>
        <Catalogue searchParams={searchParams} lockBrand={slug} />
      </section>
    </>
  );
}
