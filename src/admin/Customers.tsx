"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase-browser";
import { Badge, Btn, Card, Empty, KIND, fmtDate, go, inputCls, money, waPhone, Loading } from "./ui";

type Req = { id: number; created_at: string; kind: string; name: string; phone: string; address: string | null; summary: string | null; amount: number | null; status: string };

const PAID = ["paid", "in_work", "delivered"];
const norm = (p: string) => p.replace(/\D/g, "").slice(-9);

export default function Customers({ phone }: { phone?: string }) {
  const [rows, setRows] = useState<Req[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase()
      .from("requests")
      .select("id,created_at,kind,name,phone,address,summary,amount,status")
      .order("created_at", { ascending: false })
      .limit(2000)
      .then(({ data }) => {
        setRows((data as Req[]) ?? []);
        setLoading(false);
      });
  }, []);

  const customers = useMemo(() => {
    const m = new Map<string, { key: string; name: string; phone: string; address: string | null; reqs: Req[] }>();
    for (const r of rows) {
      const k = norm(r.phone);
      if (!m.has(k)) m.set(k, { key: k, name: r.name, phone: r.phone, address: r.address, reqs: [] });
      const c = m.get(k)!;
      c.reqs.push(r);
      if (!c.address && r.address) c.address = r.address;
    }
    return [...m.values()].map((c) => ({
      ...c,
      paid: c.reqs.filter((r) => PAID.includes(r.status)).reduce((s, r) => s + (r.amount ?? 0), 0),
      last: c.reqs[0].created_at,
    }));
  }, [rows]);

  if (loading) return <Loading rows={3} />;

  if (phone) {
    const c = customers.find((x) => x.key === phone);
    if (!c) return <Empty>הלקוח לא נמצא.</Empty>;
    return (
      <div className="flex flex-col gap-5">
        <a href="#/customers" className="text-sm font-bold text-gold">→ חזרה ללקוחות</a>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-serif text-[28px] font-bold leading-tight md:text-4xl">{c.name}</h1>
          <Btn variant="gold" onClick={() => go(`/requests/new:${encodeURIComponent(c.phone)}`)}>+ הזמנה חדשה ללקוח</Btn>
        </div>
        <div className="flex flex-wrap gap-3">
          <a className="rounded-md bg-whatsapp px-4 py-2.5 text-sm font-bold text-white" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${waPhone(c.phone)}`}>וואטסאפ</a>
          <a className="rounded-md border-[1.5px] border-ink px-4 py-2.5 text-sm font-bold" href={`tel:${c.phone}`}>{c.phone}</a>
          {c.address && <span className="self-center text-muted">{c.address}</span>}
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Card><p className="text-sm text-muted">פניות</p><p className="font-serif text-3xl font-bold">{c.reqs.length}</p></Card>
          <Card><p className="text-sm text-muted">סה״כ שולם</p><p className="font-serif text-3xl font-bold">{money(c.paid)}</p></Card>
          <Card><p className="text-sm text-muted">פנייה אחרונה</p><p className="font-serif text-2xl font-bold">{fmtDate(c.last)}</p></Card>
        </div>
        <Card>
          <h2 className="mb-3 font-serif text-2xl font-bold">היסטוריה</h2>
          <ul className="divide-y divide-line">
            {c.reqs.map((r) => (
              <li key={r.id}>
                <a href={`#/requests/${r.id}`} className="flex flex-wrap items-center gap-3 py-3 hover:bg-page">
                  <span className="text-muted">#{r.id}</span>
                  <span>{KIND[r.kind]}</span>
                  <span className="text-sm text-muted">{r.summary}</span>
                  <span className="mr-auto flex items-center gap-3">{money(r.amount)} <Badge status={r.status} /> <span className="text-xs text-muted">{fmtDate(r.created_at)}</span></span>
                </a>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    );
  }

  const shown = customers.filter((c) => !q || c.name.includes(q) || c.phone.replace(/\D/g, "").includes(q.replace(/\D/g, "") || "#"));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-[28px] font-bold leading-tight md:text-4xl">לקוחות</h1>
        <Btn variant="gold" onClick={() => go("/requests/new")}>+ לקוח / הזמנה חדשה</Btn>
      </div>
      <p className="text-muted">כל מי שפנה דרך האתר או שרשמת בעצמך, מקובץ לפי מספר טלפון.</p>
      <input className={`${inputCls} max-w-sm`} placeholder="חיפוש לפי שם או טלפון" value={q} onChange={(e) => setQ(e.target.value)} />
      {shown.length === 0 ? (
        <Empty>אין עדיין לקוחות.</Empty>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="rtable w-full min-w-[640px] text-right">
            <thead className="bg-parchment text-sm text-muted">
              <tr>{["שם", "טלפון", "פניות", "סה״כ שולם", "פנייה אחרונה"].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-line">
              {shown.map((c) => (
                <tr key={c.key} className="cursor-pointer hover:bg-page" onClick={() => (window.location.hash = `/customers/${c.key}`)}>
                  <td className="rt-main px-4 py-3 font-semibold">{c.name}</td>
                  <td data-label="טלפון" className="px-4 py-3"><span dir="ltr">{c.phone}</span></td>
                  <td data-label="פניות" className="px-4 py-3">{c.reqs.length}</td>
                  <td data-label="סה״כ שולם" className="px-4 py-3">{money(c.paid)}</td>
                  <td data-label="פנייה אחרונה" className="px-4 py-3 text-sm text-muted">{fmtDate(c.last)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
