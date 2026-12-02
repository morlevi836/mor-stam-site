import Link from "next/link";
import { priceRange, type Product } from "@/lib/catalog";
import { formatPrice } from "@/lib/site";
import { ImagePlaceholder, StockBadge } from "./ui";

export function priceLabel(p: Product) {
  const r = priceRange(p);
  if (!r) return "לבירורים";
  const [a, b] = r;
  const base = a === b ? formatPrice(a) : `${formatPrice(a)} – ${formatPrice(b)}`;
  return p.priceSuffix ? `${base} ${p.priceSuffix}` : base;
}

export default function ProductCard({ p }: { p: Product }) {
  return (
    <Link
      href={`/product/${p.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white transition-shadow hover:shadow-lg"
    >
      <ImagePlaceholder caption={p.imageCaption} className="aspect-[8/7] w-full" />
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
  );
}
