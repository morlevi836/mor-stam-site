"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-browser";
import { useCategories } from "./shared";
import { Btn, Card, Empty, Field, fmtDate, inputCls, money, refreshSite } from "./ui";

type Inv = {
  id: number;
  product_id: number;
  title: string;
  category: string;
  label: string;
  cost: number;
  price: number | null;
  profit: number;
  stock: number;
  low_stock_alert: number;
  stock_value_cost: number;
  stock_value_price: number;
  is_low: boolean;
};
type Move = { id: number; created_at: string; change: number; unit_cost: number | null; reason: string | null; variants: { label: string; products: { title: string } | null } | null };

export default function Inventory() {
  const [rows, setRows] = useState<Inv[]>([]);
  const [moves, setMoves] = useState<Move[]>([]);
  const [filter, setFilter] = useState("all");
  const { cats } = useCategories();
  const [recv, setRecv] = useState({ variant: "", qty: 1, cost: "", note: "" });
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const sb = supabase();
    const [i, m] = await Promise.all([
      sb.from("inventory_overview").select("*").order("title"),
      sb.from("stock_movements").select("id,created_at,change,unit_cost,reason,variants(label,products(title))").order("created_at", { ascending: false }).limit(30),
    ]);
    setRows((i.data as Inv[]) ?? []);
    setMoves((m.data as unknown as Move[]) ?? []);
    setLoading(false);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  async function adjust(id: number, change: number, reason: string, unitCost?: number) {
    const { error } = await supabase().rpc("adjust_stock", { p_variant: id, p_change: change, p_unit_cost: unitCost ?? null, p_reason: reason });
    if (error) return setMsg(error.message);
    await refreshSite(["catalog"]);
    load();
  }

  async function receive() {
    if (!recv.variant || recv.qty < 1) return setMsg("בחר פריט וכמות.");
    await adjust(Number(recv.variant), recv.qty, recv.note || "קליטת מלאי", recv.cost ? Number(recv.cost) : undefined);
    setRecv({ variant: "", qty: 1, cost: "", note: "" });
    setMsg("המלאי נקלט ✓");
  }

  const shown = rows.filter((r) => (filter === "all" ? true : filter === "low" ? r.is_low && r.stock > 0 : filter === "out" ? r.stock === 0 : r.category === filter));
  const sum = (k: "stock_value_cost" | "stock_value_price" | "stock") => rows.reduce((s, r) => s + (r[k] ?? 0), 0);

  if (!loading && rows.length === 0)
    return (
      <div className="flex flex-col gap-5">
        <h1 className="font-serif text-[28px] font-bold leading-tight md:text-4xl">מלאי ועלויות</h1>
        <Empty>
          עדיין אין פריטים במעקב מלאי. נכנסים ל<a className="font-bold text-gold" href="#/products">מוצרים</a>, פותחים מוצר ומוסיפים
          וריאציות (גודל / כתב / הידור) עם עלות, מחיר וכמות.
        </Empty>
      </div>
    );

  return (
    <div className="flex flex-col gap-5">
      <h1 className="font-serif text-[28px] font-bold leading-tight md:text-4xl">מלאי ועלויות</h1>
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        {[
          ["שווי מלאי (לפי עלות)", money(sum("stock_value_cost")), `${sum("stock")} יחידות במלאי`],
          ["שווי מלאי (לפי מחיר מכירה)", money(sum("stock_value_price")), `רווח פוטנציאלי ${money(sum("stock_value_price") - sum("stock_value_cost"))}`],
          ["מלאי נמוך", String(rows.filter((r) => r.is_low && r.stock > 0).length), "פריטים"],
          ["אזל", String(rows.filter((r) => r.stock === 0).length), "פריטים"],
        ].map(([t, v, s]) => (
          <Card key={t}><p className="text-sm text-muted">{t}</p><p className="my-1 font-serif text-3xl font-bold">{v}</p><p className="text-sm text-gold">{s}</p></Card>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {[["all", "הכל"], ["low", "מלאי נמוך"], ["out", "אזל"], ...cats.map((c) => [c.slug, c.name])].map(([k, l]) => (
          <button key={k} onClick={() => setFilter(k)} className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${filter === k ? "border-ink bg-ink text-parchment" : "border-line bg-white"}`}>{l}</button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="rtable w-full min-w-[860px] text-right">
          <thead className="bg-parchment text-sm text-muted">
            <tr>{["פריט / וריאציה", "עלות ליחידה", "מחיר", "רווח ליחידה", "במלאי", "שווי (עלות)", ""].map((h, i) => <th key={i} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-line">
            {shown.map((r) => (
              <tr key={r.id}>
                <td className="rt-main px-4 py-2.5"><span className="font-semibold">{r.title}</span> <span className="text-sm text-muted">· {r.label}</span></td>
                <td data-label="עלות ליחידה" className="px-4 py-2.5">{money(r.cost)}</td>
                <td data-label="מחיר" className="px-4 py-2.5">{r.price === null ? <span className="text-muted">לפי אפשרויות</span> : money(r.price)}</td>
                <td data-label="רווח ליחידה" className="px-4 py-2.5">{r.price === null ? "—" : money(r.profit)}</td>
                <td data-label="במלאי" className="px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <button aria-label="הפחתה" className="flex h-9 w-9 items-center justify-center rounded border border-line text-muted" onClick={() => adjust(r.id, -1, "תיקון ידני")}>−</button>
                    <span className="min-w-6 text-center font-bold">{r.stock}</span>
                    <button aria-label="הוספה" className="flex h-9 w-9 items-center justify-center rounded border border-line text-gold" onClick={() => adjust(r.id, 1, "תיקון ידני")}>+</button>
                    {r.stock === 0 ? <span className="rounded-full bg-[#FBE9EA] px-2 text-xs font-semibold text-wax">אזל</span> : r.is_low && <span className="rounded-full bg-[#FFF1DC] px-2 text-xs font-semibold text-[#9A6A00]">נמוך</span>}
                  </div>
                </td>
                <td data-label="שווי (עלות)" className="px-4 py-2.5">{money(r.stock_value_cost)}</td>
                <td className="px-4 py-2.5"><a href={`#/products/${r.product_id}`} className="text-sm font-bold text-gold">עריכה</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-5 xl:grid-cols-[360px_1fr]">
        <Card className="flex flex-col gap-3">
          <h2 className="font-serif text-2xl font-bold">קליטת מלאי / רכישה</h2>
          <p className="text-sm text-muted">נכנס מלאי חדש? מעדכנים כמה נכנס וכמה זה עלה – העלות הממוצעת מתעדכנת אוטומטית.</p>
          <Field label="פריט">
            <select className={inputCls} value={recv.variant} onChange={(e) => setRecv({ ...recv, variant: e.target.value })}>
              <option value="">בחירה…</option>
              {rows.map((r) => <option key={r.id} value={r.id}>{r.title} · {r.label}</option>)}
            </select>
          </Field>
          <div className="flex gap-3">
            <Field label="כמות"><input className={inputCls} type="number" min={1} value={recv.qty} onChange={(e) => setRecv({ ...recv, qty: Number(e.target.value) || 1 })} /></Field>
            <Field label="עלות ליחידה ₪"><input className={inputCls} inputMode="numeric" value={recv.cost} onChange={(e) => setRecv({ ...recv, cost: e.target.value.replace(/\D/g, "") })} /></Field>
          </div>
          <Field label="ממי / הערה"><input className={inputCls} value={recv.note} placeholder="כתיבה עצמית / קניית קלף" onChange={(e) => setRecv({ ...recv, note: e.target.value })} /></Field>
          <Btn onClick={receive}>קליטה למלאי</Btn>
          {msg && <p className="text-sm">{msg}</p>}
        </Card>
        <Card>
          <h2 className="mb-3 font-serif text-2xl font-bold">תנועות מלאי אחרונות</h2>
          {moves.length === 0 ? (
            <p className="text-muted">אין עדיין תנועות.</p>
          ) : (
            <ul className="divide-y divide-line text-sm">
              {moves.map((m) => (
                <li key={m.id} className="flex flex-wrap items-center gap-3 py-2">
                  <span className="w-28 text-muted">{fmtDate(m.created_at)}</span>
                  <span className={`rounded-full px-2 font-semibold ${m.change > 0 ? "bg-[#E3F2E8] text-[#1F7A45]" : "bg-[#FBE9EA] text-wax"}`}>{m.change > 0 ? `+${m.change}` : m.change}</span>
                  <span>{m.variants?.products?.title} · {m.variants?.label}</span>
                  <span className="text-muted">{m.reason}{m.unit_cost ? ` · ₪${m.unit_cost} ליחידה` : ""}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
