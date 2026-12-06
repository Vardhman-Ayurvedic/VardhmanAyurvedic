// Pure helpers safe to use in both server and client components.
import type { Classification, Product } from "@/lib/types";

export { concerns, classificationLabel } from "@/lib/data/taxonomy";

export const discountPct = (mrp: number, price: number) => (mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0);
export const firstVariant = (p: Product) => p.variants.find((v) => v.inStock) ?? p.variants[0];
export const minPrice = (p: Product) => (p.variants.length ? Math.min(...p.variants.map((v) => v.price)) : 0);
export const isPurchasable = (classification: Classification, flag: boolean) => classification !== "prescription" && flag;

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .slice(0, 80);
