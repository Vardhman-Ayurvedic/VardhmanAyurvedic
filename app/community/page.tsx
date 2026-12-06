import type { Metadata } from "next";
import { Suspense } from "react";
import { Camera, MessageSquareText, Video } from "lucide-react";
import { ReviewForm } from "@/components/forms/review-form";
import { InstagramIcon } from "@/components/icons";
import { PageHero } from "@/components/page-hero";
import { ReelsGrid } from "@/components/reels-grid";
import { SectionHeading } from "@/components/section-heading";
import { TestimonialsGrid } from "@/components/testimonials";
import { productNames } from "@/lib/catalogue";
import { getSiteContent } from "@/lib/content";
import { reels, reviews } from "@/lib/data/community";
import { img } from "@/lib/images";
import { publicReviews } from "@/lib/server/reviews";

export const metadata: Metadata = {
  title: "Community & Reviews",
  description: "Real customer reviews, product experiences and Instagram Reels from the Vardhman Ayurvedic community.",
};

export default async function CommunityPage() {
  const [shownReviews, productOptions, { store }] = await Promise.all([publicReviews(reviews), productNames(), getSiteContent()]);
  return (
    <>
      <PageHero eyebrow="Vardhman community" title="Real people. Real experiences." intro="Reviews, photos and Reels shared by our customers. Every submission is reviewed by our team before it is published." image={img.herbalTeaPot}>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#write-review" className="inline-flex h-12 items-center rounded-full bg-ivory px-6 font-semibold text-forest hover:bg-white">Write a review</a>
          <a href={store.instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full border border-ivory/30 px-6 font-semibold hover:bg-ivory/10">
            <InstagramIcon className="h-4 w-4" /> Follow @{store.instagramHandle}
          </a>
        </div>
      </PageHero>

      <section className="container-x py-20 lg:py-24">
        <SectionHeading eyebrow="Customer reviews" title="What people say about us" intro="Placeholder cards below show the layout. Real, approved reviews replace them automatically once the review inbox is connected." />
        <TestimonialsGrid reviews={shownReviews} className="mt-12" />
      </section>

      <section className="bg-ivory/60 py-20 lg:py-24">
        <div className="container-x">
          <SectionHeading eyebrow="On Instagram" title="Reels from our community" intro="Selected Reels from our page and from customers who tagged us, shared with their permission." />
          <ReelsGrid reels={reels.map((r) => ({ ...r, url: store.instagramUrl }))} className="mt-12" />
        </div>
      </section>

      <section className="container-x py-20 lg:py-24">
        <SectionHeading align="center" eyebrow="Join in" title="Have you tried our products? Share your experience." />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[
            [MessageSquareText, "Write a review", "Rate a product and tell others what you liked."],
            [Camera, "Add a photo", "Show the product, your routine or your visit to our store."],
            [Video, "Tag us on Instagram", `Post a Reel, tag @${store.instagramHandle} and paste the link below.`],
          ].map(([Icon, t, d]) => {
            const I = Icon as typeof Camera;
            return (
              <div key={t as string} className="card reveal p-7 text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-sage-soft text-forest"><I className="h-6 w-6" /></span>
                <p className="mt-4 font-serif text-xl text-forest">{t as string}</p>
                <p className="mt-2 text-sm text-muted">{d as string}</p>
              </div>
            );
          })}
        </div>

        <div id="write-review" className="card mx-auto mt-12 max-w-3xl scroll-mt-24 p-6 sm:p-10">
          <h2 className="font-serif text-3xl text-forest">Write a review</h2>
          <p className="mt-2 text-sm text-muted">Reviews are personal experiences and are not medical advice or proof that a product treats any condition.</p>
          <div className="mt-8">
            <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-ivory" />}>
              <ReviewForm products={productOptions} />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}
