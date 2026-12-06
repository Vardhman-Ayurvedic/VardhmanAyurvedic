"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { saveContent } from "@/app/admin/catalogue-actions";
import { ImageField } from "@/components/admin/image-field";
import type { Offer, SiteContent } from "@/lib/content";

const input = "h-11 w-full rounded-2xl border border-line bg-white px-4 text-sm outline-none focus:border-botanical";
const area = `${input} h-auto py-3`;
const label = "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-forest";

function move<T>(list: T[], i: number, d: number) {
  const j = i + d;
  if (j < 0 || j >= list.length) return list;
  const copy = [...list];
  [copy[i], copy[j]] = [copy[j], copy[i]];
  return copy;
}

function Section({ title, intro, sectionKey, value, children }: { title: string; intro: string; sectionKey: keyof SiteContent; value: unknown; children: React.ReactNode }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <section className="card p-6 sm:p-8">
      <h2 className="font-serif text-2xl text-forest">{title}</h2>
      <p className="mt-1 text-sm text-muted">{intro}</p>
      <div className="mt-6 space-y-4">{children}</div>
      <div className="mt-6 flex items-center gap-3 border-t border-line pt-5">
        <button
          type="button"
          disabled={pending}
          onClick={() => start(async () => {
            const r = await saveContent(sectionKey, value);
            setMsg(r.ok ? { ok: true, text: "Saved. The website is updated." } : { ok: false, text: r.error ?? "Could not save" });
          })}
          className="h-11 rounded-full bg-forest px-6 text-sm font-semibold text-ivory disabled:opacity-60"
        >
          {pending ? "Saving..." : `Save ${title.toLowerCase()}`}
        </button>
        {msg && <span className={`text-sm ${msg.ok ? "text-botanical" : "text-rx"}`}>{msg.text}</span>}
      </div>
    </section>
  );
}

export function ContentEditor({ initial }: { initial: SiteContent }) {
  const [announcements, setAnnouncements] = useState(initial.announcements);
  const [hero, setHero] = useState(initial.hero);
  const [offers, setOffers] = useState(initial.offers);
  const [store, setStore] = useState(initial.store);
  const [story, setStory] = useState(initial.story);
  const setOffer = (i: number, patch: Partial<Offer>) => setOffers(offers.map((o, n) => (n === i ? { ...o, ...patch } : o)));
  const setChapter = (i: number, patch: Partial<SiteContent["story"]["chapters"][number]>) => setStory({ ...story, chapters: story.chapters.map((c, n) => (n === i ? { ...c, ...patch } : c)) });

  return (
    <div className="space-y-8">
      <nav className="flex flex-wrap gap-2 text-sm">
        {[["#announcements", "Announcement bar"], ["#hero", "Hero"], ["#offers", "Offers slider"], ["#store", "Store details"], ["#story", "Our Story"]].map(([h, l]) => (
          <a key={h} href={h} className="rounded-full border border-line bg-white px-4 py-2 font-semibold text-forest hover:bg-sage-soft">{l}</a>
        ))}
      </nav>

      <div id="announcements" className="scroll-mt-28">
        <Section title="Announcement bar" intro="Messages that rotate in the green bar at the very top of every page, one every 4 seconds." sectionKey="announcements" value={announcements.filter(Boolean)}>
          {announcements.map((a, i) => (
            <div key={i} className="flex gap-2">
              <input value={a} onChange={(e) => setAnnouncements(announcements.map((x, n) => (n === i ? e.target.value : x)))} className={input} />
              <button type="button" onClick={() => setAnnouncements(announcements.filter((_, n) => n !== i))} aria-label="Remove message" className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-rx hover:bg-rx/5"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
          <button type="button" onClick={() => setAnnouncements([...announcements, ""])} className="inline-flex h-10 items-center gap-2 rounded-full border border-dashed border-forest/40 px-4 text-sm font-semibold text-forest"><Plus className="h-4 w-4" />Add message</button>
        </Section>
      </div>

      <div id="hero" className="scroll-mt-28">
        <Section title="Hero" intro="The large heading on the left of the home page." sectionKey="hero" value={hero}>
          <label className="block"><span className={label}>Small line above heading</span><input value={hero.eyebrow} onChange={(e) => setHero({ ...hero, eyebrow: e.target.value })} className={input} /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block"><span className={label}>Heading</span><input value={hero.title} onChange={(e) => setHero({ ...hero, title: e.target.value })} className={input} /></label>
            <label className="block"><span className={label}>Highlighted word</span><input value={hero.highlight} onChange={(e) => setHero({ ...hero, highlight: e.target.value })} className={input} /></label>
          </div>
          <p className="text-xs text-muted">Shows as: {hero.title} <em>{hero.highlight}</em> since 1988.</p>
          <label className="block"><span className={label}>Paragraph</span><textarea value={hero.intro} onChange={(e) => setHero({ ...hero, intro: e.target.value })} rows={3} className={area} /></label>
        </Section>
      </div>

      <div id="offers" className="scroll-mt-28">
        <Section title="Offers slider" intro="Slides on the right of the home page hero: offers, new arrivals or announcements. Wide photos work best." sectionKey="offers" value={offers}>
          {offers.map((o, i) => (
            <div key={o.id} className="rounded-3xl border border-line bg-ivory/50 p-5">
              <div className="mb-4 flex items-center justify-between">
                <p className="font-semibold text-forest">Slide {i + 1}</p>
                <div className="flex items-center gap-1">
                  <label className="mr-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={o.active} onChange={(e) => setOffer(i, { active: e.target.checked })} className="h-4 w-4 accent-forest" />Show</label>
                  <button type="button" onClick={() => setOffers(move(offers, i, -1))} aria-label="Move up" className="grid h-9 w-9 place-items-center rounded-full hover:bg-white"><ArrowUp className="h-4 w-4" /></button>
                  <button type="button" onClick={() => setOffers(move(offers, i, 1))} aria-label="Move down" className="grid h-9 w-9 place-items-center rounded-full hover:bg-white"><ArrowDown className="h-4 w-4" /></button>
                  <button type="button" onClick={() => setOffers(offers.filter((_, n) => n !== i))} aria-label="Delete slide" className="grid h-9 w-9 place-items-center rounded-full text-rx hover:bg-white"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block"><span className={label}>Badge</span><input value={o.badge} onChange={(e) => setOffer(i, { badge: e.target.value })} placeholder="New arrival, 20% off" className={input} /></label>
                <label className="block"><span className={label}>Title</span><input value={o.title} onChange={(e) => setOffer(i, { title: e.target.value })} className={input} /></label>
                <label className="block md:col-span-2"><span className={label}>Text</span><input value={o.text} onChange={(e) => setOffer(i, { text: e.target.value })} className={input} /></label>
                <label className="block"><span className={label}>Button link</span><input value={o.href} onChange={(e) => setOffer(i, { href: e.target.value })} placeholder="/products/... or /products?use=immunity" className={input} /></label>
                <label className="block"><span className={label}>Button text</span><input value={o.cta} onChange={(e) => setOffer(i, { cta: e.target.value })} className={input} /></label>
                <div className="md:col-span-2"><ImageField label="Slide photo" value={o.image} onChange={(image) => setOffer(i, { image })} folder="site" /></div>
              </div>
            </div>
          ))}
          <button type="button" onClick={() => setOffers([...offers, { id: `o${Date.now()}`, badge: "", title: "", text: "", image: "", href: "/products", cta: "Shop now", active: true }])} className="inline-flex h-10 items-center gap-2 rounded-full border border-dashed border-forest/40 px-4 text-sm font-semibold text-forest"><Plus className="h-4 w-4" />Add slide</button>
        </Section>
      </div>

      <div id="store" className="scroll-mt-28">
        <Section title="Store details" intro="Used in the header, footer, contact page, WhatsApp buttons, emails and checkout." sectionKey="store" value={store}>
          <ImageField label="Logo" value={store.logoUrl} onChange={(logoUrl) => setStore({ ...store, logoUrl })} folder="site" hint="Leave empty to show the text logo. A wide PNG with a transparent background works best." />
          <label className="block"><span className={label}>Address</span><textarea value={store.address} onChange={(e) => setStore({ ...store, address: e.target.value })} rows={2} className={area} /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block"><span className={label}>Phone</span><input value={store.phone} onChange={(e) => setStore({ ...store, phone: e.target.value })} className={input} /></label>
            <label className="block"><span className={label}>WhatsApp number (with 91)</span><input value={store.whatsapp} onChange={(e) => setStore({ ...store, whatsapp: e.target.value.replace(/\D/g, "") })} placeholder="919876543210" className={input} /></label>
            <label className="block"><span className={label}>Email</span><input value={store.email} onChange={(e) => setStore({ ...store, email: e.target.value })} className={input} /></label>
            <label className="block"><span className={label}>GST number</span><input value={store.gst} onChange={(e) => setStore({ ...store, gst: e.target.value.toUpperCase() })} className={input} /></label>
            <label className="block"><span className={label}>Instagram link</span><input value={store.instagramUrl} onChange={(e) => setStore({ ...store, instagramUrl: e.target.value })} className={input} /></label>
            <label className="block"><span className={label}>Instagram handle</span><input value={store.instagramHandle} onChange={(e) => setStore({ ...store, instagramHandle: e.target.value.replace(/^@/, "") })} className={input} /></label>
            <label className="block"><span className={label}>Google Maps directions link</span><input value={store.directionsUrl} onChange={(e) => setStore({ ...store, directionsUrl: e.target.value })} className={input} /></label>
            <label className="block"><span className={label}>Google Maps embed link</span><input value={store.mapEmbedUrl} onChange={(e) => setStore({ ...store, mapEmbedUrl: e.target.value })} placeholder="From Google Maps > Share > Embed a map" className={input} /></label>
            <label className="block"><span className={label}>Free delivery above ₹</span><input type="number" value={store.freeShippingAbove} onChange={(e) => setStore({ ...store, freeShippingAbove: Number(e.target.value) })} className={input} /></label>
            <label className="block"><span className={label}>Delivery charge ₹</span><input type="number" value={store.shippingFee} onChange={(e) => setStore({ ...store, shippingFee: Number(e.target.value) })} className={input} /></label>
          </div>
          <label className="flex items-center gap-2.5 text-sm"><input type="checkbox" checked={store.codAvailable} onChange={(e) => setStore({ ...store, codAvailable: e.target.checked })} className="h-5 w-5 accent-forest" />Offer Cash on Delivery</label>
          <div>
            <span className={label}>Opening hours</span>
            <div className="space-y-2">
              {store.hours.map((h, i) => (
                <div key={i} className="flex gap-2">
                  <input value={h.days} onChange={(e) => setStore({ ...store, hours: store.hours.map((x, n) => (n === i ? { ...x, days: e.target.value } : x)) })} placeholder="Monday to Saturday" className={input} />
                  <input value={h.time} onChange={(e) => setStore({ ...store, hours: store.hours.map((x, n) => (n === i ? { ...x, time: e.target.value } : x)) })} placeholder="9:30 AM to 8:30 PM" className={input} />
                  <button type="button" onClick={() => setStore({ ...store, hours: store.hours.filter((_, n) => n !== i) })} aria-label="Remove row" className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-rx hover:bg-rx/5"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
              <button type="button" onClick={() => setStore({ ...store, hours: [...store.hours, { days: "", time: "" }] })} className="inline-flex h-10 items-center gap-2 rounded-full border border-dashed border-forest/40 px-4 text-sm font-semibold text-forest"><Plus className="h-4 w-4" />Add row</button>
            </div>
          </div>
        </Section>
      </div>

      <div id="story" className="scroll-mt-28">
        <Section title="Our Story" intro="Text and photos on the Our Story page." sectionKey="story" value={story}>
          <ImageField label="Founder photo" value={story.founderPhoto} onChange={(founderPhoto) => setStory({ ...story, founderPhoto })} folder="site" />
          <label className="block"><span className={label}>Founder story (blank line between paragraphs)</span>
            <textarea value={story.paragraphs.join("\n\n")} onChange={(e) => setStory({ ...story, paragraphs: e.target.value.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean) })} rows={6} className={area} />
          </label>
          <label className="block"><span className={label}>Quote</span><input value={story.quote} onChange={(e) => setStory({ ...story, quote: e.target.value })} className={input} /></label>
          <p className={label}>Timeline</p>
          {story.chapters.map((c, i) => (
            <div key={i} className="rounded-3xl border border-line bg-ivory/50 p-5">
              <div className="mb-3 flex justify-end gap-1">
                <button type="button" onClick={() => setStory({ ...story, chapters: move(story.chapters, i, -1) })} aria-label="Move up" className="grid h-9 w-9 place-items-center rounded-full hover:bg-white"><ArrowUp className="h-4 w-4" /></button>
                <button type="button" onClick={() => setStory({ ...story, chapters: move(story.chapters, i, 1) })} aria-label="Move down" className="grid h-9 w-9 place-items-center rounded-full hover:bg-white"><ArrowDown className="h-4 w-4" /></button>
                <button type="button" onClick={() => setStory({ ...story, chapters: story.chapters.filter((_, n) => n !== i) })} aria-label="Delete" className="grid h-9 w-9 place-items-center rounded-full text-rx hover:bg-white"><Trash2 className="h-4 w-4" /></button>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block"><span className={label}>Year or label</span><input value={c.year} onChange={(e) => setChapter(i, { year: e.target.value })} className={input} /></label>
                <label className="block"><span className={label}>Title</span><input value={c.title} onChange={(e) => setChapter(i, { title: e.target.value })} className={input} /></label>
                <label className="block md:col-span-2"><span className={label}>Text</span><textarea value={c.text} onChange={(e) => setChapter(i, { text: e.target.value })} rows={3} className={area} /></label>
                <div className="md:col-span-2"><ImageField label="Photo" value={c.image} onChange={(image) => setChapter(i, { image })} folder="site" /></div>
              </div>
            </div>
          ))}
          <button type="button" onClick={() => setStory({ ...story, chapters: [...story.chapters, { year: "", title: "", text: "", image: "" }] })} className="inline-flex h-10 items-center gap-2 rounded-full border border-dashed border-forest/40 px-4 text-sm font-semibold text-forest"><Plus className="h-4 w-4" />Add timeline step</button>
        </Section>
      </div>
    </div>
  );
}
