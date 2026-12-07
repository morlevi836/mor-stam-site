"use client";

import { useEffect, useMemo, useState } from "react";
import type { Article } from "@/lib/articles";
import ArticleCard from "./ArticleCard";

/** Article list with search, topic and tag filters (?tag=… in the address works too) */
export default function ArticlesBrowser({ articles }: { articles: Article[] }) {
  const [q, setQ] = useState("");
  const [tag, setTag] = useState("");

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tag");
    if (t) setTag(t);
  }, []);

  function choose(t: string) {
    setTag(t);
    const url = new URL(window.location.href);
    if (t) url.searchParams.set("tag", t);
    else url.searchParams.delete("tag");
    window.history.replaceState(null, "", url);
  }

  const tags = useMemo(() => {
    const count = new Map<string, number>();
    for (const a of articles) for (const t of new Set([a.tag, ...(a.tags ?? [])].filter(Boolean))) count.set(t, (count.get(t) ?? 0) + 1);
    return [...count.entries()].sort((x, y) => y[1] - x[1]);
  }, [articles]);

  const list = articles.filter(
    (a) =>
      (!tag || a.tag === tag || a.tags?.includes(tag)) &&
      (!q || [a.title, a.excerpt, a.tag, ...(a.tags ?? []), ...a.body].join(" ").includes(q.trim())),
  );
  const featured = !tag && !q ? list.find((a) => a.featured) : undefined;
  const rest = featured ? list.filter((a) => a !== featured) : list;

  if (!articles.length) return <p className="py-16 text-center text-muted">המאמרים יעלו בקרוב.</p>;

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white/70 p-5 shadow-[0_10px_30px_-20px_rgba(30,26,22,.4)]">
        <div className="relative">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="חיפוש במאמרים – למשל: מזוזה, בר מצווה, כתב…"
            className="w-full rounded-full border border-line bg-page px-6 py-3.5 text-lg outline-none focus:border-gold"
          />
          <span className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-gold">⌕</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => choose("")} className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${!tag ? "border-ink bg-ink text-parchment" : "border-line bg-white hover:border-gold"}`}>
            הכל · {articles.length}
          </button>
          {tags.map(([t, n]) => (
            <button key={t} onClick={() => choose(t === tag ? "" : t)} className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${tag === t ? "border-ink bg-ink text-parchment" : "border-line bg-white hover:border-gold"}`}>
              #{t} <span className="opacity-60">{n}</span>
            </button>
          ))}
        </div>
      </div>

      {featured && <ArticleCard a={featured} big />}

      {rest.length ? (
        <div className="grid gap-x-10 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((a) => (
            <ArticleCard key={a.slug} a={a} />
          ))}
        </div>
      ) : (
        <p className="rounded-xl bg-parchment p-8 text-center text-lg">
          לא נמצאו מאמרים. <button className="font-bold text-gold" onClick={() => { setQ(""); choose(""); }}>הצגת כל המאמרים</button>
        </p>
      )}
    </div>
  );
}
