import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CATEGORIES, filterGroups, getCategory, productsIn } from "@/lib/catalog";
import ShopView from "@/components/ShopView";
import { PageTitle } from "@/components/ui";


export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[category]">): Promise<Metadata> {
  const { category } = await params;
  const c = getCategory(category);
  return { title: c ? `${c.name} – חנות` : "חנות", description: c?.intro };
}

export default async function ShopPage({ params }: PageProps<"/shop/[category]">) {
  const { category } = await params;
  const cat = getCategory(category);
  if (!cat) notFound();

  return (
    <>
      <PageTitle crumbs={[{ href: "/", label: "דף הבית" }, { label: "חנות" }, { label: cat.name }]} title={cat.name} intro={cat.intro} />
      <div className="bg-parchment">
        <nav aria-label="קטגוריות" className="container-site flex gap-1 overflow-x-auto">
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              href={`/shop/${c.slug}`}
              aria-current={c.slug === cat.slug ? "page" : undefined}
              className={`whitespace-nowrap rounded-t-lg px-5 py-3 font-semibold ${
                c.slug === cat.slug ? "bg-page text-ink" : "text-muted hover:text-ink"
              }`}
            >
              {c.name}
            </Link>
          ))}
        </nav>
      </div>
      <ShopView products={productsIn(cat.slug)} groups={filterGroups(cat)} />
    </>
  );
}
