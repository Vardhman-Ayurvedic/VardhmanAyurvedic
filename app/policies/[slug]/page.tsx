import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { buildPolicies, policies } from "@/lib/data/policies";
import { getSiteContent } from "@/lib/content";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return policies.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/policies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = policies.find((x) => x.slug === slug);
  return p ? { title: p.title } : {};
}

export default function PolicyPage({ params }: PageProps<"/policies/[slug]">) {
  return (
    <Suspense fallback={<div className="container-x py-16"><div className="h-96 animate-pulse rounded-[2rem] bg-ivory" /></div>}>
      <Policy params={params} />
    </Suspense>
  );
}

async function Policy({ params }: { params: PageProps<"/policies/[slug]">["params"] }) {
  const { slug } = await params;
  const { store } = await getSiteContent();
  const policy = buildPolicies(store).find((p) => p.slug === slug);
  if (!policy) notFound();

  return (
    <section className="container-x max-w-3xl py-14 lg:py-20">
      <p className="eyebrow">{site.name}</p>
      <h1 className="mt-3 font-serif text-4xl text-forest sm:text-5xl">{policy.title}</h1>
      <p className="mt-4 rounded-2xl border border-dashed border-earth/50 bg-ivory px-4 py-3 text-xs text-earth-deep">
        Draft. To be reviewed and confirmed by Vardhman Ayurvedic before launch.
      </p>
      <div className="mt-10 space-y-8">
        {policy.sections.map(([heading, body]) => (
          <div key={heading}>
            <h2 className="font-serif text-xl text-forest">{heading}</h2>
            <p className="mt-2 leading-relaxed text-ink/80">{body}</p>
          </div>
        ))}
      </div>
      <div className="mt-12 flex flex-wrap gap-2 border-t border-line pt-6">
        {policies.filter((p) => p.slug !== policy.slug).map((p) => (
          <Link key={p.slug} href={`/policies/${p.slug}`} className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-forest hover:bg-sage-soft">
            {p.title}
          </Link>
        ))}
      </div>
    </section>
  );
}
