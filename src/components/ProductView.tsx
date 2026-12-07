"use client";

import { useCallback, useMemo, useState } from "react";
import { defaultSelection, priceFor, stockFor, type Product } from "@/lib/catalog";
import Link from "next/link";
import { FavoriteButton, useMember } from "./member";
import Dialog from "./Dialog";
import { formatPrice, waLink } from "@/lib/site";
import { useBasket, useSettings } from "./providers";
import { ImagePlaceholder, ProductImage, StockBadge } from "./ui";
import { priceLabel } from "./ProductCard";
import RequestForm from "./RequestForm";

const DELIVERY = [
  { id: "shipping", label: "משלוח עד הבית" },
  { id: "pickup", label: "איסוף עצמי" },
];

function Chip({ on, children, onClick, extra }: { on: boolean; children: React.ReactNode; onClick: () => void; extra?: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`group relative flex flex-col items-start rounded-lg border-[1.5px] px-4 py-2.5 text-start text-[15px] font-semibold transition-all ${
        on ? "border-ink bg-ink text-parchment shadow-[0_6px_18px_-8px_rgba(30,26,22,.6)]" : "border-line bg-white hover:-translate-y-0.5 hover:border-gold"
      }`}
    >
      <span>{children}</span>
      {extra && <span dir="ltr" className={`text-xs font-normal ${on ? "text-gold-light" : "text-muted"}`}>{extra}</span>}
    </button>
  );
}

/** "+₪70" / "−₪150" relative to the cheapest choice in the group */
function deltaLabel(delta: number | undefined, base: number) {
  const d = (delta ?? 0) - base;
  if (!d) return undefined;
  return `${d > 0 ? "+" : "−"}₪${Math.abs(d).toLocaleString("he-IL")}`;
}

export default function ProductView({ p }: { p: Product }) {
  const [sel, setSel] = useState<Record<string, string>>(() => defaultSelection(p));
  const [delivery, setDelivery] = useState("shipping");
  const [qty, setQty] = useState(1);
  const [open, setOpen] = useState(false);
  const closeDialog = useCallback(() => setOpen(false), []);
  const [added, setAdded] = useState(false);
  const s = useSettings();
  const member = useMember();
  const memberDiscount = Number(s.memberDiscount) || 0;
  const basket = useBasket();
  const inquiry = p.basePrice === null;

  const unit = priceFor(p, sel);
  const summary = useMemo(() => {
    const parts = p.options.map((g) => g.values.find((v) => v.id === sel[g.id])?.label).filter(Boolean);
    if (!inquiry) parts.push(DELIVERY.find((d) => d.id === delivery)!.label, `כמות ${qty}`);
    return `${p.title} · ${parts.join(" · ")}`;
  }, [p, sel, delivery, qty, inquiry]);

  return (
    <div className="container-site grid gap-8 py-6 md:grid-cols-2 md:gap-10 md:py-8 lg:gap-12">
      {/* gallery */}
      <div className="flex flex-col gap-4 md:sticky md:top-28 md:self-start">
        <ProductImage p={p} className="aspect-[4/3] w-full rounded-xl md:aspect-square" />
        <div className="hidden grid-cols-4 gap-3 sm:grid">
          {["תקריב", "מגולגל", "פרטים", "תעודה"].map((c) => (
            <ImagePlaceholder key={c} caption={c} className="aspect-square rounded-lg text-xs" />
          ))}
        </div>
      </div>

      {/* info */}
      <div className="flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4">
          <h1 className="font-serif text-[32px] font-bold leading-tight md:text-4xl lg:text-5xl">{p.title}</h1>
          <FavoriteButton slug={p.slug} className="mt-1 shrink-0" />
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <span className="font-serif text-4xl font-bold" aria-live="polite">
            {inquiry ? "לבירורים" : `${formatPrice(unit! * qty)}${p.priceSuffix ? " " + p.priceSuffix : ""}`}
          </span>
          <StockBadge status={stockFor(p, sel)} />
        </div>
        {!inquiry && memberDiscount > 0 && (
          <p className="-mt-2 w-fit rounded-full bg-parchment px-4 py-1.5 text-sm">
            {member.session ? (
              <>✦ כלקוח/ה רשום/ה: <b>{formatPrice(Math.round((unit! * qty * (100 - memberDiscount)) / 100))}</b> ({memberDiscount}% הנחה)</>
            ) : (
              <>✦ <Link href="/account" className="font-bold text-gold">נרשמים חינם</Link> ומקבלים {memberDiscount}% הנחה</>
            )}
          </p>
        )}
        <p className="text-sm text-muted">
          {p.stockNote ? p.stockNote + " · " : ""}
          {inquiry ? "המחיר נקבע לפי הבחירה – נשמח לתת הצעת מחיר" : `המחיר מתעדכן לפי הבחירה · טווח: ${priceLabel(p)}`}
        </p>
        <hr className="border-line" />
        <p className="text-lg leading-8 text-muted">{p.description}</p>

        {p.checklist && (
          <div>
            <h2 className="mb-3 font-serif text-lg font-bold">{p.checklist.title}</h2>
            <ul className="flex flex-col gap-2.5">
              {p.checklist.items.map((i) => (
                <li key={i} className="flex items-center gap-2.5">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-scroll text-xs text-gold">✓</span>
                  {i}
                </li>
              ))}
            </ul>
          </div>
        )}

        {p.options.map((g, gi) => {
          if (g.values.length < 2) return null;
          const chosen = g.values.find((v) => v.id === sel[g.id]);
          const min = Math.min(...g.values.map((v) => v.delta ?? 0));
          return (
            <fieldset key={g.id} className="rounded-xl border border-line bg-white/60 p-4">
              <legend className="flex items-center gap-2 px-1 font-serif text-lg font-bold">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold font-sans text-xs text-white">{gi + 1}</span>
                {g.label}
              </legend>
              {g.help && <p className="mb-3 text-sm text-muted">{g.help}</p>}
              <div className="flex flex-wrap gap-2.5">
                {g.values.map((v) => (
                  <Chip
                    key={v.id}
                    on={sel[g.id] === v.id}
                    extra={inquiry ? undefined : deltaLabel(v.delta, min)}
                    onClick={() => setSel((s) => ({ ...s, [g.id]: v.id }))}
                  >
                    {v.label}
                  </Chip>
                ))}
              </div>
              {chosen?.hint && <p className="mt-3 rounded-md bg-parchment px-3 py-2 text-sm">💡 {chosen.hint}</p>}
            </fieldset>
          );
        })}

        {/* summary of the choices */}
        {p.options.some((g) => g.values.length > 1) && (
          <div className="rounded-xl border-[1.5px] border-gold bg-parchment p-5">
            <h2 className="mb-3 font-serif text-xl font-bold">הבחירה שלך</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-[15px]">
              {p.options
                .filter((g) => g.values.length > 1)
                .map((g) => (
                  <div key={g.id} className="contents">
                    <dt className="text-muted">{g.label}</dt>
                    <dd className="font-semibold">{g.values.find((v) => v.id === sel[g.id])?.label}</dd>
                  </div>
                ))}
            </dl>
            <p className="mt-3 border-t border-gold-light pt-3 font-serif text-2xl font-bold">
              {inquiry ? "המחיר ייקבע בשיחה" : `סה״כ ${formatPrice(unit! * qty)}`}
            </p>
            <p className="mt-1 text-sm text-muted">שולחים את הבחירה – ואני חוזר אליכם להמשך טיפול, שאלות וסגירת הפרטים.</p>
          </div>
        )}

        {inquiry ? (
          <div className="rounded-xl border border-gold-light bg-parchment p-6">
            <h2 className="mb-1 font-serif text-2xl font-bold">לבירורים והצעת מחיר</h2>
            <p className="mb-4 text-muted">השאירו פרטים ואחזור אליכם לשיחה.</p>
            <RequestForm kind="inquiry" summary={summary} />
          </div>
        ) : (
          <>
            <fieldset>
              <legend className="mb-2.5 font-serif text-lg font-bold">קבלת המוצר</legend>
              <div className="flex flex-wrap gap-2.5">
                {DELIVERY.map((d) => (
                  <Chip key={d.id} on={delivery === d.id} onClick={() => setDelivery(d.id)}>
                    {d.label}
                  </Chip>
                ))}
              </div>
            </fieldset>
            <div className="flex items-center gap-4">
              <span className="font-serif text-lg font-bold">כמות</span>
              <div className="flex items-center gap-1 rounded-md border border-line bg-white p-1">
                <button aria-label="הוספה" className="flex h-11 w-11 items-center justify-center rounded text-2xl text-gold hover:bg-parchment" onClick={() => setQty((q) => q + 1)}>+</button>
                <span className="min-w-8 text-center font-bold" aria-live="polite">{qty}</span>
                <button aria-label="הפחתה" disabled={qty <= 1} className="flex h-11 w-11 items-center justify-center rounded text-2xl text-muted hover:bg-parchment disabled:opacity-40" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => setOpen(true)} className="shine rounded-md bg-ink px-8 py-3.5 font-bold text-parchment hover:bg-black transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-12px_rgba(30,26,22,.55)] active:translate-y-0">
                שליחת בקשת הזמנה
              </button>
              <button
                onClick={() => {
                  const opts = p.options.filter((g) => g.values.length > 1).map((g) => g.values.find((v) => v.id === sel[g.id])?.label).filter(Boolean).join(" · ");
                  basket.add({ slug: p.slug, title: p.title, options: [opts, DELIVERY.find((d) => d.id === delivery)!.label].filter(Boolean).join(" · "), unit }, qty);
                  setAdded(false);
                  requestAnimationFrame(() => setAdded(true));
                }}
                className="rounded-md border-[1.5px] border-gold px-8 py-3.5 font-bold text-ink hover:bg-parchment transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-12px_rgba(30,26,22,.55)] active:translate-y-0"
              >
                הוספה לסל הבקשות
              </button>
              <a
                href={waLink(s, `שלום מור, יש לי שאלה על: ${summary}`)}
                target="_blank"
                rel="noopener noreferrer"
                className="press rounded-md border-[1.5px] border-ink px-8 py-3.5 font-bold hover:bg-ink hover:text-parchment transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-12px_rgba(30,26,22,.55)] active:translate-y-0"
              >
                שאלה בוואטסאפ
              </a>
            </div>
            {added && (
              <p role="status" className="animate-fade-up rounded-lg bg-[#E3F2E8] p-3 text-sm text-[#1F7A45]">
                נוסף לסל הבקשות ✓ אפשר להמשיך לבחור מוצרים, או <Link href="/cart" className="font-bold underline">לעבור לסל ({basket.count})</Link>
              </p>
            )}
            <p className="rounded-lg border border-gold-light bg-parchment p-4 text-sm">
              אין תשלום באתר. אחרי שתשלחו בקשה אחזור אליכם, נסגור את הפרטים, ואשלח קישור אישי לתשלום באשראי או בביט (או
              תשלום במזומן).
            </p>
          </>
        )}

        <div className="mt-4 grid gap-6 rounded-xl bg-parchment p-6 md:grid-cols-2">
          <div>
            <h2 className="mb-2 font-serif text-xl font-bold">מה כלול</h2>
            <ul className="list-inside list-disc text-muted">
              {p.includes.map((i) => <li key={i}>{i}</li>)}
            </ul>
          </div>
          {p.faq.length > 0 && (
            <div>
              <h2 className="mb-2 font-serif text-xl font-bold">שאלות נפוצות</h2>
              {p.faq.map(([q, a]) => (
                <details key={q} className="mb-2">
                  <summary className="cursor-pointer font-semibold">{q}</summary>
                  <p className="mt-1 text-muted">{a}</p>
                </details>
              ))}
            </div>
          )}
        </div>
      </div>

      {open && (
        <Dialog label="בקשת הזמנה" onClose={closeDialog} className="max-w-lg">
            <div className="mb-1 flex items-center justify-between">
              <h2 className="font-serif text-3xl font-bold">בקשת הזמנה</h2>
              <button aria-label="סגירת החלון" className="flex h-10 w-10 items-center justify-center rounded-full text-2xl hover:bg-parchment" onClick={closeDialog}>✕</button>
            </div>
            <p className="mb-5 font-semibold text-gold">{summary}</p>
            <RequestForm kind="order" summary={summary} amount={unit! * qty} withAddress={delivery === "shipping"} />
        </Dialog>
      )}
    </div>
  );
}
