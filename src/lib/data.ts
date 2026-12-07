// Public data for the site. Everything comes from the database (Supabase) –
// only what visitors are allowed to see – and is cached; the admin refreshes
// the cache after every save (/api/revalidate).
// The built-in starter content is used only when USE_SAMPLE_DATA=1 (for development
// without a database); otherwise an empty table simply shows an empty section.
import { cacheLife, cacheTag } from "next/cache";
import { ARTICLES, type Article } from "./articles";
import { CATEGORIES, PRODUCTS, type Category, type Product, type PublicVariant, type StockStatus, type CategorySlug } from "./catalog";
import { STARTER_CERTIFICATES, STARTER_FAQS, type Certificate, type Faq } from "./starter";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./supabase-config";
import { DEFAULT_SETTINGS, type SiteSettings } from "./site";

const SAMPLE = process.env.USE_SAMPLE_DATA === "1";

function failed(what: string, e: unknown) {
  console.error(`[data] could not load ${what} from the database:`, (e as Error).message);
}

async function rest<T>(path: string): Promise<T> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}` },
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error(`supabase ${res.status}`);
  return res.json() as Promise<T>;
}

type ProductRow = {
  id: number;
  slug: string;
  category: CategorySlug;
  title: string;
  short: string | null;
  description: string | null;
  base_price: number | null;
  price_suffix: string | null;
  stock_status: StockStatus;
  stock_note: string | null;
  options: Product["options"];
  checklist: Product["checklist"] | null;
  includes: string[] | null;
  faq: [string, string][] | null;
  image_caption: string | null;
  image_url: string | null;
  featured: boolean;
};

type VariantRow = PublicVariant & { product_id: number };

/** Products shown on the site: visible products whose category is also visible (a hidden category hides its products everywhere) */
export async function getProducts(): Promise<Product[]> {
  const [all, cats] = await Promise.all([loadProducts(), getCategories()]);
  const shown = new Set(cats.map((c) => c.slug));
  return all.filter((p) => shown.has(p.category));
}

async function loadProducts(): Promise<Product[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");
  if (SAMPLE) return PRODUCTS;
  try {
    const [rows, variants] = await Promise.all([
      rest<ProductRow[]>("products?select=*&visible=eq.true&order=sort.asc,id.asc"),
      rest<VariantRow[]>("public_variants?select=product_id,selection,price,stock_state"),
    ]);
    return rows.map((r) => ({
      slug: r.slug,
      category: r.category,
      title: r.title,
      short: r.short ?? "",
      description: r.description ?? "",
      basePrice: r.base_price,
      priceSuffix: r.price_suffix ?? undefined,
      stock: r.stock_status,
      stockNote: r.stock_note ?? undefined,
      options: r.options ?? [],
      checklist: r.checklist ?? undefined,
      includes: r.includes ?? [],
      faq: r.faq ?? [],
      imageCaption: r.image_caption ?? r.title,
      imageUrl: r.image_url,
      featured: r.featured,
      variants: variants
        .filter((v) => v.product_id === r.id)
        .map(({ selection, price, stock_state }) => ({ selection, price, stock_state })),
    }));
  } catch (e) {
    failed("products", e);
    return [];
  }
}

type ArticleRow = {
  slug: string;
  title: string;
  tag: string | null;
  tags: string[] | null;
  excerpt: string | null;
  body: string | null;
  read_minutes: number | null;
  image_url: string | null;
  published_at: string | null;
  featured: boolean | null;
};

export async function getArticles(): Promise<Article[]> {
  "use cache";
  cacheTag("articles");
  cacheLife("hours");
  if (SAMPLE) return ARTICLES;
  try {
    const rows = await rest<ArticleRow[]>("articles?select=slug,title,tag,tags,excerpt,body,read_minutes,image_url,published_at,featured&published=eq.true&order=sort.asc,published_at.desc");
    return rows.map((r) => ({
      slug: r.slug,
      title: r.title,
      tag: r.tag ?? "",
      tags: r.tags ?? [],
      imageUrl: r.image_url,
      publishedAt: r.published_at,
      featured: !!r.featured,
      excerpt: r.excerpt ?? "",
      readMinutes: r.read_minutes ?? 4,
      body: (r.body ?? "").split(/\n+/).map((l) => l.trim()).filter(Boolean),
    }));
  } catch (e) {
    failed("articles", e);
    return [];
  }
}

// ---------- categories

type CategoryRow = {
  slug: string;
  name: string;
  intro: string | null;
  filters: string[] | null;
  image_url: string | null;
  image_caption: string | null;
  show_on_home: boolean | null;
};

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");
  if (SAMPLE) return CATEGORIES.map((c) => ({ ...c, showOnHome: c.slug !== "packages" }));
  try {
    const rows = await rest<CategoryRow[]>("categories?select=slug,name,intro,filters,image_url,image_caption,show_on_home&visible=eq.true&order=sort.asc,name.asc");
    return rows.map((r) => ({
      slug: r.slug,
      name: r.name,
      intro: r.intro ?? "",
      filters: r.filters ?? [],
      imageUrl: r.image_url,
      imageCaption: r.image_caption || `תמונה: ${r.name}`,
      showOnHome: r.show_on_home ?? true,
    }));
  } catch (e) {
    failed("categories", e);
    return [];
  }
}

export async function getCategory(slug: string) {
  return (await getCategories()).find((c) => c.slug === slug);
}

// ---------- FAQ, certificates

export async function getFaqs(): Promise<Faq[]> {
  "use cache";
  cacheTag("content");
  cacheLife("hours");
  if (SAMPLE) return STARTER_FAQS;
  try {
    return await rest<Faq[]>("faqs?select=grp,question,answer&visible=eq.true&order=sort.asc,id.asc");
  } catch (e) {
    failed("faqs", e);
    return [];
  }
}

export async function getCertificates(): Promise<Certificate[]> {
  "use cache";
  cacheTag("content");
  cacheLife("hours");
  if (SAMPLE) return STARTER_CERTIFICATES;
  try {
    return await rest<Certificate[]>("certificates?select=title,subtitle,image_url&visible=eq.true&order=sort.asc,id.asc");
  } catch (e) {
    failed("certificates", e);
    return [];
  }
}

// ---------- settings, testimonials, gallery

export async function getSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag("settings");
  cacheLife("hours");
  if (SAMPLE) return DEFAULT_SETTINGS;
  try {
    const rows = await rest<{ data: Partial<SiteSettings> }[]>("site_settings?select=data&id=eq.1");
    const saved = rows[0]?.data ?? {};
    // a saved empty text hides that part of the site; a field never saved keeps its default
    const clean = Object.fromEntries(Object.entries(saved).filter(([, v]) => typeof v === "string"));
    return { ...DEFAULT_SETTINGS, ...clean };
  } catch (e) {
    failed("settings", e);
    return DEFAULT_SETTINGS;
  }
}

export type Testimonial = { id: number; name: string; city: string | null; product: string | null; text: string };

export async function getTestimonials(): Promise<Testimonial[]> {
  "use cache";
  cacheTag("content");
  cacheLife("hours");
  try {
    return await rest<Testimonial[]>("testimonials?select=id,name,city,product,text&visible=eq.true&order=sort.asc,id.desc");
  } catch {
    return [];
  }
}

export type GalleryItem = { id: number; image_url: string; caption: string | null; category: string | null };

export async function getGallery(): Promise<GalleryItem[]> {
  "use cache";
  cacheTag("content");
  cacheLife("hours");
  try {
    return await rest<GalleryItem[]>("gallery?select=id,image_url,caption,category&visible=eq.true&order=sort.asc,id.desc");
  } catch {
    return [];
  }
}
