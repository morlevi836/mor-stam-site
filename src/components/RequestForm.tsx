"use client";

import { useState } from "react";

type Props = {
  kind: "order" | "inquiry" | "contact";
  summary?: string;
  amount?: number;
  withAddress?: boolean;
  submitLabel?: string;
};

const input =
  "w-full rounded-md border border-line bg-page px-4 py-3 text-[17px] outline-none focus:border-gold";

export default function RequestForm({ kind, summary, amount, withAddress, submitLabel }: Props) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setState("sending");
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          summary,
          amount,
          name: fd.get("name"),
          phone: fd.get("phone"),
          address: fd.get("address"),
          message: fd.get("message"),
          website: fd.get("website"), // honeypot
        }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "done")
    return (
      <div className="flex flex-col items-center gap-3 py-6 text-center" role="status">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gold text-3xl text-white">✓</span>
        <h3 className="font-serif text-2xl font-bold">תודה! הבקשה התקבלה</h3>
        <p className="text-muted">אחזור אליכם בהקדם בוואטסאפ או בטלפון כדי לסגור את הפרטים.</p>
      </div>
    );

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        שם מלא
        <input name="name" required autoComplete="name" className={input} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        טלפון (לוואטסאפ)
        <input name="phone" required type="tel" inputMode="tel" autoComplete="tel" dir="ltr" className={`${input} text-right`} />
      </label>
      {withAddress && (
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          כתובת למשלוח
          <input name="address" autoComplete="street-address" className={input} />
        </label>
      )}
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        {kind === "contact" ? "במה אפשר לעזור?" : "הערות"}
        <textarea name="message" rows={3} className={input} required={kind === "contact"} />
      </label>
      {/* honeypot against spam bots */}
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <button
        disabled={state === "sending"}
        className="rounded-md bg-ink py-3.5 font-bold text-parchment hover:bg-black disabled:opacity-60"
      >
        {state === "sending" ? "שולח…" : submitLabel ?? (kind === "order" ? "שליחת הבקשה" : "שליחה")}
      </button>
      {state === "error" && <p className="text-sm text-wax">משהו השתבש. אפשר לנסות שוב או לכתוב לי בוואטסאפ.</p>}
      {kind === "order" && (
        <p className="text-sm text-muted">אחרי השליחה אחזור אליכם לסגירת פרטים, ואשלח קישור לתשלום.</p>
      )}
    </form>
  );
}
