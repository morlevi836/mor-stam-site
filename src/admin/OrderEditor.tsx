"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase-browser";
import type { OptionGroup } from "@/lib/catalog";
import { Btn, Card, Field, STATUS, Spin, go, inputCls, money } from "./ui";

/** Order / customer entered (or edited) by Mor himself – phone, WhatsApp, a meeting… */

export type Item = { title: string; options: string | null; qty: number; unit: number | null };

export type OrderRow = {
  id?: number;
  kind: string;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  source: string | null;
  delivery: string | null;
  status: string;
  due_date: string | null;
  discount: number;
  paid_amount: number;
  amount: number | null;
  summary: string | null;
  message: string | null;
  notes: string | null;
  items: Item[] | null;
  user_id?: string | null;
};

export const SOURCES: Record<string, string> = {
  site: "מהאתר",
  phone: "טלפון",
  whatsapp: "וואטסאפ",
  meeting: "פגישה / בבית הכנסת",
  referral: "המלצה",
  other: "אחר",
};

type ProductRow = { id: number; slug: string; title: string; base_price: number | null; options: OptionGroup[]; price_suffix: string | null };
type Known = { name: string; phone: string; address: string | null; email: string | null; user_id: string | null };

/** an item line while editing */
type Line = { key: number; productId: string; sel: Record<string, string>; title: string; qty: number; unit: string };

let seq = 1;
const newLine = (): Line => ({ key: seq++, productId: "", sel: {}, title: "", qty: 1, unit: "" });
const digits = (s: string) => s.replace(/\D/g, "");

export default function OrderEditor({ initial, presetPhone, onSaved, onCancel }: { initial?: OrderRow; presetPhone?: string; onSaved?: (id: number) => void; onCancel?: () => void }) {
  const [o, setO] = useState<OrderRow>(
    initial ?? {
      kind: "order",
      name: "",
      phone: presetPhone ?? "",
      email: null,
      address: null,
      source: "phone",
      delivery: "pickup",
      status: "talking",
      due_date: null,
      discount: 0,
      paid_amount: 0,
      amount: null,
      summary: null,
      message: null,
      notes: null,
      items: [],
      user_id: null,
    },
  );
  const [lines, setLines] = useState<Line[]>(() =>
    initial?.items?.length
      ? initial.items.map((i) => ({ key: seq++, productId: "", sel: {}, title: [i.title, i.options].filter(Boolean).join(" – "), qty: i.qty, unit: i.unit === null ? "" : String(i.unit) }))
      : [newLine()],
  );
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [known, setKnown] = useState<Known[]>([]);
  const [manualTotal, setManualTotal] = useState(initial?.amount != null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const sb = supabase();
    sb.from("products").select("id,slug,title,base_price,options,price_suffix").order("sort").then(({ data }) => setProducts((data as ProductRow[]) ?? []));
    // customers we already know: earlier requests + registered customers
    Promise.all([
      sb.from("requests").select("name,phone,address,email,user_id").order("created_at", { ascending: false }).limit(1000),
      sb.from("profiles").select("id,full_name,phone,address,city,email"),
    ]).then(([r, p]) => {
      const m = new Map<string, Known>();
      for (const x of (p.data ?? []) as { id: string; full_name: string | null; phone: string | null; address: string | null; city: string | null; email: string | null }[])
        if (x.phone) m.set(digits(x.phone).slice(-9), { name: x.full_name ?? "", phone: x.phone, address: [x.address, x.city].filter(Boolean).join(", ") || null, email: x.email, user_id: x.id });
      for (const x of (r.data ?? []) as Known[]) {
        const k = digits(x.phone).slice(-9);
        if (k && !m.has(k)) m.set(k, { ...x, user_id: x.user_id ?? null });
      }
      setKnown([...m.values()]);
    });
  }, []);

  const set = <K extends keyof OrderRow>(k: K, v: OrderRow[K]) => {
    setO((x) => ({ ...x, [k]: v }));
    setMsg(null);
  };

  // when the phone matches a known customer – offer to fill the details
  const match = useMemo(() => {
    const k = digits(o.phone).slice(-9);
    if (k.length < 9) return null;
    return known.find((c) => digits(c.phone).slice(-9) === k) ?? null;
  }, [o.phone, known]);
  const nameMatches = useMemo(() => (o.name.trim().length >= 2 ? known.filter((c) => c.name.includes(o.name.trim())).slice(0, 5) : []), [o.name, known]);

  function fill(c: Known) {
    setO((x) => ({ ...x, name: c.name || x.name, phone: c.phone, address: c.address ?? x.address, email: c.email ?? x.email, user_id: c.user_id ?? x.user_id }));
  }

  // ---- items
  function priceOf(p: ProductRow, sel: Record<string, string>) {
    if (p.base_price === null) return "";
    let total = p.base_price;
    for (const g of p.options ?? []) total += g.values.find((v) => v.id === sel[g.id])?.delta ?? 0;
    return String(total);
  }
  function chooseProduct(i: number, productId: string) {
    const p = products.find((x) => String(x.id) === productId);
    setLines((ls) =>
      ls.map((l, n) => {
        if (n !== i) return l;
        if (!p) return { ...l, productId: "", sel: {} };
        const sel = Object.fromEntries((p.options ?? []).map((g) => [g.id, g.defaultId ?? g.values[0]?.id]));
        return { ...l, productId, sel, title: p.title, unit: priceOf(p, sel) };
      }),
    );
  }
  function chooseOption(i: number, gid: string, vid: string) {
    setLines((ls) =>
      ls.map((l, n) => {
        if (n !== i) return l;
        const p = products.find((x) => String(x.id) === l.productId)!;
        const sel = { ...l.sel, [gid]: vid };
        return { ...l, sel, unit: priceOf(p, sel) };
      }),
    );
  }
  const upd = (i: number, patch: Partial<Line>) => setLines((ls) => ls.map((l, n) => (n === i ? { ...l, ...patch } : l)));

  const itemsOut: Item[] = lines
    .filter((l) => l.title.trim())
    .map((l) => {
      const p = products.find((x) => String(x.id) === l.productId);
      const opts = p ? (p.options ?? []).filter((g) => g.values.length > 1).map((g) => g.values.find((v) => v.id === l.sel[g.id])?.label).filter(Boolean).join(" · ") : null;
      return { title: l.title.trim(), options: opts || null, qty: Math.max(1, l.qty), unit: l.unit === "" ? null : Number(l.unit) };
    });
  const subtotal = itemsOut.reduce((n, i) => n + (i.unit ?? 0) * i.qty, 0);
  const autoTotal = Math.max(0, subtotal - (o.discount || 0));
  const total = manualTotal ? o.amount ?? 0 : autoTotal;
  const balance = Math.max(0, total - (o.paid_amount || 0));

  async function save() {
    if (!o.name.trim()) return setMsg("חסר שם לקוח.");
    if (digits(o.phone).length < 9) return setMsg("חסר טלפון תקין (לפחות 9 ספרות).");
    setBusy(true);
    const summary = itemsOut.map((i) => `${i.title}${i.options ? ` (${i.options})` : ""}${i.qty > 1 ? ` ×${i.qty}` : ""}`).join(", ") || o.summary || null;
    const { id, ...rest } = o;
    const row = {
      ...rest,
      name: o.name.trim(),
      phone: o.phone.trim(),
      items: itemsOut.length ? itemsOut : null,
      summary,
      amount: itemsOut.length || manualTotal ? total : o.amount,
      due_date: o.due_date || null,
    };
    const sb = supabase();
    const res = id ? await sb.from("requests").update(row).eq("id", id).select("id").single() : await sb.from("requests").insert(row).select("id").single();
    setBusy(false);
    if (res.error) return setMsg(res.error.message.includes("column") ? "צריך להריץ שוב את supabase/schema.sql ב־Supabase (נוספו עמודות חדשות)." : res.error.message);
    onSaved?.((res.data as { id: number }).id);
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
      <div className="flex flex-col gap-5">
        {/* customer */}
        <Card className="flex flex-col gap-4">
          <h2 className="font-serif text-2xl font-bold">הלקוח</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="טלפון">
              <input className={`${inputCls} text-right`} dir="ltr" inputMode="tel" value={o.phone} onChange={(e) => set("phone", e.target.value)} placeholder="050-0000000" autoFocus={!initial} />
            </Field>
            <Field label="שם מלא">
              <input className={inputCls} value={o.name} onChange={(e) => set("name", e.target.value)} />
            </Field>
          </div>
          {match && (match.name !== o.name || (match.user_id && match.user_id !== o.user_id)) && (
            <div className="animate-fade-up flex flex-wrap items-center gap-3 rounded-md bg-parchment px-4 py-3 text-sm">
              <span>
                לקוח מוכר: <b>{match.name}</b>
                {match.user_id && " · רשום באתר (ההזמנה תופיע באזור האישי שלו)"}
              </span>
              <button className="font-bold text-gold" onClick={() => fill(match)}>מילוי הפרטים ←</button>
            </div>
          )}
          {!match && nameMatches.length > 0 && !initial && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted">לקוחות קיימים:</span>
              {nameMatches.map((c) => (
                <button key={c.phone} onClick={() => fill(c)} className="rounded-full border border-line bg-white px-3 py-1 hover:border-gold">
                  {c.name} · <span dir="ltr">{c.phone}</span>
                </button>
              ))}
            </div>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="כתובת (למשלוח)">
              <input className={inputCls} value={o.address ?? ""} onChange={(e) => set("address", e.target.value || null)} />
            </Field>
            <Field label="אימייל (לא חובה)">
              <input className={inputCls} dir="ltr" type="email" value={o.email ?? ""} onChange={(e) => set("email", e.target.value || null)} />
            </Field>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="איך הגיע/ה?">
              <select className={inputCls} value={o.source ?? "other"} onChange={(e) => set("source", e.target.value)}>
                {Object.entries(SOURCES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
            <Field label="סוג">
              <select className={inputCls} value={o.kind} onChange={(e) => set("kind", e.target.value)}>
                <option value="order">הזמנה</option>
                <option value="inquiry">בירור / הצעת מחיר</option>
                <option value="contact">לקוח בלבד / הערה</option>
              </select>
            </Field>
            <Field label="קבלה">
              <select className={inputCls} value={o.delivery ?? ""} onChange={(e) => set("delivery", e.target.value || null)}>
                <option value="pickup">איסוף עצמי</option>
                <option value="shipping">משלוח</option>
                <option value="">עוד לא נקבע</option>
              </select>
            </Field>
          </div>
          <Field label="מה הלקוח ביקש / סיפר (לא חובה)">
            <textarea className={inputCls} rows={2} value={o.message ?? ""} onChange={(e) => set("message", e.target.value || null)} placeholder="למשל: רוצה מזוזות לכל הבית, עובר דירה בחודש הבא" />
          </Field>
        </Card>

        {/* items */}
        <Card className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold">מה הזמינו</h2>
            <Btn variant="outline" onClick={() => setLines((l) => [...l, newLine()])}>+ פריט</Btn>
          </div>
          {lines.map((l, i) => {
            const p = products.find((x) => String(x.id) === l.productId);
            return (
              <div key={l.key} className="animate-fade-up flex flex-col gap-3 rounded-lg border border-line bg-page p-4">
                <div className="flex flex-wrap items-end gap-3">
                  <Field label="מוצר מהחנות">
                    <select className={`${inputCls} min-w-52`} value={l.productId} onChange={(e) => chooseProduct(i, e.target.value)}>
                      <option value="">— פריט חופשי —</option>
                      {products.map((pr) => <option key={pr.id} value={pr.id}>{pr.title}</option>)}
                    </select>
                  </Field>
                  <div className="min-w-48 flex-1">
                    <Field label="תיאור">
                      <input className={inputCls} value={l.title} onChange={(e) => upd(i, { title: e.target.value })} placeholder="למשל: תיקון מזוזה" />
                    </Field>
                  </div>
                  <Field label="כמות">
                    <input className={`${inputCls} w-20`} type="number" min={1} value={l.qty} onChange={(e) => upd(i, { qty: Number(e.target.value) || 1 })} />
                  </Field>
                  <Field label="מחיר ליחידה ₪">
                    <input className={`${inputCls} w-28`} inputMode="numeric" value={l.unit} placeholder="לבירור" onChange={(e) => upd(i, { unit: e.target.value.replace(/\D/g, "") })} />
                  </Field>
                  {lines.length > 1 && (
                    <button className="pb-2 text-sm text-wax" onClick={() => setLines((ls) => ls.filter((_, n) => n !== i))} aria-label="הסרת הפריט">✕</button>
                  )}
                </div>
                {p && (p.options ?? []).some((g) => g.values.length > 1) && (
                  <div className="flex flex-wrap gap-3">
                    {(p.options ?? []).filter((g) => g.values.length > 1).map((g) => (
                      <label key={g.id} className="flex flex-col gap-1 text-xs font-semibold text-muted">
                        {g.label}
                        <select className={`${inputCls} text-sm text-ink`} value={l.sel[g.id] ?? ""} onChange={(e) => chooseOption(i, g.id, e.target.value)}>
                          {g.values.map((v) => (
                            <option key={v.id} value={v.id}>{v.label}{v.delta ? ` (${v.delta > 0 ? "+" : ""}${v.delta})` : ""}</option>
                          ))}
                        </select>
                      </label>
                    ))}
                  </div>
                )}
                {l.unit && <p className="text-left text-sm font-semibold">{money(Number(l.unit) * l.qty)}</p>}
              </div>
            );
          })}
        </Card>
      </div>

      {/* money & handling */}
      <div className="flex flex-col gap-5 xl:sticky xl:top-5 xl:self-start">
        <Card className="flex flex-col gap-4">
          <h2 className="font-serif text-2xl font-bold">מחיר ותשלום</h2>
          <div className="flex justify-between text-sm"><span className="text-muted">סכום הפריטים</span><span>{money(subtotal)}</span></div>
          <Field label="הנחה ₪">
            <input className={inputCls} inputMode="numeric" value={o.discount || ""} onChange={(e) => set("discount", Number(e.target.value.replace(/\D/g, "")) || 0)} placeholder="0" />
          </Field>
          <Field label="סה״כ לתשלום ₪" hint={manualTotal ? "" : "מחושב אוטומטית – אפשר לשנות ידנית"}>
            <div className="flex items-center gap-2">
              <input
                className={`${inputCls} font-serif text-xl font-bold`}
                inputMode="numeric"
                value={total || ""}
                onChange={(e) => {
                  setManualTotal(true);
                  set("amount", Number(e.target.value.replace(/\D/g, "")) || 0);
                }}
              />
              {manualTotal && <button className="whitespace-nowrap text-xs font-bold text-gold" onClick={() => setManualTotal(false)}>חישוב אוטומטי</button>}
            </div>
          </Field>
          <Field label="שולם עד עכשיו ₪" hint="מקדמה או תשלום מלא">
            <input className={inputCls} inputMode="numeric" value={o.paid_amount || ""} onChange={(e) => set("paid_amount", Number(e.target.value.replace(/\D/g, "")) || 0)} placeholder="0" />
          </Field>
          <div className={`flex justify-between rounded-md px-3 py-2 font-bold ${balance > 0 ? "bg-[#FBEAE7] text-wax" : "bg-[#E3F2E8] text-[#1F7A45]"}`}>
            <span>{balance > 0 ? "נשאר לגבות" : "שולם במלואו"}</span>
            <span>{money(balance)}</span>
          </div>
        </Card>
        <Card className="flex flex-col gap-4">
          <h2 className="font-serif text-2xl font-bold">טיפול</h2>
          <Field label="סטטוס">
            <select className={inputCls} value={o.status} onChange={(e) => set("status", e.target.value)}>
              {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </Field>
          <Field label="תאריך יעד למסירה">
            <input className={inputCls} type="date" value={o.due_date ?? ""} onChange={(e) => set("due_date", e.target.value || null)} />
          </Field>
          <Field label="הערות פנימיות (רק אתה רואה)">
            <textarea className={inputCls} rows={3} value={o.notes ?? ""} onChange={(e) => set("notes", e.target.value || null)} />
          </Field>
          {msg && <p className="rounded-md bg-[#FBEAE7] p-3 text-sm text-wax">{msg}</p>}
          <div className="flex gap-3">
            <Btn onClick={save} disabled={busy} className="flex-1 py-3 text-base">{busy ? <><Spin />שומר…</> : initial ? "שמירת השינויים" : "שמירת ההזמנה"}</Btn>
            <Btn variant="outline" onClick={() => (onCancel ? onCancel() : go("/requests"))}>ביטול</Btn>
          </div>
        </Card>
      </div>
    </div>
  );
}
