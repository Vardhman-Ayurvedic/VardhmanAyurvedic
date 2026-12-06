import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { Gallery } from "@/components/product/gallery";
import { ProductCard } from "@/components/product/product-card";
import { ProductTabs } from "@/components/product/product-tabs";
import { PurchasePanel } from "@/components/product/purchase-panel";
import { ClassBadge, DemoTag, Stars } from "@/components/product/bits";
import { concerns, getProduct, relatedProducts } from "@/lib/catalogue";
import { photo } from "@/lib/images";
import { site } from "@/lib/site";
import { getApprovedReviews } from "@/lib/server/reviews";
import type { Product, Review } from "@/lib/types";

export async function generateStaticParams() {
  // Prebuild the first products; the rest render on first visit and are then cached.
  const { searchProducts } = await import("@/lib/catalogue");
  const { items } = await searchProducts({ featured: true, pageSize: 24 });
  return items.length ? items.map((p) => ({ slug: p.slug })) : [{ slug: "placeholder" }];
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  return {
    title: p.form ? `${p.name} (${p.form})` : p.name,
    description: p.shortDescription || `${p.name} by ${p.companyName}`,
    openGraph: p.images[0] ? { images: [{ url: photo(p.images[0], 1200) }] } : undefined,
  };
}

export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <Suspense fallback={<div className="container-x grid gap-10 py-10 lg:grid-cols-2"><div className="aspect-square animate-pulse rounded-[2rem] bg-ivory" /><div className="h-96 animate-pulse rounded-[2rem] bg-ivory" /></div>}>
      <ProductPageContent params={params} />
    </Suspense>
  );
}

async function ProductPageContent({ params }: { params: PageProps<"/products/[slug]">["params"] }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const company = { slug: product.companySlug, name: product.companyName };
  const [related, reviews] = await Promise.all([relatedProducts(product), getApprovedReviews()]);
  const productReviews = reviews.filter((r) => r.productSlug === product.slug);
  const rating = productReviews.length ? productReviews.reduce((s, r) => s + r.rating, 0) / productReviews.length : 0;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(product, company.name)).replace(/</g, "\\u003c") }} />

      <div className="container-x pb-24 pt-8 md:pb-12">
        <nav className="text-sm text-muted" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-forest">Home</Link> / <Link href="/products" className="hover:text-forest">Products</Link> /{" "}
          {product.categorySlug && product.categoryName && (
            <><Link href={`/categories/${product.categorySlug}`} className="hover:text-forest">{product.categoryName}</Link> / </>
          )}
          <span className="text-forest">{product.name}</span>
        </nav>

        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <Gallery images={product.images} name={product.name} />

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <ClassBadge value={product.classification} />
              <span className="rounded-full bg-white px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-muted">{product.form}</span>
              {product.isDemo && <DemoTag />}
            </div>
            <Link href={`/brands/${company.slug}`} className="mt-5 block text-sm font-semibold uppercase tracking-[0.18em] text-earth-deep hover:text-forest">
              {company.name}
            </Link>
            <h1 className="mt-2 font-serif text-4xl leading-tight text-forest sm:text-5xl">{product.name}</h1>
            {productReviews.length > 0 && (
              <a href="#details" className="mt-3 flex items-center gap-2 text-sm text-muted">
                <Stars rating={rating} size="h-4 w-4" /> {rating.toFixed(1)} · {productReviews.length} {productReviews.length === 1 ? "review" : "reviews"}
              </a>
            )}
            <p className="mt-5 leading-relaxed text-ink/80">{product.shortDescription}</p>

            {product.concerns.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {product.concerns.map((c) => (
                  <Link key={c} href={`/products?use=${c}`} className="rounded-full bg-sage-soft px-3 py-1 text-xs font-semibold text-forest hover:bg-sage">
                    {concerns.find((x) => x.slug === c)?.name ?? c}
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-8">
              <PurchasePanel product={product} companyName={company.name} />
            </div>
          </div>
        </div>

        <section id="details" className="mt-20 scroll-mt-24">
          <ProductTabs product={product} reviewCount={productReviews.length} reviewsSlot={<ProductReviews product={product} reviews={productReviews} rating={rating} />} />
        </section>

        <section id="enquire" className="mt-20 scroll-mt-24">
          <div className="card grid gap-10 p-6 sm:p-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="eyebrow">{product.classification === "prescription" ? "Prescription enquiry" : "Retail & wholesale enquiry"}</p>
              <h2 className="mt-3 font-serif text-3xl text-forest">Enquire about {product.name}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {product.classification === "prescription"
                  ? "Attach a clear photo of your prescription. Our team will check it and confirm availability and the next steps."
                  : `Need a bulk quantity, a different pack size or store pickup in ${site.city}? Tell us and we will respond on call or WhatsApp.`}
              </p>
            </div>
            <EnquiryForm
              kind="product"
              product={{ slug: product.slug, name: product.name, company: company.name, prescription: product.classification === "prescription" }}
            />
          </div>
        </section>

        {related.length > 0 && (
          <section className="mt-20">
            <h2 className="font-serif text-3xl text-forest">You may also like</h2>
            <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
              {related.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}

function ProductReviews({ product, reviews, rating }: { product: Product; reviews: Review[]; rating: number }) {
  const dist = [5, 4, 3, 2, 1].map((star) => ({ star, count: reviews.filter((r) => r.rating === star).length }));

  return (
    <div className="grid gap-10 lg:grid-cols-[18rem_1fr]">
      <div>
        {reviews.length > 0 ? (
          <>
            <p className="font-serif text-5xl text-forest">{rating.toFixed(1)}</p>
            <Stars rating={rating} size="h-5 w-5" />
            <p className="mt-1 text-sm text-muted">{reviews.length} {reviews.length === 1 ? "review" : "reviews"}</p>
            <div className="mt-5 space-y-2">
              {dist.map((d) => (
                <div key={d.star} className="flex items-center gap-3 text-xs text-muted">
                  <span className="w-6">{d.star}★</span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                    <span className="block h-full rounded-full bg-gold" style={{ width: `${Math.round((d.count / reviews.length) * 100)}%` }} />
                  </span>
                  <span className="w-5 text-right">{d.count}</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <p className="font-serif text-2xl text-forest">No reviews yet</p>
        )}
        <Link href={`/community?product=${product.slug}#write-review`} className="mt-6 inline-flex h-11 items-center rounded-full border border-forest px-5 text-sm font-semibold text-forest hover:bg-sage-soft">
          Write a review
        </Link>
      </div>
      <div className="space-y-5">
        {reviews.length ? (
          reviews.map((r) => (
            <div key={r.id} className="border-b border-line pb-5">
              <div className="flex items-center gap-2">
                <Stars rating={r.rating} />
                {r.isDemo && <DemoTag />}
              </div>
              {r.title && <p className="mt-2 font-semibold text-forest">{r.title}</p>}
              <p className="mt-1 text-sm text-muted">{r.body}</p>
              <p className="mt-2 text-xs text-muted">{r.name}{r.city ? `, ${r.city}` : ""}</p>
            </div>
          ))
        ) : (
          <p className="text-sm text-muted">Be the first to share your experience with this product.</p>
        )}
      </div>
    </div>
  );
}

function jsonLd(p: Product, brand: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.shortDescription,
    image: p.images.map((i) => photo(i, 1200)),
    brand: { "@type": "Brand", name: brand },
    category: p.categoryName ?? p.form,
    ...(p.purchasable && {
      offers: p.variants.map((v) => ({
        "@type": "Offer",
        name: v.label,
        priceCurrency: "INR",
        price: v.price,
        availability: v.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        url: `${site.url}/products/${p.slug}`,
      })),
    }),
  };
}
