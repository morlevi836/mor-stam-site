"use client";

import Link from "next/link";
import { useState } from "react";
import { useMember } from "./member";
import { useSettings } from "./providers";

type Props = {
  kind: "order" | "inquiry" | "contact";
  summary?: string;
  amount?: number;
  withAddress?: boolean;
  submitLabel?: string;
  items?: { title: string; options: string; qty: number; unit: number | null }[];
  onDone?: () => void;
};

const input =
  "w-full rounded-md border border-line bg-page px-4 py-3 text-[17px] outline-none focus:border-gold";

export default function RequestForm({ kind, summary, amount, withAddress, submitLabel, items, onDone }: Props) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [reqId, setReqId] = useState<number | null>(null);
  const m = useMember();
  const s = useSettings();
  const member = !!m.session;
  const discount = Number(s.memberDiscount) || 0;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setState("sending");
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(m.token ? { "x-user-token": m.token } : {}) },
        body: JSON.stringify({
          kind,
          summary,
          amount,
          name: fd.get("name"),
          phone: fd.get("phone"),
          address: fd.get("address"),
          message: [
            member && discount && kind !== "contact" ? `★ לקוח/ה רשום/ה – זכאי/ת ל־${discount}% הנחה` : "",
            fd.get("consult") ? "★ מבקש/ת ייעוץ לפני שסוגרים" : "",
            fd.get("via") ? `דרך קשר מועדפת: ${fd.get("via")}` : "",
            fd.get("when") ? `זמן נוח: ${fd.get("when")}` : "",
            String(fd.get("message") ?? ""),
          ]
            .filter(Boolean)
            .join("\n"),
          website: fd.get("website"), // honeypot
          items,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setReqId(data.id ?? null);
        setState("done");
        onDone?.();
      } else setState("error");
    } catch {
      setState("error");
    }
  }

  if (state === "done")
    return (
      <div className="flex flex-col items-center gap-3 py-6 text-center" role="status">
        <span className="animate-pop-in flex h-20 w-20 items-center justify-center rounded-full bg-gold text-white shadow-[0_0_0_10px_rgba(168,132,60,.15)]">
          <svg viewBox="0 0 24 24" className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} strokeDasharray="1" style={{ animation: "draw-line .6s .35s ease-out both" }} />
          </svg>
        </span>
        <h3 className="animate-fade-up font-serif text-2xl font-bold [animation-delay:.3s]">תודה! הבקשה התקבלה</h3>
        <p className="text-muted">אחזור אליכם בהקדם בוואטסאפ או בטלפון כדי לסגור את הפרטים.</p>
        {reqId && (
          <p className="rounded-lg bg-parchment px-4 py-3">
            מספר הפנייה שלכם: <b>#{reqId}</b> · אפשר לעקוב אחרי הסטטוס ב<Link href="/track" className="font-bold text-gold">עמוד המעקב</Link>
          </p>
        )}
      </div>
    );

  return (
    <form key={m.profile?.id ?? "guest"} onSubmit={onSubmit} className="flex flex-col gap-4">
      {member ? (
        <p className="rounded-md bg-[#E3F2E8] px-3 py-2 text-sm text-[#1F7A45]">
          ✓ מחובר/ת – הפרטים מולאו מהחשבון, והפנייה תישמר ב<Link href="/account" className="font-bold underline">אזור האישי</Link>
          {discount && kind !== "contact" ? ` · ${discount}% הנחה ללקוחות רשומים` : ""}
        </p>
      ) : (
        m.session === null &&
        kind !== "contact" && (
          <p className="rounded-md bg-parchment px-3 py-2 text-sm">
            יש לכם חשבון? <Link href="/account" className="font-bold text-gold">התחברו</Link> – והפנייה תישמר אצלכם{discount ? `, עם ${discount}% הנחה` : ""}.
          </p>
        )
      )}
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        שם מלא
        <input name="name" required autoComplete="name" defaultValue={m.profile?.full_name ?? ""} className={input} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        טלפון (לוואטסאפ)
        <input name="phone" required type="tel" inputMode="tel" autoComplete="tel" dir="ltr" defaultValue={m.profile?.phone ?? ""} className={`${input} text-right`} />
      </label>
      {withAddress && (
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          כתובת למשלוח
          <input name="address" autoComplete="street-address" defaultValue={[m.profile?.address, m.profile?.city].filter(Boolean).join(", ")} className={input} />
        </label>
      )}
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        {kind === "contact" ? "במה אפשר לעזור?" : "הערות"}
        <textarea name="message" rows={3} className={input} required={kind === "contact"} />
      </label>
      {kind !== "contact" && (
        <label className="flex items-center gap-2.5 rounded-md bg-parchment px-3 py-2.5 text-sm font-semibold">
          <input type="checkbox" name="consult" className="h-5 w-5 shrink-0 accent-[var(--color-gold)]" />
          לא בטוחים במשהו? אשמח שתתקשר לייעץ לפני שסוגרים
        </label>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          איך נוח שאחזור אליכם?
          <select name="via" className={input} defaultValue="וואטסאפ">
            <option>וואטסאפ</option>
            <option>שיחת טלפון</option>
            <option>לא משנה</option>
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          מתי נוח?
          <select name="when" className={input} defaultValue="">
            <option value="">בכל שעה</option>
            <option>בבוקר</option>
            <option>בצהריים</option>
            <option>בערב</option>
          </select>
        </label>
      </div>
      {/* honeypot against spam bots */}
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <button
        disabled={state === "sending"}
        className="shine rounded-md bg-ink py-3.5 font-bold text-parchment transition-all duration-200 hover:-translate-y-0.5 hover:bg-black hover:shadow-[0_12px_24px_-12px_rgba(30,26,22,.55)] active:translate-y-0 disabled:translate-y-0 disabled:opacity-60"
      >
        {state === "sending" ? <span className="inline-flex items-center gap-2"><span className="spinner" />שולח…</span> : submitLabel ?? (kind === "order" ? "שליחת הבקשה" : "שליחה")}
      </button>
      {state === "error" && <p className="text-sm text-wax">משהו השתבש. אפשר לנסות שוב או לכתוב לי בוואטסאפ.</p>}
      {kind === "order" && (
        <p className="text-sm text-muted">אחרי השליחה אחזור אליכם לסגירת פרטים, ואשלח קישור לתשלום.</p>
      )}
    </form>
  );
}
