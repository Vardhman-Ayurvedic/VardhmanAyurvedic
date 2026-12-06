import { Clock, MapPin, Navigation, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons";
import type { StoreInfo } from "@/lib/content";
import { site, telHref, whatsappLink } from "@/lib/site";

export function StoreVisit({ store }: { store: StoreInfo }) {
  return (
    <section className="container-x">
      <div className="grid overflow-hidden rounded-[2.5rem] bg-forest text-ivory shadow-lift lg:grid-cols-2">
        <div className="p-8 sm:p-12 lg:p-14">
          <p className="eyebrow !text-sage">Visit Vardhman Ayurvedic</p>
          <h2 className="mt-3 font-serif text-3xl leading-tight sm:text-4xl">Let&apos;s connect. Let&apos;s grow together.</h2>
          <p className="mt-4 text-ivory/75">
            Walk in to our {site.city} store, or reach us on call and WhatsApp. Retail customers, retailers and business associates are always welcome.
          </p>
          <ul className="mt-8 space-y-4 text-sm">
            <li className="flex gap-3"><MapPin className="h-5 w-5 shrink-0 text-sage" />{store.address}</li>
            <li className="flex gap-3"><Phone className="h-5 w-5 shrink-0 text-sage" /><a href={telHref(store.phone)} className="hover:underline">{store.phone}</a></li>
            {store.hours.map((h) => (
              <li key={h.days} className="flex gap-3"><Clock className="h-5 w-5 shrink-0 text-sage" />{h.days}: {h.time}</li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={store.directionsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full bg-ivory px-6 font-semibold text-forest hover:bg-white">
              <Navigation className="h-4 w-4" /> Get directions
            </a>
            <a href={whatsappLink(store.whatsapp, "Hello Vardhman Ayurvedic, I would like to visit the store.")} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full border border-ivory/30 px-6 font-semibold hover:bg-ivory/10">
              <WhatsAppIcon className="h-4 w-4" /> WhatsApp us
            </a>
          </div>
        </div>
        <div className="relative min-h-80 bg-forest-deep">
          <iframe
            title="Vardhman Ayurvedic location on Google Maps"
            src={store.mapEmbedUrl}
            className="absolute inset-0 h-full w-full border-0 grayscale-[30%]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </section>
  );
}
