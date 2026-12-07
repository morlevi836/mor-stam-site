import Link from "next/link";
import { priceRange, type Product } from "@/lib/catalog";
import { formatPrice } from "@/lib/site";
import { ProductImage, StockBadge } from "./ui";
import { FavoriteButton } from "./member";

export function priceLabel(p: Product) {
  const r = priceRange(p);
  if (!r) return "לבירורים";
  const [a, b] = r;
  const base = a === b ? formatPrice(a) : `${formatPrice(a)} – ${formatPrice(b)}`;
  return p.priceSuffix ? `${base} ${p.priceSuffix}` : base;
}

export default function ProductCard({ p }: { p: Product }) {
  return (
    <div className="group/card relative h-full">
    <Link
      href={`/product/${p.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white transition-all duration-300 hover:-translate-y-1 hover:border-gold-light hover:shadow-[0_24px_50px_-28px_rgba(30,26,22,.55)]"
    >
      <div className="relative overflow-hidden">
        <ProductImage p={p} className="aspect-[8/7] w-full transition-transform duration-700 group-hover:scale-105" />
        {p.featured && <span className="absolute right-3 top-3 rounded-full bg-ink/85 px-3 py-1 text-xs font-bold text-gold-light">✦ מומלץ</span>}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3.5 md:p-5">
        <div><StockBadge status={p.stock} /></div>
        <h3 className="font-serif text-lg font-bold md:text-xl">{p.title}</h3>
        <p className="text-sm text-muted">{p.short}</p>
        <p className="mt-auto font-serif text-lg font-bold md:text-2xl">{priceLabel(p)}</p>
        <span className="mt-2 rounded-md border-[1.2px] border-ink py-2.5 text-center text-sm font-bold md:text-base transition-colors group-hover:bg-ink group-hover:text-parchment">
          {p.basePrice === null ? "לבירורים" : "לבחירת אפשרויות"}
        </span>
      </div>
    </Link>
    <FavoriteButton slug={p.slug} className="absolute left-3 top-3 z-10" />
    </div>
  );
}
