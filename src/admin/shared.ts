"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-browser";
import { CATEGORIES, PRODUCTS, type Product } from "@/lib/catalog";
import { ARTICLES } from "@/lib/articles";
import { STARTER_CERTIFICATES, STARTER_FAQS } from "@/lib/starter";
import { refreshSite } from "./ui";

export type CategoryRow = {
  slug: string;
  name: string;
  intro: string | null;
  filters: string[];
  image_url: string | null;
  image_caption: string | null;
  visible: boolean;
  show_on_home: boolean;
  sort: number;
};

/** Categories from the database (all of them, including hidden ones) */
export function useCategories() {
  const [cats, setCats] = useState<CategoryRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const reload = useCallback(async () => {
    const { data } = await supabase().from("categories").select("*").order("sort").order("name");
    setCats((data as CategoryRow[]) ?? []);
    setLoaded(true);
  }, []);
  useEffect(() => {
    reload();
  }, [reload]);
  return { cats, loaded, reload, name: (slug: string) => cats.find((c) => c.slug === slug)?.name ?? slug };
}

/** Upload a picture to storage and return its public address */
export async function uploadImage(file: File, folder: string): Promise<string | null> {
  const sb = supabase();
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${file.name.split(".").pop() ?? "jpg"}`;
  const { error } = await sb.storage.from("images").upload(path, file, { upsert: true });
  if (error) {
    alert("העלאת התמונה נכשלה: " + error.message);
    return null;
  }
  return sb.storage.from("images").getPublicUrl(path).data.publicUrl;
}

export function productRow(p: Product, sort: number) {
  return {
    slug: p.slug,
    category: p.category,
    title: p.title,
    short: p.short,
    description: p.description,
    base_price: p.basePrice,
    price_suffix: p.priceSuffix ?? null,
    stock_status: p.stock,
    stock_note: p.stockNote ?? null,
    options: p.options,
    checklist: p.checklist ?? null,
    includes: p.includes,
    faq: p.faq,
    image_caption: p.imageCaption,
    image_url: null,
    visible: true,
    featured: !!p.featured,
    sort,
  };
}

const STARTER: Record<string, () => object[]> = {
  categories: () =>
    CATEGORIES.map((c, i) => ({
      slug: c.slug,
      name: c.name,
      intro: c.intro,
      filters: c.filters,
      image_caption: c.imageCaption,
      visible: true,
      show_on_home: c.slug !== "packages",
      sort: i,
    })),
  products: () => PRODUCTS.map((p, i) => productRow(p, i)),
  articles: () => {
    const now = new Date().toISOString();
    return ARTICLES.map((a, i) => ({ slug: a.slug, title: a.title, tag: a.tag, tags: a.tags ?? [], featured: !!a.featured, excerpt: a.excerpt, body: a.body.join("\n"), read_minutes: a.readMinutes, published: true, published_at: now, sort: i }));
  },
  faqs: () => STARTER_FAQS.map((f, i) => ({ ...f, sort: i })),
  certificates: () => STARTER_CERTIFICATES.map((c, i) => ({ ...c, sort: i })),
};

export const STARTER_LABELS: Record<string, string> = {
  categories: "קטגוריות",
  products: "מוצרים",
  articles: "מאמרים",
  faqs: "שאלות נפוצות",
  certificates: "תעודות",
};

/** How many rows each content table has */
export async function contentCounts() {
  const sb = supabase();
  const entries = await Promise.all(
    Object.keys(STARTER).map(async (t) => {
      const { count } = await sb.from(t).select("*", { count: "exact", head: true });
      return [t, count ?? 0] as const;
    }),
  );
  return Object.fromEntries(entries) as Record<string, number>;
}

/** Fill the given (empty) tables with the starter content */
export async function importStarter(tables: string[]) {
  const sb = supabase();
  for (const t of tables) {
    const { error } = await sb.from(t).insert(STARTER[t]());
    if (error) throw new Error(`${STARTER_LABELS[t]}: ${error.message}`);
  }
  await refreshSite(["catalog", "articles", "content"]);
}
