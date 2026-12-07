"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase-browser";
import { Card, money } from "./ui";

type Req = { created_at: string; kind: string; amount: number | null; status: string };
type Move = { created_at: string; change: number; reason: string | null; variants: { label: string; cost: number; price: number | null; products: { title: string } | null } | null };

const PAID = ["paid", "in_work", "delivered"];
const MONTHS = ["ינו׳", "פבר׳", "מרץ", "אפר׳", "מאי", "יוני", "יולי", "אוג׳", "ספט׳", "אוק׳", "נוב׳", "דצמ׳"];

export default function Reports() {
  const [reqs, setReqs] = useState<Req[]>([]);
  const [moves, setMoves] = useState<Move[]>([]);
  const [months, setMonths] = useState(12);

  useEffect(() => {
    const since = new Date();
    since.setMonth(since.getMonth() - 23, 1);
    const sb = supabase();
    sb.from("requests").select("created_at,kind,amount,status").gte("created_at", since.toISOString()).then(({ data }) => setReqs((data as Req[]) ?? []));
    sb.from("stock_movements")
      .select("created_at,change,reason,variants(label,cost,price,products(title))")
      .lt("change", 0)
      .gte("created_at", since.toISOString())
      .then(({ data }) => setMoves((data as unknown as Move[]) ?? []));
  }, []);

  const series = useMemo(() => {
    const now = new Date();
    return Array.from({ length: months }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (months - 1 - i), 1);
      const next = new Date(d.getFullYear(), d.getMonth() + 1, 1);
      const inMonth = reqs.filter((r) => {
        const t = new Date(r.created_at);
        return t >= d && t < next;
      });
      return {
        label: `${MONTHS[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`,
        revenue: inMonth.filter((r) => PAID.includes(r.status)).reduce((s, r) => s + (r.amount ?? 0), 0),
        requests: inMonth.length,
      };
    });
  }, [reqs, months]);

  const max = Math.max(1, ...series.map((s) => s.revenue));
  const totalRevenue = series.reduce((s, x) => s + x.revenue, 0);
  const periodStart = new Date();
  periodStart.setMonth(periodStart.getMonth() - (months - 1), 1);
  const periodReqs = reqs.filter((r) => new Date(r.created_at) >= periodStart);
  const orders = periodReqs.filter((r) => r.kind !== "contact");
  const closed = orders.filter((r) => PAID.includes(r.status));

  const sold = useMemo(() => {
    const m = new Map<string, { name: string; units: number; profit: number; revenue: number }>();
    for (const mv of moves) {
      if (new Date(mv.created_at) < periodStart || !mv.reason?.startsWith("מכירה") || !mv.variants) continue;
      const name = `${mv.variants.products?.title ?? ""} · ${mv.variants.label}`;
      const units = -mv.change;
      const price = mv.variants.price ?? 0;
      const e = m.get(name) ?? { name, units: 0, profit: 0, revenue: 0 };
      e.units += units;
      e.revenue += units * price;
      e.profit += units * (price - mv.variants.cost);
      m.set(name, e);
    }
    return [...m.values()].sort((a, b) => b.units - a.units);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moves, months]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-[28px] font-bold leading-tight md:text-4xl">דוחות</h1>
        <div className="flex gap-2">
          {[3, 6, 12].map((m) => (
            <button key={m} onClick={() => setMonths(m)} className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${months === m ? "border-ink bg-ink text-parchment" : "border-line bg-white"}`}>
              {m} חודשים
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <Card><p className="text-sm text-muted">הכנסות שנסגרו</p><p className="font-serif text-3xl font-bold">{money(totalRevenue)}</p></Card>
        <Card><p className="text-sm text-muted">פניות</p><p className="font-serif text-3xl font-bold">{periodReqs.length}</p><p className="text-sm text-gold">{orders.length} הזמנות ובירורים</p></Card>
        <Card><p className="text-sm text-muted">אחוז סגירה</p><p className="font-serif text-3xl font-bold">{orders.length ? Math.round((closed.length / orders.length) * 100) : 0}%</p><p className="text-sm text-gold">{closed.length} נסגרו</p></Card>
        <Card><p className="text-sm text-muted">רווח ממכירות מהמלאי</p><p className="font-serif text-3xl font-bold">{money(sold.reduce((s, x) => s + x.profit, 0))}</p><p className="text-sm text-gold">לפי עלות ומחיר נוכחיים</p></Card>
      </div>

      <Card>
        <h2 className="mb-4 font-serif text-2xl font-bold">הכנסות לפי חודש</h2>
        <div className="flex h-64 items-end gap-2" role="img" aria-label="גרף עמודות של הכנסות לפי חודש">
          {series.map((s) => (
            <div key={s.label} className="flex flex-1 flex-col items-center gap-1">
              <span className="text-[11px] text-muted">{s.revenue ? money(s.revenue) : ""}</span>
              <div className="w-full rounded-t bg-gold" style={{ height: `${(s.revenue / max) * 200}px`, minHeight: s.revenue ? 4 : 1 }} title={`${s.label}: ${money(s.revenue)} · ${s.requests} פניות`} />
              <span className="text-[11px] text-muted">{s.label}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="mb-3 font-serif text-2xl font-bold">מה נמכר הכי הרבה</h2>
        <p className="mb-3 text-sm text-muted">לפי הורדות מלאי שסומנו &quot;מכירה&quot; בהזמנות.</p>
        {sold.length === 0 ? (
          <p className="text-muted">עדיין אין מכירות שירדו מהמלאי בתקופה הזו.</p>
        ) : (
          <table className="w-full text-right">
            <thead className="text-sm text-muted"><tr><th className="py-2">פריט</th><th>יחידות</th><th>הכנסה</th><th>רווח</th></tr></thead>
            <tbody className="divide-y divide-line">
              {sold.slice(0, 15).map((s) => (
                <tr key={s.name}><td className="py-2">{s.name}</td><td>{s.units}</td><td>{money(s.revenue)}</td><td className="font-semibold">{money(s.profit)}</td></tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
