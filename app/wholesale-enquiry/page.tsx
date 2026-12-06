import type { Metadata } from "next";
import { Building2, CheckCircle2 } from "lucide-react";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Wholesale Enquiry",
  description: `Bulk supply of Ayurvedic medicines, raw herbs and herbal products from ${site.companiesCount} companies. Send a wholesale enquiry to Vardhman Ayurvedic.`,
};

export default function WholesaleEnquiryPage() {
  return (
    <section className="container-x py-10 lg:py-14">
      <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:gap-12">
        <div className="lg:pt-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sage-soft text-forest"><Building2 className="h-6 w-6" /></span>
          <h1 className="mt-5 font-serif text-4xl text-forest sm:text-5xl">Wholesale enquiry</h1>
          <p className="mt-3 text-muted">For retailers, pharmacies, clinics, distributors and businesses. Tell us what you need and our wholesale team will get back to you with availability and pricing.</p>
          <ul className="mt-6 space-y-3 text-sm text-ink/80">
            {[`${site.companiesCount} Ayurvedic and herbal companies`, "Medicines, raw herbs, churnas, oils and cosmetics", "Requirement-based sourcing", `Serving businesses since ${site.established}`].map((t) => (
              <li key={t} className="flex items-center gap-2.5"><CheckCircle2 className="h-4 w-4 text-botanical" />{t}</li>
            ))}
          </ul>
        </div>
        <div className="card p-6 sm:p-10">
          <EnquiryForm kind="wholesale" submitLabel="Submit wholesale enquiry" />
        </div>
      </div>
    </section>
  );
}
