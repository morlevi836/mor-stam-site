"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-browser";
import { Badge, Btn, Card, KIND, fmtDate, money, Spin, go } from "./ui";
import { STARTER_LABELS, contentCounts, importStarter } from "./shared";

type Req = { id: number; created_at: string; kind: string; name: string; summary: string | null; amount: number | null; status: string };
type Inv = { id: number; title: string; label: string; stock: number; is_low: boolean; profit: number };

export default function Dashboard() {
  const [reqs, setReqs] = useState<Req[]>([]);
  const [inv, setInv] = useState<Inv[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [first, setFirst] = useState("");
  useEffect(() => {
    const sb = supabase();
    sb.auth.getUser().then(async ({ data }) => {
      const u = data.user;
      if (!u) return;
      const [p, a] = await Promise.all([
        sb.from("profiles").select("full_name").eq("id", u.id).maybeSingle(),
        sb.from("admins").select("name").eq("email", (u.email ?? "").toLowerCase()).maybeSingle(),
      ]);
      setFirst((((p.data?.full_name as string) || (a.data?.name as string) || "").trim().split(" ")[0]) || "");
    });
  }, []);

  useEffect(() => {
    const sb = supabase();
    Promise.all([
      sb.from("requests").select("id,created_at,kind,name,summary,amount,status").order("created_at", { ascending: false }).limit(200),
      sb.from("inventory_overview").select("id,title,label,stock,is_low,profit,stock_value_cost"),
    ]).then(([r, i]) => {
      if (r.error) setErr(r.error.message);
      setReqs((r.data as Req[]) ?? []);
      setInv((i.data as Inv[]) ?? []);
    });
  }, []);

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const newCount = reqs.filter((r) => r.status === "new").length;
  const awaiting = reqs.filter((r) => r.status === "awaiting_payment");
  const paidMonth = reqs.filter((r) => ["paid", "in_work", "delivered"].includes(r.status) && new Date(r.created_at) >= monthStart);
  const low = inv.filter((i) => i.is_low);

  const stat = (t: string, v: string, s: string, href: string) => (
    <a href={href} className="block rounded-xl border border-line bg-white p-5 hover:border-gold">
      <p className="text-sm text-muted">{t}</p>
      <p className="my-1 font-serif text-[28px] font-bold leading-tight md:text-4xl">{v}</p>
      <p className="text-sm text-gold">{s}</p>
    </a>
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-[28px] font-bold leading-tight md:text-4xl">שלום{first ? ` ${first}` : ""}</h1>
        <Btn variant="gold" onClick={() => go("/requests/new")}>+ הזמנה / לקוח חדש</Btn>
      </div>
      <StarterCard />
      {err && (
        <Card className="border-wax text-wax">
          לא הצלחתי לקרוא נתונים: {err}. אם זו הפעם הראשונה – ודא שהרצת את supabase/schema.sql ושהוספת את האימייל שלך לטבלת admins.
        </Card>
      )}
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        {stat("פניות חדשות", String(newCount), "לטיפול", "#/requests")}
        {stat("ממתינות לתשלום", String(awaiting.length), money(awaiting.reduce((s, r) => s + (r.amount ?? 0), 0)) + " סה״כ", "#/requests")}
        {stat("נסגר החודש", money(paidMonth.reduce((s, r) => s + (r.amount ?? 0), 0)), `${paidMonth.length} הזמנות`, "#/requests")}
        {stat("מלאי נמוך", String(low.length), "פריטים לחידוש", "#/inventory")}
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold">פניות אחרונות</h2>
            <a href="#/requests" className="font-bold text-gold">לכל הפניות ←</a>
          </div>
          {reqs.length === 0 ? (
            <p className="text-muted">עדיין אין פניות. כשמישהו ישלח טופס באתר – הוא יופיע כאן.</p>
          ) : (
            <ul className="divide-y divide-line">
              {reqs.slice(0, 8).map((r) => (
                <li key={r.id}>
                  <a href={`#/requests/${r.id}`} className="flex flex-wrap items-center gap-3 py-3 hover:bg-page">
                    <span className="w-14 text-sm text-muted">#{r.id}</span>
                    <span className="font-semibold">{r.name}</span>
                    <span className="text-sm text-muted">{KIND[r.kind]} · {r.summary ?? ""}</span>
                    <span className="mr-auto flex items-center gap-3">
                      <span className="text-sm">{money(r.amount)}</span>
                      <Badge status={r.status} />
                      <span className="text-xs text-muted">{fmtDate(r.created_at)}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold">מלאי נמוך</h2>
            <a href="#/inventory" className="font-bold text-gold">למלאי ←</a>
          </div>
          {low.length === 0 ? (
            <p className="text-muted">אין פריטים במלאי נמוך.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {low.map((i) => (
                <li key={i.id} className="flex justify-between gap-2">
                  <span>{i.title} · {i.label}</span>
                  <span className={`rounded-full px-2 text-sm font-semibold ${i.stock === 0 ? "bg-[#FBE9EA] text-wax" : "bg-[#FFF1DC] text-[#9A6A00]"}`}>
                    {i.stock === 0 ? "אזל" : `נותרו ${i.stock}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

/** Shown while parts of the site are still empty: one click fills them with starter content to edit */
function StarterCard() {
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    contentCounts().then(setCounts).catch(() => setCounts(null));
  }, []);
  if (!counts) return null;
  const empty = Object.keys(counts).filter((t) => counts[t] === 0);
  if (!empty.length) return null;

  async function run() {
    setBusy(true);
    setMsg(null);
    try {
      await importStarter(empty);
      setCounts(await contentCounts());
      setMsg("נטען ✓ – עכשיו אפשר לערוך הכל, לשנות מחירים ולמחוק מה שלא צריך.");
    } catch (e) {
      setMsg("שגיאה: " + (e as Error).message);
    }
    setBusy(false);
  }

  return (
    <Card className="flex flex-col gap-3 border-gold bg-parchment">
      <h2 className="font-serif text-2xl font-bold">האתר מוצג מתוך מסד הנתונים</h2>
      <p>
        החלקים האלה עדיין ריקים ולכן לא מוצגים באתר: <b>{empty.map((t) => STARTER_LABELS[t]).join(", ")}</b>. אפשר להתחיל מאפס
        ולהוסיף בעצמך, או לטעון תוכן התחלתי ולערוך אותו.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <Btn variant="gold" onClick={run} disabled={busy}>{busy ? <><Spin />טוען…</> : "טעינת תוכן התחלתי לחלקים הריקים"}</Btn>
        {msg && <span className="text-sm">{msg}</span>}
      </div>
    </Card>
  );
}
