import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { priceRange } from "@/lib/catalog";
import { SITE } from "@/lib/site";
import { getArticles, getProducts, getCategory } from "@/lib/data";
import ArticleCard from "@/components/ArticleCard";
import ProductView from "@/components/ProductView";
import ProductCard from "@/components/ProductCard";
import { SectionHeading } from "@/components/ui";
import Link from "next/link";


export async function generateStaticParams() {
  const list = (await getProducts()).map((p) => ({ slug: p.slug }));
  // at least one entry is required at build time; items added later render on demand
  return list.length ? list : [{ slug: "mezuzah" }];
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getProducts()).find((x) => x.slug === slug);
  return { title: p?.title, description: p?.description };
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const [products, articles] = await Promise.all([getProducts(), getArticles()]);
  const p = products.find((x) => x.slug === slug);
  if (!p) notFound();
  const cat = (await getCategory(p.category)) ?? { slug: p.category, name: "חנות" };
  const others = products.filter((x) => x.slug !== p.slug);
  const related = [...others.filter((x) => x.category === p.category), ...others.filter((x) => x.category !== p.category && x.featured)].slice(0, 4);
  // articles that help choose this product: a tag sharing its first letters with the product / category name
  const hay = `${p.title} ${cat.name}`;
  const guides = articles.filter((a) => [a.tag, ...(a.tags ?? [])].some((t) => t.length > 2 && hay.includes(t.slice(0, 4)))).slice(0, 3);

  const range = priceRange(p);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.title,
    description: p.description,
    ...(p.imageUrl ? { image: p.imageUrl } : {}),
    brand: { "@type": "Brand", name: SITE.name },
    ...(range
      ? { offers: { "@type": "AggregateOffer", priceCurrency: "ILS", lowPrice: range[0], highPrice: range[1], availability: "https://schema.org/InStock" } }
      : {}),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label="פירורי לחם" className="container-site pt-6 text-sm text-muted">
        <Link href="/" className="hover:text-gold">דף הבית</Link> / <Link href={`/shop/${cat.slug}`} className="hover:text-gold">{cat.name}</Link> / {p.title}
      </nav>
      <ProductView p={p} />
      {guides.length > 0 && (
        <section className="paper border-y border-line bg-parchment py-20">
          <div className="container-site">
            <SectionHeading eyebrow="לפני שבוחרים" title="מאמרים שיעזרו לכם להחליט" />
            <div className="grid gap-10 md:grid-cols-3">
              {guides.map((a) => (
                <ArticleCard key={a.slug} a={a} />
              ))}
            </div>
          </div>
        </section>
      )}
      {related.length > 0 && (
      <section className="py-20">
        <div className="container-site">
          <SectionHeading eyebrow="אולי יעניין אתכם" title="מוצרים נוספים" />
          <div className="grid grid-cols-2 gap-4 md:gap-7 lg:grid-cols-4">
            {related.map((r) => (
              <ProductCard key={r.slug} p={r} />
            ))}
          </div>
        </div>
      </section>
      )}
    </>
  );
}
