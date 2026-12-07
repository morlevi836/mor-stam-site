import Link from "next/link";
import type { Article } from "@/lib/articles";
import { Picture } from "./ui";

export default function ArticleCard({ a, big = false }: { a: Article; big?: boolean }) {
  return (
    <Link
      href={`/articles/${a.slug}`}
      className={`group flex flex-col gap-3 ${big ? "md:grid md:grid-cols-2 md:items-center md:gap-10" : ""}`}
    >
      <div className="relative overflow-hidden rounded-xl">
        <Picture
          src={a.imageUrl}
          caption={a.title}
          className={`w-full transition-transform duration-700 group-hover:scale-105 ${big ? "aspect-[16/11]" : "aspect-[16/10]"}`}
        />
        <span className="absolute right-3 top-3 rounded-full bg-page/90 px-3 py-1 text-xs font-bold text-gold backdrop-blur">{a.tag}</span>
      </div>
      <div className="flex flex-col gap-2">
        {big && <span className="text-sm font-semibold tracking-wide text-gold">✦ מאמר מומלץ</span>}
        <h3 className={`font-serif font-bold leading-tight transition-colors group-hover:text-gold ${big ? "text-4xl" : "text-2xl"}`}>{a.title}</h3>
        <p className={`text-muted ${big ? "text-lg leading-8" : ""}`}>{a.excerpt}</p>
        {a.tags && a.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {a.tags.slice(0, 3).map((t) => (
              <span key={t} className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted">#{t}</span>
            ))}
          </div>
        )}
        <span className="mt-1 flex items-center gap-2 text-sm font-bold">
          לקריאה <span className="transition-transform group-hover:-translate-x-1">←</span>
          <span className="font-normal text-muted">· {a.readMinutes} דק׳</span>
        </span>
      </div>
    </Link>
  );
}
