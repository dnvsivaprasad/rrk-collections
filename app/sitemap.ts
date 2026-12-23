import type { MetadataRoute } from "next";
import { siteConfig, staticPages } from "@/lib/config";
import { getActiveCategories } from "@/services/catalog";
import { getPublishedSlugs } from "@/services/products";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.url.replace(/\/$/, "");
  let products: { slug: string; updated_at: string }[] = [];
  let categories: { slug: string }[] = [];
  try {
    [products, categories] = await Promise.all([getPublishedSlugs(), getActiveCategories()]);
  } catch {
    // Database unreachable at build time: publish only the static URLs; the sitemap refreshes hourly.
  }
  return [
    { url: base, changeFrequency: "daily", priority: 1 },
    { url: `${base}/products`, changeFrequency: "daily", priority: 0.9 },
    ...categories.map((c) => ({ url: `${base}/products?category=${c.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...products.map((p) => ({ url: `${base}/products/${p.slug}`, lastModified: p.updated_at, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...Object.keys(staticPages).map((s) => ({ url: `${base}/${s}`, changeFrequency: "monthly" as const, priority: 0.3 })),
  ];
}
