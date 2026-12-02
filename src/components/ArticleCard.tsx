import Link from "next/link";
import type { Article } from "@/lib/articles";
import { ImagePlaceholder } from "./ui";

export default function ArticleCard({ a }: { a: Article }) {
  return (
    <Link href={`/articles/${a.slug}`} className="group flex flex-col gap-3">
      <ImagePlaceholder caption="תמונה למאמר" className="aspect-[16/10] rounded-lg" />
      <span className="text-sm font-semibold text-gold">{a.tag}</span>
      <h3 className="font-serif text-2xl font-bold group-hover:text-gold">{a.title}</h3>
      <p className="text-muted">{a.excerpt}</p>
      <span className="font-bold">לקריאת המאמר ←</span>
    </Link>
  );
}

