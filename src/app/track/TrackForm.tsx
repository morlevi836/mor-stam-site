"use client";

import { useState } from "react";

const STEPS = [
  ["new", "הבקשה התקבלה"],
  ["talking", "בשיחה"],
  ["awaiting_payment", "ממתין לתשלום"],
  ["paid", "שולם"],
  ["in_work", "בעבודה"],
  ["delivered", "נמסר"],
] as const;

type Result = { found: boolean; id?: number; status?: string; created_at?: string; summary?: string | null };

const input = "w-full rounded-md border border-line bg-page px-4 py-3 text-[17px] outline-none focus:border-gold";

export default function TrackForm() {
  const [res, setRes] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    const r = await fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: fd.get("id"), phone: fd.get("phone") }) })
      .then((x) => x.json())
      .catch(() => ({ found: false }));
    setRes(r);
    setBusy(false);
  }

  const idx = res?.status ? STEPS.findIndex(([k]) => k === res.status) : -1;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-8 px-6 py-14">
      <form onSubmit={submit} className="flex flex-col gap-4 rounded-xl border border-line bg-white p-7">
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          מספר הפנייה
          <input name="id" required inputMode="numeric" placeholder="למשל 1042" className={input} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          הטלפון שמסרתם
          <input name="phone" required type="tel" dir="ltr" className={`${input} text-right`} />
        </label>
        <button disabled={busy} className="rounded-md bg-ink py-3.5 font-bold text-parchment disabled:opacity-60">{busy ? <span className="inline-flex items-center gap-2"><span className="spinner" />בודק…</span> : "בדיקת סטטוס"}</button>
      </form>

      {res && !res.found && <p role="status" className="rounded-xl bg-parchment p-6 text-center">לא מצאתי פנייה עם המספר והטלפון האלה. כדאי לבדוק שוב, או לכתוב לי בוואטסאפ.</p>}

      {res?.found && (
        <section role="status" className="rounded-xl border border-line bg-white p-7">
          <h2 className="font-serif text-2xl font-bold">פנייה #{res.id}</h2>
          {res.summary && <p className="mt-1 text-muted">{res.summary}</p>}
          {res.status === "cancelled" ? (
            <p className="mt-6 font-semibold text-wax">הפנייה בוטלה.</p>
          ) : (
            <ol className="mt-6 flex flex-col gap-4">
              {STEPS.map(([k, label], i) => (
                <li key={k} className="flex items-center gap-4">
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 font-bold ${i <= idx ? "border-gold bg-gold text-white" : "border-line text-muted"}`}>
                    {i < idx ? "✓" : i + 1}
                  </span>
                  <span className={i === idx ? "font-bold" : i < idx ? "" : "text-muted"}>{label}{i === idx ? " – כאן אנחנו עכשיו" : ""}</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      )}
    </div>
  );
}
