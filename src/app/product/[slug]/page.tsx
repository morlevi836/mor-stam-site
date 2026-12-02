import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCategory, getProduct, PRODUCTS } from "@/lib/catalog";
import ProductView from "@/components/ProductView";
import ProductCard from "@/components/ProductCard";
import { SectionHeading } from "@/components/ui";
import Link from "next/link";


export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  return { title: p?.title, description: p?.description };
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();
  const cat = getCategory(p.category)!;
  const related = PRODUCTS.filter((x) => x.slug !== p.slug && x.featured).slice(0, 4);

  return (
    <>
      <nav aria-label="פירורי לחם" className="container-site pt-6 text-sm text-muted">
        <Link href="/" className="hover:text-gold">דף הבית</Link> / <Link href={`/shop/${cat.slug}`} className="hover:text-gold">{cat.name}</Link> / {p.title}
      </nav>
      <ProductView p={p} />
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
    </>
  );
}
