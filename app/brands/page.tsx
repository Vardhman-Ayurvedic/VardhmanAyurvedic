import type { Metadata } from "next";
import { BrandDirectory } from "@/components/catalogue/brand-directory";
import { PageHero } from "@/components/page-hero";
import { getCompanies } from "@/lib/catalogue";
import { img } from "@/lib/images";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Associated Brands",
  description: `Vardhman Ayurvedic is associated with ${site.companiesCount} Ayurvedic and herbal companies. Browse products company-wise.`,
};

export default async function BrandsPage() {
  const companies = await getCompanies();
  return (
    <>
      <PageHero
        eyebrow="Our network"
        title="Trusted brands. Diverse choices."
        intro={`We work with ${site.companiesCount} Ayurvedic and herbal companies. Pick a company to see every product we carry from them.`}
        image={img.spiceShop}
      />
      <section className="container-x py-14 lg:py-20">
        <BrandDirectory companies={companies} />
      </section>
    </>
  );
}
