import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Catalogue } from "@/components/catalogue/catalogue";
import { PageHero } from "@/components/page-hero";
import { getCategories } from "@/lib/catalogue";
import { img } from "@/lib/images";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Ayurvedic Products",
  description: "Browse Ayurvedic medicines, churnas, raw herbs, oils, herbal cosmetics and wellness products by category, brand, ingredient or need.",
};

export default function ProductsPage({ searchParams }: PageProps<"/products">) {
  return (
    <>
      <PageHero
        eyebrow="Our catalogue"
        title="Explore our world of Ayurveda"
        intro={`Ayurvedic medicines, herbal ingredients, natural cosmetics and wellness products from ${site.companiesCount} trusted companies.`}
        image={img.spicesSpread}
      >
        <Suspense>
          <CategoryChips />
        </Suspense>
      </PageHero>
      <section className="container-x py-12 lg:py-16">
        <Catalogue searchParams={searchParams} />
      </section>
    </>
  );
}

async function CategoryChips() {
  const categories = await getCategories();
  return (
    <div className="mt-8 flex flex-wrap gap-2">
      {categories.map((c) => (
        <Link key={c.slug} href={`/categories/${c.slug}`} className="rounded-full border border-ivory/25 bg-ivory/10 px-4 py-2 text-sm font-medium text-ivory backdrop-blur transition hover:bg-ivory hover:text-forest">
          {c.name}
        </Link>
      ))}
    </div>
  );
}
