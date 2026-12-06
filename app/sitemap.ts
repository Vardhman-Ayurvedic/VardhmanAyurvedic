import type { MetadataRoute } from "next";
import { allProductSlugs, getCategories, getCompanies } from "@/lib/catalogue";
import { policies } from "@/lib/data/policies";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, companies, slugs] = await Promise.all([getCategories(), getCompanies(), allProductSlugs()]);
  const pages = ["", "/about", "/products", "/brands", "/community", "/services", "/wholesale-enquiry", "/contact", "/track"];
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}`, priority: p === "" ? 1 : 0.8 })),
    ...categories.map((c) => ({ url: `${site.url}/categories/${c.slug}`, priority: 0.7 })),
    ...companies.map((c) => ({ url: `${site.url}/brands/${c.slug}`, priority: 0.6 })),
    ...policies.map((p) => ({ url: `${site.url}/policies/${p.slug}`, priority: 0.3 })),
    ...slugs.map((slug) => ({ url: `${site.url}/products/${slug}`, priority: 0.7 })),
  ];
}
