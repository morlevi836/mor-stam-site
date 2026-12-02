"use client";

import { useMemo, useState } from "react";
import { defaultSelection, priceFor, type Product } from "@/lib/catalog";
import { formatPrice, whatsappLink } from "@/lib/site";
import { ImagePlaceholder, StockBadge } from "./ui";
import { priceLabel } from "./ProductCard";
import RequestForm from "./RequestForm";

const DELIVERY = [
  { id: "shipping", label: "משלוח עד הבית" },
  { id: "pickup", label: "איסוף עצמי" },
];

function Chip({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-lg border-[1.5px] px-4 py-2.5 text-[15px] font-semibold transition-colors ${
        on ? "border-ink bg-ink text-parchment" : "border-line bg-white hover:border-ink"
      }`}
    >
      {children}
    </button>
  );
}

export default function ProductView({ p }: { p: Product }) {
  const [sel, setSel] = useState<Record<string, string>>(() => defaultSelection(p));
  const [delivery, setDelivery] = useState("shipping");
  const [qty, setQty] = useState(1);
  const [open, setOpen] = useState(false);
  const inquiry = p.basePrice === null;

  const unit = priceFor(p, sel);
  const summary = useMemo(() => {
    const parts = p.options.map((g) => g.values.find((v) => v.id === sel[g.id])?.label).filter(Boolean);
    if (!inquiry) parts.push(DELIVERY.find((d) => d.id === delivery)!.label, `כמות ${qty}`);
    return `${p.title} · ${parts.join(" · ")}`;
  }, [p, sel, delivery, qty, inquiry]);

  return (
    <div className="container-site grid gap-12 py-8 lg:grid-cols-2">
      {/* gallery */}
      <div className="flex flex-col gap-4">
        <ImagePlaceholder caption={p.imageCaption} className="aspect-square w-full rounded-xl" />
        <div className="grid grid-cols-4 gap-3">
          {["תקריב", "מגולגל", "פרטים", "תעודה"].map((c) => (
            <ImagePlaceholder key={c} caption={c} className="aspect-square rounded-lg text-xs" />
          ))}
        </div>
      </div>

      {/* info */}
      <div className="flex flex-col gap-5">
        <h1 className="font-serif text-4xl font-bold md:text-5xl">{p.title}</h1>
        <div className="flex flex-wrap items-center gap-4">
          <span className="font-serif text-4xl font-bold" aria-live="polite">
            {inquiry ? "לבירורים" : `${formatPrice(unit! * qty)}${p.priceSuffix ? " " + p.priceSuffix : ""}`}
          </span>
          <StockBadge status={p.stock} />
        </div>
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

        {p.options.map((g) =>
          g.values.length > 1 ? (
            <fieldset key={g.id}>
              <legend className="mb-2.5 font-serif text-lg font-bold">{g.label}</legend>
              <div className="flex flex-wrap gap-2.5">
                {g.values.map((v) => (
                  <Chip key={v.id} on={sel[g.id] === v.id} onClick={() => setSel((s) => ({ ...s, [g.id]: v.id }))}>
                    {v.label}
                  </Chip>
                ))}
              </div>
            </fieldset>
          ) : null,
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
              <div className="flex items-center gap-5 rounded-md border border-line bg-white px-4 py-1.5">
                <button aria-label="הוספה" className="text-2xl text-gold" onClick={() => setQty((q) => q + 1)}>+</button>
                <span className="min-w-6 text-center font-bold" aria-live="polite">{qty}</span>
                <button aria-label="הפחתה" className="text-2xl text-muted" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => setOpen(true)} className="rounded-md bg-ink px-8 py-3.5 font-bold text-parchment hover:bg-black">
                שליחת בקשת הזמנה
              </button>
              <a
                href={whatsappLink(`שלום מור, יש לי שאלה על: ${summary}`)}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md border-[1.5px] border-ink px-8 py-3.5 font-bold"
              >
                שאלה בוואטסאפ
              </a>
            </div>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="בקשת הזמנה"
            className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-1 flex items-center justify-between">
              <h2 className="font-serif text-3xl font-bold">בקשת הזמנה</h2>
              <button aria-label="סגירה" className="text-2xl" onClick={() => setOpen(false)}>✕</button>
            </div>
            <p className="mb-5 font-semibold text-gold">{summary}</p>
            <RequestForm kind="order" summary={summary} amount={unit! * qty} withAddress={delivery === "shipping"} />
          </div>
        </div>
      )}
    </div>
  );
}
