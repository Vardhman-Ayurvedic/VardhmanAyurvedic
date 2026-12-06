// Fixed brand facts. Everything a shop owner might change (contact details, hours,
// delivery charges, banners, story) is edited in Admin > Website content (see lib/content.ts).

export const site = {
  name: "Vardhman Ayurvedic",
  shortName: "Vardhman",
  tagline: "A Legacy of Trust Since 1988",
  description:
    "Vardhman Ayurvedic has served Gujarat since 1988 with Ayurvedic medicines, raw herbs, churnas, herbal cosmetics and wellness products through its wholesale and retail divisions, associated with 80+ companies.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  established: 1988,
  founder: "Mr. Yogesh Shah",
  companiesCount: "80+",
  city: "Vadodara",
  state: "Gujarat",
} as const;

export const nav = [
  { href: "/", label: "Home" },
  { href: "/about", label: "Our Story" },
  { href: "/products", label: "Products" },
  { href: "/brands", label: "Brands" },
  { href: "/community", label: "Community" },
  { href: "/services", label: "Wholesale & Retail" },
  { href: "/contact", label: "Contact" },
] as const;

// Stays true without reading the clock (Date() during prerender is disallowed with Cache Components).
export const legacyLabel = "35+ years";

export function whatsappLink(number: string, message: string) {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

export const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
