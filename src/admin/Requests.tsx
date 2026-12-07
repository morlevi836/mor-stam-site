"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-browser";
import { Badge, Btn, Card, Empty, Field, KIND, STATUS, fmtDate, go, inputCls, money, waPhone, Loading } from "./ui";
import OrderEditor, { SOURCES, type OrderRow } from "./OrderEditor";

type Req = {
  id: number;
  created_at: string;
  kind: string;
  name: string;
  phone: string;
  address: string | null;
  message: string | null;
  summary: string | null;
  amount: number | null;
  status: string;
  notes: string | null;
  payment_link: string | null;
  items: { title: string; options: string | null; qty: number; unit: number | null }[] | null;
  source: string | null;
  due_date: string | null;
  paid_amount: number | null;
  discount: number | null;
  delivery: string | null;
  email: string | null;
  user_id: string | null;
};

const today = () => new Date().toISOString().slice(0, 10);
const balanceOf = (r: Req) => Math.max(0, (r.amount ?? 0) - (r.paid_amount ?? 0));
const closed = (r: Req) => ["delivered", "cancelled"].includes(r.status);

export default function Requests({ id }: { id?: string }) {
  const [rows, setRows] = useState<Req[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const { data } = await supabase().from("requests").select("*").order("created_at", { ascending: false }).limit(500);
    setRows((data as Req[]) ?? []);
    setLoading(false);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  if (id === "new" || id?.startsWith("new:")) {
    return (
      <div className="flex flex-col gap-5">
        <a href="#/requests" className="text-sm font-bold text-gold">→ חזרה לכל הפניות</a>
        <div>
          <h1 className="font-serif text-[28px] font-bold leading-tight md:text-4xl">הזמנה / לקוח חדש</h1>
          <p className="text-muted">לקוח שפנה בטלפון, בוואטסאפ או פנים אל פנים – רושמים כאן, והכל מתנהל כמו פנייה מהאתר (סטטוס, תשלום, מלאי, מעקב).</p>
        </div>
        <OrderEditor
          presetPhone={id.startsWith("new:") ? decodeURIComponent(id.slice(4)) : undefined}
          onSaved={async (newId) => {
            await load();
            go(`/requests/${newId}`);
          }}
        />
      </div>
    );
  }

  if (id) {
    const r = rows.find((x) => String(x.id) === id);
    if (loading) return <Loading rows={3} />;
    if (!r) return <Empty>הפנייה לא נמצאה. <a className="font-bold text-gold" href="#/requests">חזרה</a></Empty>;
    return <RequestDetail r={r} onSaved={load} />;
  }

  const term = q.trim();
  const shown = (filter === "all" ? rows : rows.filter((r) => r.status === filter)).filter(
    (r) => !term || r.name.includes(term) || r.phone.includes(term) || String(r.id) === term.replace("#", "") || (r.summary ?? "").includes(term),
  );
  const unpaid = rows.filter((r) => !closed(r) && r.status !== "new" && balanceOf(r) > 0 && (r.paid_amount ?? 0) > 0);
  const late = rows.filter((r) => !closed(r) && r.due_date && r.due_date < today());

  function exportCsv() {
    const head = ["מספר", "תאריך", "סוג", "שם", "טלפון", "כתובת", "מה ביקשו", "סכום", "סטטוס", "הערות"];
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = shown.map((r) => [r.id, new Date(r.created_at).toLocaleString("he-IL"), KIND[r.kind], r.name, r.phone, r.address, r.summary ?? r.message, r.amount, STATUS[r.status]?.label, r.notes].map(esc).join(","));
    const blob = new Blob(["\uFEFF" + [head.map(esc).join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `פניות-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }
  const count = (s: string) => rows.filter((r) => r.status === s).length;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-[28px] font-bold leading-tight md:text-4xl">הזמנות ופניות</h1>
        <div className="flex flex-wrap gap-2">
          <input className={`${inputCls} w-56`} placeholder="חיפוש: שם, טלפון, מספר" value={q} onChange={(e) => setQ(e.target.value)} />
          <Btn variant="outline" onClick={exportCsv}>ייצוא לאקסל</Btn>
          <Btn variant="gold" onClick={() => go("/requests/new")}>+ הזמנה / לקוח חדש</Btn>
        </div>
      </div>
      {(late.length > 0 || unpaid.length > 0) && (
        <div className="flex flex-wrap gap-3 text-sm">
          {late.length > 0 && <span className="rounded-full bg-[#FBEAE7] px-4 py-1.5 font-semibold text-wax">⏰ {late.length} הזמנות עברו את תאריך היעד</span>}
          {unpaid.length > 0 && <span className="rounded-full bg-parchment px-4 py-1.5 font-semibold">💰 {unpaid.length} הזמנות עם יתרה לגבייה ({money(unpaid.reduce((n, r) => n + balanceOf(r), 0))})</span>}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Chip on={filter === "all"} onClick={() => setFilter("all")}>הכל ({rows.length})</Chip>
        {Object.entries(STATUS).map(([k, v]) => (
          <Chip key={k} on={filter === k} onClick={() => setFilter(k)}>{v.label} ({count(k)})</Chip>
        ))}
      </div>
      {loading ? (
        <Loading />
      ) : shown.length === 0 ? (
        <Empty>אין פניות בסטטוס הזה.</Empty>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="rtable w-full min-w-[760px] text-right">
            <thead className="bg-parchment text-sm text-muted">
              <tr>
                {["מס׳", "סוג", "לקוח", "מה ביקשו", "סכום", "יתרה", "סטטוס", "יעד", "התקבל"].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {shown.map((r) => (
                <tr key={r.id} className="cursor-pointer hover:bg-page" onClick={() => go(`/requests/${r.id}`)}>
                  <td data-label="מס׳" className="px-4 py-3 text-muted">#{r.id}</td>
                  <td data-label="סוג" className="px-4 py-3">{KIND[r.kind]}</td>
                  <td className="rt-main px-4 py-3 md:order-none">
                    <span className="block font-semibold">{r.name}</span>
                    {r.source && r.source !== "site" && <span className="text-xs text-muted">{SOURCES[r.source] ?? r.source}</span>}
                  </td>
                  <td data-label="מה ביקשו" className="max-w-xs truncate px-4 py-3 text-sm max-md:max-w-none">{r.summary ?? r.message}</td>
                  <td data-label="סכום" className="px-4 py-3">{money(r.amount)}</td>
                  <td data-label="יתרה" className={`px-4 py-3 text-sm ${!closed(r) && balanceOf(r) > 0 && (r.paid_amount ?? 0) > 0 ? "font-bold text-wax" : "text-muted"}`}>{r.amount ? (balanceOf(r) ? money(balanceOf(r)) : "✓") : "—"}</td>
                  <td data-label="סטטוס" className="px-4 py-3"><Badge status={r.status} /></td>
                  <td data-label="יעד" className={`px-4 py-3 text-sm ${r.due_date && !closed(r) && r.due_date < today() ? "font-bold text-wax" : "text-muted"}`}>{r.due_date ? new Date(r.due_date).toLocaleDateString("he-IL") : "—"}</td>
                  <td data-label="התקבל" className="px-4 py-3 text-sm text-muted">{fmtDate(r.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${on ? "border-ink bg-ink text-parchment" : "border-line bg-white"}`}>
      {children}
    </button>
  );
}

type VariantOpt = { id: number; title: string; label: string; stock: number };

function RequestDetail({ r, onSaved }: { r: Req; onSaved: () => void }) {
  const [editing, setEditing] = useState(false);
  if (editing)
    return (
      <div className="flex flex-col gap-5">
        <button onClick={() => setEditing(false)} className="w-fit text-sm font-bold text-gold">→ חזרה לפנייה #{r.id}</button>
        <h1 className="font-serif text-[28px] font-bold leading-tight md:text-4xl">עריכת {KIND[r.kind]} #{r.id}</h1>
        <OrderEditor
          initial={{ ...r, discount: r.discount ?? 0, paid_amount: r.paid_amount ?? 0 } as OrderRow}
          onCancel={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            onSaved();
          }}
        />
      </div>
    );
  return <RequestView key={JSON.stringify(r)} r={r} onSaved={onSaved} onEdit={() => setEditing(true)} />;
}

function RequestView({ r, onSaved, onEdit }: { r: Req; onSaved: () => void; onEdit: () => void }) {
  const [form, setForm] = useState({ status: r.status, amount: r.amount ?? "", notes: r.notes ?? "", payment_link: r.payment_link ?? "", paid_amount: r.paid_amount ?? 0, due_date: r.due_date ?? "" });
  const [saved, setSaved] = useState(false);
  const [variants, setVariants] = useState<VariantOpt[]>([]);
  const [sale, setSale] = useState({ variant: "", qty: 1 });
  const [saleMsg, setSaleMsg] = useState<string | null>(null);

  useEffect(() => {
    supabase().from("inventory_overview").select("id,title,label,stock").order("title").then(({ data }) => setVariants((data as VariantOpt[]) ?? []));
  }, []);

  async function save() {
    await supabase()
      .from("requests")
      .update({
        status: form.status,
        amount: form.amount === "" ? null : Number(form.amount),
        notes: form.notes || null,
        payment_link: form.payment_link || null,
        paid_amount: Number(form.paid_amount) || 0,
        due_date: form.due_date || null,
      })
      .eq("id", r.id);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    onSaved();
  }

  async function deductStock() {
    if (!sale.variant) return;
    const { error } = await supabase().rpc("adjust_stock", { p_variant: Number(sale.variant), p_change: -Math.abs(sale.qty), p_reason: `מכירה · פנייה #${r.id}`, p_request: r.id });
    setSaleMsg(error ? error.message : "המלאי עודכן ✓");
  }

  const greeting = `שלום ${r.name}, כאן מור לוי – מכון מור לסת״ם.`;
  const payText = `${greeting}\nלגבי ${r.summary ?? "ההזמנה שלך"}${form.amount ? ` – סה״כ ₪${form.amount}` : ""}.\nאפשר לשלם כאן: ${form.payment_link}`;

  return (
    <div className="flex flex-col gap-5">
      <a href="#/requests" className="text-sm font-bold text-gold">→ חזרה לכל הפניות</a>
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="font-serif text-[28px] font-bold leading-tight md:text-4xl">{KIND[r.kind]} #{r.id} · {r.name}</h1>
        <Badge status={r.status} />
        <Btn variant="outline" onClick={onEdit} className="mr-auto">✎ עריכת פרטים ופריטים</Btn>
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <Card className="flex flex-col gap-3">
          <h2 className="font-serif text-2xl font-bold">פרטים</h2>
          {[
            ["התקבל", fmtDate(r.created_at)],
            ["מקור", r.source ? SOURCES[r.source] ?? r.source : null],
            ["קבלה", r.delivery === "shipping" ? "משלוח" : r.delivery === "pickup" ? "איסוף עצמי" : null],
            ["אימייל", r.email],
            ["הנחה", r.discount ? money(r.discount) : null],
            ["מה ביקשו", r.items?.length ? null : r.summary],
            ["טלפון", r.phone],
            ["כתובת", r.address],
            ["הודעה", r.message],
          ].map(([k, v]) => v ? (
            <div key={k} className="flex gap-4"><span className="w-24 shrink-0 text-sm text-muted">{k}</span><span className="whitespace-pre-wrap">{v}</span></div>
          ) : null)}
          {r.items && r.items.length > 0 && (
            <table className="w-full text-right text-sm">
              <thead className="text-muted"><tr><th className="py-1">פריט</th><th>כמות</th><th>מחיר</th></tr></thead>
              <tbody className="divide-y divide-line">
                {r.items.map((i, n) => (
                  <tr key={n}>
                    <td className="py-2"><b>{i.title}</b> <span className="text-muted">{i.options}</span></td>
                    <td>{i.qty}</td>
                    <td>{i.unit === null ? "לבירורים" : money(i.unit * i.qty)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <a href={`#/customers/${r.phone.replace(/\D/g, "").slice(-9)}`} className="text-sm font-bold text-gold">כל הפניות של הלקוח ←</a>
          <div className="flex flex-wrap gap-2 pt-2">
            <a className="rounded-md bg-whatsapp px-4 py-2.5 text-sm font-bold text-white" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${waPhone(r.phone)}?text=${encodeURIComponent(greeting)}`}>וואטסאפ ללקוח</a>
            <a className="rounded-md border-[1.5px] border-ink px-4 py-2.5 text-sm font-bold" href={`tel:${r.phone}`}>התקשרות</a>
          </div>
        </Card>
        <Card className="flex flex-col gap-4">
          <h2 className="font-serif text-2xl font-bold">טיפול ותשלום</h2>
          <Field label="סטטוס">
            <select className={inputCls} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="סכום שסוכם (₪)">
              <input className={inputCls} inputMode="numeric" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value.replace(/\D/g, "") })} />
            </Field>
            <Field label="שולם עד עכשיו (₪)">
              <input className={inputCls} inputMode="numeric" value={form.paid_amount || ""} placeholder="0" onChange={(e) => setForm({ ...form, paid_amount: Number(e.target.value.replace(/\D/g, "")) || 0 })} />
            </Field>
          </div>
          {form.amount !== "" && (
            <div className={`flex justify-between rounded-md px-3 py-2 text-sm font-bold ${Number(form.amount) - form.paid_amount > 0 ? "bg-[#FBEAE7] text-wax" : "bg-[#E3F2E8] text-[#1F7A45]"}`}>
              <span>{Number(form.amount) - form.paid_amount > 0 ? "נשאר לגבות" : "שולם במלואו"}</span>
              <span>{money(Math.max(0, Number(form.amount) - form.paid_amount))}</span>
            </div>
          )}
          <Field label="תאריך יעד למסירה">
            <input className={inputCls} type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} />
          </Field>
          <Field label="קישור לתשלום" hint="בינתיים: קישור תשלום מביט / מאפליקציית התשלום שלך. בהמשך ייווצר כאן אוטומטית.">
            <input className={inputCls} dir="ltr" value={form.payment_link} onChange={(e) => setForm({ ...form, payment_link: e.target.value })} placeholder="https://" />
          </Field>
          {form.payment_link && (
            <a className="w-fit rounded-md bg-whatsapp px-4 py-2.5 text-sm font-bold text-white" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${waPhone(r.phone)}?text=${encodeURIComponent(payText)}`}>
              שליחת קישור התשלום בוואטסאפ
            </a>
          )}
          <Field label="הערות פנימיות (רק אתה רואה)">
            <textarea className={inputCls} rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </Field>
          <div className="flex items-center gap-3">
            <Btn onClick={save}>שמירה</Btn>
            {saved && <span className="text-sm text-[#1F7A45]">נשמר ✓</span>}
          </div>
          <hr className="border-line" />
          <h3 className="font-serif text-xl font-bold">הורדה מהמלאי</h3>
          <div className="flex flex-wrap items-end gap-3">
            <Field label="פריט">
              <select className={inputCls} value={sale.variant} onChange={(e) => setSale({ ...sale, variant: e.target.value })}>
                <option value="">בחירה…</option>
                {variants.map((v) => <option key={v.id} value={v.id}>{v.title} · {v.label} (במלאי {v.stock})</option>)}
              </select>
            </Field>
            <Field label="כמות"><input className={`${inputCls} w-20`} type="number" min={1} value={sale.qty} onChange={(e) => setSale({ ...sale, qty: Number(e.target.value) || 1 })} /></Field>
            <Btn variant="outline" onClick={deductStock}>הורדה</Btn>
          </div>
          {saleMsg && <p className="text-sm">{saleMsg}</p>}
        </Card>
      </div>
    </div>
  );
}
