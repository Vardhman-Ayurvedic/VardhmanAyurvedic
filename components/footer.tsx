import Link from "next/link";
import { Clock, FileText, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/logo";
import { InstagramIcon, WhatsAppIcon } from "@/components/icons";
import { getCategories } from "@/lib/catalogue";
import { getSiteContent } from "@/lib/content";
import { policies } from "@/lib/data/policies";
import { nav, site, telHref, whatsappLink } from "@/lib/site";

export async function Footer() {
  const [{ store }, categories] = await Promise.all([getSiteContent(), getCategories()]);
  return (
    <footer className="relative mt-24 overflow-hidden bg-forest-deep text-ivory/80 grain">
      <div className="container-x relative grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <Logo light size="lg" logoUrl={store.logoUrl} />
          <p className="mt-5 max-w-sm text-sm leading-relaxed">
            Founded by {site.founder} in {site.established}, Vardhman Ayurvedic has grown from a small wholesale shop with two
            company associations into a trusted Ayurvedic destination across Gujarat, working with {site.companiesCount} companies.
          </p>
          <div className="mt-6 flex gap-3">
            {store.instagramUrl && (
              <a href={store.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid h-10 w-10 place-items-center rounded-full border border-ivory/20 transition hover:bg-ivory hover:text-forest">
                <InstagramIcon className="h-5 w-5" />
              </a>
            )}
            <a href={whatsappLink(store.whatsapp, "Hello Vardhman Ayurvedic, I have a query.")} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="grid h-10 w-10 place-items-center rounded-full border border-ivory/20 transition hover:bg-ivory hover:text-forest">
              <WhatsAppIcon className="h-5 w-5" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="font-serif text-lg text-ivory">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="hover:text-sage">{n.label}</Link>
              </li>
            ))}
            <li><Link href="/wholesale-enquiry" className="hover:text-sage">Wholesale Enquiry</Link></li>
            <li><Link href="/account" className="hover:text-sage">My Account</Link></li>
            <li><Link href="/track" className="hover:text-sage">Track Order</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-serif text-lg text-ivory">Categories</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/categories/${c.slug}`} className="hover:text-sage">{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-serif text-lg text-ivory">Visit the store</h3>
          <ul className="mt-4 space-y-3.5 text-sm">
            <li className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sage" />{store.address}</li>
            <li className="flex gap-3"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-sage" /><a href={telHref(store.phone)} className="hover:text-sage">{store.phone}</a></li>
            <li className="flex gap-3"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-sage" /><a href={`mailto:${store.email}`} className="break-all hover:text-sage">{store.email}</a></li>
            {store.hours.map((h) => (
              <li key={h.days} className="flex gap-3"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-sage" />{h.days}: {h.time}</li>
            ))}
            {store.gst && <li className="flex gap-3"><FileText className="mt-0.5 h-4 w-4 shrink-0 text-sage" />GSTIN: {store.gst}</li>}
          </ul>
        </div>
      </div>

      <div className="relative border-t border-ivory/10">
        <div className="container-x flex flex-col gap-3 py-6 text-xs text-ivory/60 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <p>© {site.name}. Serving Ayurveda since {site.established}.</p>
            {policies.map((p) => (
              <Link key={p.slug} href={`/policies/${p.slug}`} className="hover:text-ivory">{p.title}</Link>
            ))}
          </div>
          <p className="max-w-2xl md:text-right">
            Product information is provided by manufacturers and is not medical advice. Prescription medicines are supplied only against a valid prescription.
          </p>
        </div>
      </div>
    </footer>
  );
}
