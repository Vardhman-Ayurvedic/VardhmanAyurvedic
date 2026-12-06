import { img } from "@/lib/images";
import type { Reel, Review } from "@/lib/types";

// DEMO content for layout only. Never publish these as real customer reviews.
export const reviews: Review[] = [
  { id: "r1", productSlug: "chyawanprash", name: "Sample Customer", city: "Vadodara", rating: 5, title: "Our family's go-to store", body: "Placeholder review. Real reviews submitted by customers will appear here after approval.", date: "2026-11-02", isDemo: true },
  { id: "r2", productSlug: "triphala-churna", name: "Sample Customer", city: "Ahmedabad", rating: 5, title: "Always genuine stock", body: "Placeholder review. Real reviews submitted by customers will appear here after approval.", date: "2026-10-18", isDemo: true },
  { id: "r3", productSlug: "bhringraj-hair-oil", name: "Sample Customer", city: "Surat", rating: 4, title: "Helpful staff", body: "Placeholder review. Real reviews submitted by customers will appear here after approval.", date: "2026-10-04", isDemo: true },
  { id: "r4", productSlug: "mahanarayan-tailam", name: "Sample Retailer", city: "Anand", rating: 5, title: "Reliable wholesale partner", body: "Placeholder review. Real reviews submitted by customers will appear here after approval.", date: "2026-09-21", isDemo: true },
  { id: "r5", productSlug: "kumkumadi-tailam", name: "Sample Customer", city: "Vadodara", rating: 5, title: "Found exactly what I needed", body: "Placeholder review. Real reviews submitted by customers will appear here after approval.", date: "2026-09-09", isDemo: true },
  { id: "r6", productSlug: "ashwagandha-churna", name: "Sample Customer", city: "Bharuch", rating: 4, title: "Good guidance at the counter", body: "Placeholder review. Real reviews submitted by customers will appear here after approval.", date: "2026-08-27", isDemo: true },
];

// DEMO reels. Replace url with real Instagram Reel links (with the creator's permission).
export const reels: Reel[] = [
  { id: "re1", title: "Inside our Vadodara store", handle: "@vardhmanayurvedic", thumbnail: "spiceShop", url: "https://www.instagram.com/vardhmanayurvedic", productSlug: undefined },
  { id: "re2", title: "How churnas are packed", handle: "@vardhmanayurvedic", thumbnail: "powderSpoons", url: "https://www.instagram.com/vardhmanayurvedic", productSlug: "triphala-churna" },
  { id: "re3", title: "A customer's hair oil routine", handle: "@customer_handle", thumbnail: "heroDropper", url: "https://www.instagram.com/vardhmanayurvedic", productSlug: "bhringraj-hair-oil" },
  { id: "re4", title: "Morning kadha ritual", handle: "@customer_handle", thumbnail: "herbalTeaPot", url: "https://www.instagram.com/vardhmanayurvedic", productSlug: "herbal-kadha-tea" },
  { id: "re5", title: "Raw herbs, explained", handle: "@vardhmanayurvedic", thumbnail: "driedHerbs", url: "https://www.instagram.com/vardhmanayurvedic", productSlug: "ashwagandha-root" },
  { id: "re6", title: "Skincare shelf tour", handle: "@customer_handle", thumbnail: "skincareSet", url: "https://www.instagram.com/vardhmanayurvedic", productSlug: "kumkumadi-tailam" },
].map((r) => ({ ...r, thumbnail: img[r.thumbnail as keyof typeof img] }));
