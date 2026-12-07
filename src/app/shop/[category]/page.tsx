import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { filterGroups } from "@/lib/catalog";
import { getCategories, getProducts } from "@/lib/data";
import ShopView from "@/components/ShopView";
import { PageTitle } from "@/components/ui";

export async function generateStaticParams() {
  const cats = await getCategories();
  // at least one entry is required at build time; categories added later render on demand
  return cats.length ? cats.map((c) => ({ category: c.slug })) : [{ category: "mezuzot" }];
}

export async function generateMetadata({ params }: PageProps<"/shop/[category]">): Promise<Metadata> {
  const { category } = await params;
  const c = (await getCategories()).find((x) => x.slug === decodeURIComponent(category));
  return { title: c ? `${c.name} – חנות` : "חנות", description: c?.intro };
}

export default async function ShopPage({ params }: PageProps<"/shop/[category]">) {
  const { category } = await params;
  const [cats, products] = await Promise.all([getCategories(), getProducts()]);
  const cat = cats.find((c) => c.slug === decodeURIComponent(category));
  if (!cat) notFound();

  return (
    <>
      <PageTitle crumbs={[{ href: "/", label: "דף הבית" }, { label: "חנות" }, { label: cat.name }]} title={cat.name} intro={cat.intro} />
      <div className="bg-parchment">
        <nav aria-label="קטגוריות" className="container-site flex gap-1 overflow-x-auto">
          {cats.map((c) => (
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
      <ShopView products={products.filter((p) => p.category === cat.slug)} groups={filterGroups(cat, products)} />
    </>
  );
}
