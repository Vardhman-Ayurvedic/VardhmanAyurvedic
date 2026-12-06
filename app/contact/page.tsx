import type { Metadata } from "next";
import { Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { InstagramIcon, WhatsAppIcon } from "@/components/icons";
import { PageHero } from "@/components/page-hero";
import { img } from "@/lib/images";
import { getSiteContent } from "@/lib/content";
import { site, telHref, whatsappLink } from "@/lib/site";
import Link from "next/link";
import { FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Visit Vardhman Ayurvedic in ${site.city}, call, WhatsApp or send an enquiry. Serving customers and businesses since ${site.established}.`,
};

export default async function ContactPage() {
  const { store } = await getSiteContent();
  const cards = [
    { icon: Phone, title: "Call us", value: store.phone, href: telHref(store.phone), cta: "Call now" },
    { icon: WhatsAppIcon, title: "WhatsApp", value: "Quick replies during store hours", href: whatsappLink(store.whatsapp, "Hello Vardhman Ayurvedic, I have a query."), cta: "Chat now" },
    { icon: Mail, title: "Email", value: store.email, href: `mailto:${store.email}`, cta: "Send email" },
    { icon: InstagramIcon, title: "Instagram", value: `@${store.instagramHandle}`, href: store.instagramUrl, cta: "Follow" },
  ];

  return (
    <>
      <PageHero eyebrow="Contact" title="Let's connect" intro={`Visit our store in ${site.city}, or reach us on call, WhatsApp and email. Walk-in customers, retailers and business associates are always welcome.`} image={img.herbalTea} />

      <section className="container-x -mt-10 relative z-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => (
            <a key={c.title} href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="card group p-6 transition hover:-translate-y-1 hover:shadow-lift">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sage-soft text-forest"><c.icon className="h-5 w-5" /></span>
              <p className="mt-4 font-serif text-xl text-forest">{c.title}</p>
              <p className="mt-1 break-words text-sm text-muted">{c.value}</p>
              <p className="mt-3 text-sm font-semibold text-botanical group-hover:underline">{c.cta}</p>
            </a>
          ))}
        </div>
      </section>

      <section className="container-x grid gap-8 py-20 lg:grid-cols-2 lg:py-24">
        <div className="space-y-6">
          <div className="card overflow-hidden">
            <div className="relative aspect-[4/3]">
              <iframe title="Vardhman Ayurvedic on Google Maps" src={store.mapEmbedUrl} className="absolute inset-0 h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
            <div className="space-y-4 p-6 sm:p-8">
              <p className="font-serif text-2xl text-forest">{site.name}</p>
              <p className="text-sm text-muted">Founded by {site.founder} · Established {site.established}</p>
              <ul className="space-y-3 text-sm">
                <li className="flex gap-3"><MapPin className="h-5 w-5 shrink-0 text-botanical" />{store.address}</li>
                {store.hours.map((h) => (
                  <li key={h.days} className="flex gap-3"><Clock className="h-5 w-5 shrink-0 text-botanical" />{h.days}: {h.time}</li>
                ))}
                {store.gst && <li className="flex gap-3"><FileText className="h-5 w-5 shrink-0 text-botanical" />GSTIN: {store.gst}</li>}
              </ul>
              <a href={store.directionsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full bg-forest px-6 font-semibold text-ivory hover:bg-forest-deep">
                <Navigation className="h-4 w-4" /> Get directions
              </a>
            </div>
          </div>
        </div>
        <div className="card p-6 sm:p-10">
          <p className="eyebrow">Send a message</p>
          <h2 className="mt-3 font-serif text-3xl text-forest">How can we help?</h2>
          <p className="mt-2 text-sm text-muted">For bulk orders, use the <Link href="/wholesale-enquiry" className="font-semibold text-forest underline">wholesale enquiry form</Link>.</p>
          <div className="mt-8"><EnquiryForm kind="general" submitLabel="Send message" /></div>
        </div>
      </section>
    </>
  );
}
