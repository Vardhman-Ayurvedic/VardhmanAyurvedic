import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Catalogue } from "@/components/catalogue/catalogue";
import { GridSkeleton } from "@/components/catalogue/grid-skeleton";
import { PageHero } from "@/components/page-hero";
import { getCategories, getCategory } from "@/lib/catalogue";
import { img } from "@/lib/images";

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.length ? categories.map((c) => ({ slug: c.slug })) : [{ slug: "all" }];
}

export async function generateMetadata({ params }: PageProps<"/categories/[slug]">): Promise<Metadata> {
  const c = await getCategory((await params).slug);
  return c ? { title: c.name, description: c.description } : {};
}

export default function CategoryPage({ params, searchParams }: PageProps<"/categories/[slug]">) {
  return (
    <Suspense fallback={<div><div className="h-72 animate-pulse bg-forest-deep/80" /><div className="container-x"><GridSkeleton /></div></div>}>
      <CategoryContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function CategoryContent({ params, searchParams }: PageProps<"/categories/[slug]">) {
  const { slug } = await params;
  const [category, categories] = await Promise.all([getCategory(slug), getCategories()]);
  if (!category) notFound();

  return (
    <>
      <PageHero eyebrow="Category" title={category.name} intro={category.description} image={category.image || img.spicesSpread}>
        <p className="mt-6 text-sm text-ivory/70">
          <Link href="/products" className="underline underline-offset-4 hover:text-ivory">All products</Link> / {category.name}
        </p>
      </PageHero>
      <section className="container-x py-12 lg:py-16">
        <Catalogue searchParams={searchParams} lockCategory={slug} />
        <div className="mt-16">
          <p className="eyebrow">More categories</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {categories.filter((c) => c.slug !== slug).map((c) => (
              <Link key={c.slug} href={`/categories/${c.slug}`} className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-forest hover:bg-sage-soft">{c.name}</Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
