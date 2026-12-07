import type { MetadataRoute } from "next";
import { getArticles, getCategories, getProducts } from "@/lib/data";
import { SITE } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, articles, cats] = await Promise.all([getProducts(), getArticles(), getCategories()]);
  const pages = ["", "/about", "/gallery", "/articles", "/faq", "/contact", "/track"];
  return [
    ...pages.map((p) => ({ url: `${SITE.url}${p}` })),
    ...cats.map((c) => ({ url: `${SITE.url}/shop/${c.slug}` })),
    ...products.map((p) => ({ url: `${SITE.url}/product/${p.slug}` })),
    ...articles.map((a) => ({ url: `${SITE.url}/articles/${a.slug}` })),
  ];
}
