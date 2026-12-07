"use client";

import { useMemo, useState } from "react";
import type { OptionGroup, Product } from "@/lib/catalog";
import { priceRange } from "@/lib/catalog";
import ProductCard from "./ProductCard";

type Sort = "recommended" | "low" | "high";

export default function ShopView({ products, groups }: { products: Product[]; groups: OptionGroup[] }) {
  const [active, setActive] = useState<Record<string, string[]>>({});
  const [sort, setSort] = useState<Sort>("recommended");
  const [showFilters, setShowFilters] = useState(false);
  const [q, setQ] = useState("");

  const toggle = (g: string, v: string) =>
    setActive((a) => {
      const cur = a[g] ?? [];
      return { ...a, [g]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] };
    });

  const activeCount = Object.values(active).reduce((n, v) => n + v.length, 0);

  const list = useMemo(() => {
    const term = q.trim();
    const filtered = products.filter((p) =>
      (!term || `${p.title} ${p.short} ${p.description}`.includes(term)) &&
      Object.entries(active).every(([gid, vals]) => {
        if (!vals.length) return true;
        const g = p.options.find((o) => o.id === gid);
        return !!g && g.values.some((v) => vals.includes(v.id));
      }),
    );
    if (sort === "recommended") return filtered;
    const key = (p: Product) => priceRange(p)?.[0] ?? Number.MAX_SAFE_INTEGER;
    return [...filtered].sort((a, b) => (sort === "low" ? key(a) - key(b) : key(b) - key(a)));
  }, [products, active, sort, q]);

  const filterPanel = (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-2xl font-bold">סינון</h2>
        {activeCount > 0 && (
          <button className="text-sm font-semibold text-gold" onClick={() => setActive({})}>
            ניקוי הכל
          </button>
        )}
      </div>
      {groups.map((g) => (
        <fieldset key={g.id}>
          <legend className="mb-3 font-serif text-lg font-bold">{g.label}</legend>
          <div className="flex flex-wrap gap-2">
            {g.values.map((v) => {
              const on = (active[g.id] ?? []).includes(v.id);
              return (
                <button
                  key={v.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(g.id, v.id)}
                  className={`rounded-lg border px-4 py-2 text-[15px] font-semibold transition-colors ${
                    on ? "border-ink bg-ink text-parchment" : "border-line bg-white hover:border-ink"
                  }`}
                >
                  {v.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );

  return (
    <div className="container-site grid gap-10 py-10 lg:grid-cols-[300px_1fr]">
      <aside className="hidden h-fit rounded-xl border border-line bg-white p-6 lg:block">{filterPanel}</aside>
      <div>
        <label className="mb-4 block">
          <span className="sr-only">חיפוש בקטגוריה</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="חיפוש…" className="w-full rounded-lg border border-line bg-white px-4 py-3 outline-none focus:border-gold md:max-w-sm" />
        </label>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-muted">מיון:</span>
            {(
              [
                ["recommended", "מומלצים"],
                ["low", "מחיר: מהנמוך"],
                ["high", "מחיר: מהגבוה"],
              ] as const
            ).map(([k, l]) => (
              <button
                key={k}
                onClick={() => setSort(k)}
                aria-pressed={sort === k}
                className={`rounded-lg border px-3 py-2 text-sm font-semibold ${sort === k ? "border-ink bg-ink text-parchment" : "border-line bg-white"}`}
              >
                {l}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-muted">{list.length} מוצרים</span>
            <button
              className="rounded-lg border border-ink bg-white px-4 py-2 font-semibold lg:hidden"
              onClick={() => setShowFilters(true)}
            >
              סינון{activeCount ? ` (${activeCount})` : ""}
            </button>
          </div>
        </div>
        {list.length ? (
          <div key={list.map((p) => p.slug).join()} className="stagger grid grid-cols-2 gap-4 md:gap-7 xl:grid-cols-3">
            {list.map((p) => (
              <ProductCard key={p.slug} p={p} />
            ))}
          </div>
        ) : (
          <p className="rounded-xl bg-parchment p-8 text-center text-lg">
            {products.length === 0 ? "המוצרים בקטגוריה הזו יעלו בקרוב. בינתיים אפשר לשאול אותי בוואטסאפ או בעמוד צור קשר." : <>לא נמצאו מוצרים עם הסינון הזה. <button className="font-bold text-gold" onClick={() => setActive({})}>ניקוי הסינון</button></>}
          </p>
        )}
      </div>

      {showFilters && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/55 lg:hidden" onClick={() => setShowFilters(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="סינון"
            className="max-h-[85vh] w-full overflow-y-auto rounded-t-2xl bg-page p-6"
            onClick={(e) => e.stopPropagation()}
          >
            {filterPanel}
            <button className="mt-6 w-full rounded-md bg-ink py-3.5 font-bold text-parchment" onClick={() => setShowFilters(false)}>
              הצגת {list.length} מוצרים
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
