export type Classification = "otc" | "prescription" | "cosmetic" | "raw_herb";

export type Company = {
  slug: string;
  name: string;
  monogram: string;
  tagline: string;
  description: string;
  logoUrl: string | null;
  website: string | null;
  active: boolean;
  productCount: number;
};

export type Category = {
  slug: string;
  name: string;
  short: string;
  description: string;
  image: string;
  active: boolean;
  productCount: number;
};

export type Concern = {
  slug: string;
  name: string;
};

export type Variant = {
  id: string;
  label: string;
  mrp: number;
  price: number;
  inStock: boolean;
};

export type Ingredient = {
  name: string;
  quantity?: string;
};

export type Faq = {
  q: string;
  a: string;
};

export type Product = {
  slug: string;
  name: string;
  companySlug: string;
  companyName: string;
  categorySlug: string | null;
  categoryName: string | null;
  classification: Classification;
  form: string;
  purchasable: boolean;
  wholesaleAvailable: boolean;
  variants: Variant[];
  images: string[];
  shortDescription: string;
  description: string;
  highlights: string[];
  ingredients: Ingredient[];
  concerns: string[];
  howToUse: string;
  storage: string;
  faqs: Faq[];
  featured: boolean;
  bestseller: boolean;
  active: boolean;
  inStock: boolean;
  minPrice: number | null;
  source: string;
  sourceUrl: string | null;
  isDemo: boolean;
};

export type Review = {
  id: string;
  productSlug: string;
  name: string;
  city: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  isDemo: boolean;
};

export type Reel = {
  id: string;
  title: string;
  handle: string;
  thumbnail: string;
  url: string;
  productSlug?: string;
};

export type CartLine = {
  productSlug: string;
  variantId: string;
  quantity: number;
};
