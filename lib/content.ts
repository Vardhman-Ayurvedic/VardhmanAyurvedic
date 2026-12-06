import { cacheLife, cacheTag } from "next/cache";
import { img } from "@/lib/images";
import { supabaseAdmin } from "@/lib/server/supabase";

export type StoreInfo = {
  logoUrl: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  gst: string;
  hours: { days: string; time: string }[];
  mapEmbedUrl: string;
  directionsUrl: string;
  instagramUrl: string;
  instagramHandle: string;
  facebookUrl: string;
  youtubeUrl: string;
  freeShippingAbove: number;
  shippingFee: number;
  codAvailable: boolean;
};

export type Hero = { eyebrow: string; title: string; highlight: string; intro: string; image: string };

export type Offer = { id: string; badge: string; title: string; text: string; image: string; href: string; cta: string; active: boolean };

export type Story = {
  founderPhoto: string;
  paragraphs: string[];
  quote: string;
  chapters: { year: string; title: string; text: string; image: string }[];
};

export type SiteContent = { announcements: string[]; store: StoreInfo; hero: Hero; offers: Offer[]; story: Story };

export const CONTENT_KEYS = ["announcements", "store", "hero", "offers", "story"] as const;

// Defaults shown until the shop edits them in Admin > Website content. PLACEHOLDER values are marked.
export const defaultContent: SiteContent = {
  announcements: [
    "Free delivery on orders above ₹499",
    "Cash on Delivery available across India",
    "Genuine products from 80+ associated companies",
    "35+ years of trust across Gujarat",
  ],
  store: {
    logoUrl: "",
    address: "Store address to be confirmed, Vadodara, Gujarat, India",
    phone: "+91 94295 36817",
    whatsapp: "919429536817",
    email: "info@vardhmanayurvedic.com",
    gst: "",
    hours: [
      { days: "Monday to Saturday", time: "9:30 AM to 8:30 PM" },
      { days: "Sunday", time: "Closed" },
    ],
    mapEmbedUrl: "https://www.google.com/maps?q=Vadodara,+Gujarat&output=embed",
    directionsUrl: "https://share.google/8lFCWnIOB3xFZYR61",
    instagramUrl: "https://www.instagram.com/vardhmanayurvedicstore",
    instagramHandle: "vardhmanayurvedicstore",
    facebookUrl: "",
    youtubeUrl: "",
    freeShippingAbove: 499,
    shippingFee: 49,
    codAvailable: true,
  },
  hero: {
    eyebrow: "Established 1988 · Vadodara",
    title: "Preserving the legacy of",
    highlight: "Ayurveda",
    intro:
      "From a small wholesale shop with two company associations to a trusted network of 80+ companies, Vardhman Ayurvedic connects you with genuine Ayurvedic medicines, raw herbs and herbal care.",
    image: img.heroDropper,
  },
  offers: [
    { id: "o1", badge: "New arrival", title: "Kumkumadi Tailam", text: "Saffron-based classical face oil, now in store and online.", image: img.heroDropper, href: "/products/kumkumadi-tailam", cta: "Shop now", active: true },
    { id: "o2", badge: "Winter wellness", title: "Chyawanprash & kadha", text: "Seasonal favourites for the whole family.", image: img.honeyJar, href: "/products?use=immunity", cta: "Explore", active: true },
    { id: "o3", badge: "Wholesale", title: "Bulk supply for retailers", text: "80+ brands through one trusted partner.", image: img.spiceShop, href: "/wholesale-enquiry", cta: "Send enquiry", active: true },
  ],
  story: {
    founderPhoto: "",
    paragraphs: [
      "In 1988, Mr. Yogesh Shah founded Vardhman Ayurvedic as a small wholesale shop in Vadodara, with associations with just two companies.",
      "What grew the business was not advertising but relationships: manufacturers who trusted us with their products, retailers who relied on us for supply, and families who came back to our counter for decades.",
    ],
    quote: "Genuine products and honest advice. That is what Vardhman stands for.",
    chapters: [
      { year: "1988", title: "The beginning", text: "Mr. Yogesh Shah opened a small wholesale Ayurvedic shop in Vadodara, working with just two companies. The idea was simple: stock genuine products and stand behind every one of them.", image: img.spiceShop },
      { year: "The foundation", title: "Building relationships", text: "Year after year, honest dealings with manufacturers, retailers and customers built a reputation that brought more companies and more customers to the counter.", image: img.driedHerbs },
      { year: "The expansion", title: "Growing the network", text: "The range widened from classical medicines into raw herbs, churnas, oils, herbal cosmetics and personal care, as more Ayurvedic companies chose to work with Vardhman.", image: img.powderSpoons },
      { year: "Today", title: "80+ companies, two divisions", text: "Vardhman Ayurvedic is now associated with 80+ companies and runs a dedicated wholesale division alongside a retail store serving families across Gujarat.", image: img.skincareSet },
      { year: "Tomorrow", title: "Carrying the legacy forward", text: "With this website, the next generation is bringing the same trust online, so customers and businesses anywhere can discover, enquire and order from Vardhman.", image: img.plantWhite },
    ],
  },
};

export async function getSiteContent(): Promise<SiteContent> {
  "use cache";
  cacheTag("content");
  cacheLife("hours");
  const db = supabaseAdmin();
  if (!db) return defaultContent;
  const { data } = await db.from("site_content").select("key, value");
  const saved = Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
  return {
    announcements: Array.isArray(saved.announcements) ? saved.announcements : defaultContent.announcements,
    store: { ...defaultContent.store, ...(saved.store ?? {}) },
    hero: { ...defaultContent.hero, ...(saved.hero ?? {}) },
    offers: Array.isArray(saved.offers) ? saved.offers : defaultContent.offers,
    story: { ...defaultContent.story, ...(saved.story ?? {}) },
  };
}
