"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-browser";
import { Btn, Card, Empty, Loading, Spin, fmtDate, inputCls, waPhone } from "./ui";

type Admin = { email: string; name: string | null };
type Profile = { id: string; email: string | null; full_name: string | null; phone: string | null; city: string | null; marketing: boolean; created_at: string };
type Item = { user_id: string; kind: string; checked_at: string | null };

const DUE_MONTHS = 42; // mezuzah / tefillin: twice in seven years

export default function Users() {
  const [admins, setAdmins] = useState<Admin[] | null>(null);
  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [orders, setOrders] = useState<Record<string, number>>({});
  const [due, setDue] = useState<Record<string, number>>({});
  const [me, setMe] = useState("");
  const [myId, setMyId] = useState("");
  const [email, setEmail] = useState("");
  const [newName, setNewName] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [nameDraft, setNameDraft] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState("");

  const load = useCallback(async () => {
    const sb = supabase();
    const [{ data: a }, { data: p }, { data: r }, { data: it }, { data: u }] = await Promise.all([
      sb.from("admins").select("email,name").order("email"),
      sb.from("profiles").select("*").order("created_at", { ascending: false }),
      sb.from("requests").select("user_id").not("user_id", "is", null),
      sb.from("my_items").select("user_id,kind,checked_at"),
      sb.auth.getUser(),
    ]);
    setAdmins((a as Admin[]) ?? []);
    setProfiles((p as Profile[]) ?? []);
    const oc: Record<string, number> = {};
    for (const x of (r as { user_id: string }[]) ?? []) oc[x.user_id] = (oc[x.user_id] ?? 0) + 1;
    setOrders(oc);
    const limit = new Date();
    limit.setMonth(limit.getMonth() - DUE_MONTHS);
    const dc: Record<string, number> = {};
    for (const x of (it as Item[]) ?? [])
      if (["mezuzah", "tefillin"].includes(x.kind) && (!x.checked_at || new Date(x.checked_at) < limit)) dc[x.user_id] = (dc[x.user_id] ?? 0) + 1;
    setDue(dc);
    setMe(u.user?.email?.toLowerCase() ?? "");
    setMyId(u.user?.id ?? "");
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  /** display name: profile name → name given in the admins list → email */
  const nameOf = (mail: string) => profiles?.find((p) => (p.email ?? "").toLowerCase() === mail)?.full_name || admins?.find((a) => a.email === mail)?.name || "";

  async function saveName(mail: string) {
    const n = nameDraft.trim();
    if (!n) return;
    const sb = supabase();
    await sb.from("admins").update({ name: n }).eq("email", mail);
    const prof = profiles?.find((p) => p.email === mail);
    if (prof) await sb.from("profiles").update({ full_name: n }).eq("id", prof.id);
    setEditing(null);
    load();
  }

  async function addAdmin(e?: React.FormEvent, value = email, name = newName) {
    e?.preventDefault();
    const clean = value.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(clean)) return setMsg({ ok: false, text: "כתובת אימייל לא תקינה" });
    setBusy(true);
    const { error } = await supabase().from("admins").insert({ email: clean, name: name.trim() || profiles?.find((p) => p.email === clean)?.full_name || null });
    setBusy(false);
    if (error) return setMsg({ ok: false, text: error.code === "23505" ? "המייל הזה כבר מנהל." : error.message });
    setEmail("");
    setNewName("");
    const who = name.trim() || clean;
    setMsg({
      ok: true,
      text: profiles?.some((p) => p.email === clean)
        ? `${who} הוא עכשיו מנהל ✓ – בכניסה הבאה ל־/admin תהיה לו גישה.`
        : `${who} נוסף כמנהל ✓ – עכשיו הוא צריך להירשם לאתר עם המייל ${clean} (בעמוד "האזור האישי"), ואז להיכנס ל־/admin.`,
    });
    load();
  }

  async function removeAdmin(a: string) {
    if (a === me && !confirm("זה המייל שלך – אחרי ההסרה לא תוכל להיכנס לאזור הניהול. להמשיך?")) return;
    if (a !== me && !confirm(`להסיר את ${nameOf(a) || a} מהמנהלים?`)) return;
    const { error } = await supabase().from("admins").delete().eq("email", a);
    if (error) return setMsg({ ok: false, text: error.message.includes("האחרון") ? "אי אפשר להסיר את המנהל האחרון." : error.message });
    if (a === me) return location.reload();
    load();
  }

  function exportCsv(onlyMarketing: boolean) {
    const rows = (profiles ?? []).filter((p) => !onlyMarketing || p.marketing);
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const head = ["שם", "טלפון", "אימייל", "עיר", "מאשר/ת עדכונים", "נרשם/ה", "פניות"];
    const lines = rows.map((p) => [p.full_name, p.phone, p.email, p.city, p.marketing ? "כן" : "לא", p.created_at.slice(0, 10), orders[p.id] ?? 0].map(esc).join(","));
    const blob = new Blob(["﻿" + [head.map(esc).join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `לקוחות-רשומים-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  const shown = (profiles ?? []).filter((p) => !q || [p.full_name, p.email, p.phone, p.city].join(" ").includes(q.trim()));
  const norm = (e: string | null | undefined) => (e ?? "").trim().toLowerCase();
  const adminSet = new Set((admins ?? []).map((a) => norm(a.email)));
  /** is this registered customer an admin? (by email, or it's the logged-in admin himself) */
  const isAdmin = (p: Profile) => adminSet.has(norm(p.email)) || p.id === myId;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-serif text-[28px] font-bold leading-tight md:text-4xl">משתמשים והרשאות</h1>

      {/* ---- admins */}
      <Card className="flex flex-col gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold">מנהלים</h2>
          <p className="text-sm text-muted">מי שמופיע כאן יכול להיכנס לאזור הניהול ולשנות הכל. הוסף רק אנשים שאתה סומך עליהם.</p>
        </div>
        {admins === null ? (
          <Loading rows={2} />
        ) : (
          <ul className="divide-y divide-line rounded-lg border border-line">
            {admins.map((a) => (
              <li key={a.email} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ink font-serif text-lg font-bold text-gold-light">{(nameOf(a.email) || a.email)[0].toUpperCase()}</span>
                {editing === a.email ? (
                  <form onSubmit={(e) => { e.preventDefault(); saveName(a.email); }} className="flex flex-1 items-center gap-2">
                    <input autoFocus className={`${inputCls} max-w-xs`} value={nameDraft} placeholder="שם המנהל" onChange={(e) => setNameDraft(e.target.value)} />
                    <Btn type="submit">שמירה</Btn>
                    <button type="button" className="text-sm text-muted" onClick={() => setEditing(null)}>ביטול</button>
                  </form>
                ) : (
                  <span className="min-w-0 flex-1">
                    {nameOf(a.email) ? (
                      <span className="block font-serif text-lg font-bold">{nameOf(a.email)}</span>
                    ) : (
                      <span className="block text-sm italic text-muted">בלי שם</span>
                    )}
                    <span dir="ltr" className="block truncate text-right text-xs text-muted">{a.email}</span>
                  </span>
                )}
                {editing !== a.email && (
                  <button className="text-sm font-semibold text-gold" onClick={() => { setEditing(a.email); setNameDraft(nameOf(a.email)); }}>
                    {nameOf(a.email) ? "שינוי שם" : "+ הוספת שם"}
                  </button>
                )}
                {a.email === me && <span className="rounded-full bg-parchment px-3 py-0.5 text-xs font-bold text-gold">זה אתה</span>}
                {!profiles?.some((p) => p.email === a.email) && <span className="rounded-full bg-scroll px-3 py-0.5 text-xs text-muted">עוד לא נרשם</span>}
                <button disabled={admins.length <= 1} onClick={() => removeAdmin(a.email)} className="text-sm text-wax disabled:opacity-30" title={admins.length <= 1 ? "חייב להישאר לפחות מנהל אחד" : ""}>
                  הסרה
                </button>
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={addAdmin} className="flex flex-wrap items-end gap-3">
          <label className="flex min-w-48 flex-col gap-1 text-sm font-semibold">
            שם
            <input className={inputCls} placeholder="למשל: יוסי" value={newName} onChange={(e) => setNewName(e.target.value)} />
          </label>
          <label className="flex min-w-64 flex-1 flex-col gap-1 text-sm font-semibold">
            אימייל
            <input className={inputCls} dir="ltr" type="email" placeholder="name@gmail.com" value={email} onChange={(e) => { setEmail(e.target.value); setMsg(null); }} />
          </label>
          <Btn type="submit" disabled={busy}>{busy ? <><Spin />מוסיף…</> : "+ הוספת מנהל"}</Btn>
        </form>
        {msg && <p className={`animate-fade-up rounded-md p-3 text-sm ${msg.ok ? "bg-[#E3F2E8] text-[#1F7A45]" : "bg-[#FBEAE7] text-wax"}`}>{msg.text}</p>}
      </Card>

      {/* ---- registered customers */}
      <Card className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-bold">לקוחות רשומים {profiles && <span className="text-gold">· {profiles.length}</span>}</h2>
            <p className="text-sm text-muted">לקוחות שנרשמו באתר. &quot;לבדיקה&quot; = מזוזות/תפילין שרשמו אצלם ושלא נבדקו 3.5 שנים – הזדמנות טובה להציע בדיקה.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Btn variant="outline" onClick={() => exportCsv(true)}>ייצוא – מאשרי עדכונים</Btn>
            <Btn variant="outline" onClick={() => exportCsv(false)}>ייצוא – כולם</Btn>
          </div>
        </div>
        <input className={`${inputCls} max-w-sm`} placeholder="חיפוש לפי שם, טלפון, מייל, עיר…" value={q} onChange={(e) => setQ(e.target.value)} />
        {profiles === null ? (
          <Loading rows={4} />
        ) : profiles.length === 0 ? (
          <Empty>עדיין אין לקוחות רשומים. ההרשמה נמצאת באתר בעמוד &quot;האזור האישי&quot; (אייקון הדמות בראש האתר).</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="rtable w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-line text-right text-muted">
                  <th className="py-2 font-semibold">לקוח/ה</th>
                  <th className="font-semibold">טלפון</th>
                  <th className="font-semibold">נרשם/ה</th>
                  <th className="font-semibold">פניות</th>
                  <th className="font-semibold">לבדיקה</th>
                  <th className="font-semibold">עדכונים</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {shown.map((p) => (
                  <tr key={p.id} className="border-b border-line/60 hover:bg-page">
                    <td className="rt-main py-3">
                      <p className="font-semibold">{p.full_name || "—"} {p.city && <span className="font-normal text-muted">· {p.city}</span>}</p>
                      <p dir="ltr" className="text-right text-xs text-muted">{p.email}</p>
                    </td>
                    <td data-label="טלפון" className="text-right">
                      {p.phone ? (
                        <a href={`https://wa.me/${waPhone(p.phone)}`} dir="ltr" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#128C7E] hover:underline">{p.phone}</a>
                      ) : "—"}
                    </td>
                    <td data-label="נרשם/ה">{fmtDate(p.created_at)}</td>
                    <td data-label="פניות">
                      {orders[p.id] ? (
                        <a href={`#/customers/${encodeURIComponent((p.phone ?? "").replace(/\D/g, "").slice(-9))}`} className="font-bold text-gold hover:underline">{orders[p.id]}</a>
                      ) : 0}
                    </td>
                    <td data-label="לבדיקה">{due[p.id] ? <span className="rounded-full bg-wax px-2.5 py-0.5 text-xs font-bold text-white">{due[p.id]}</span> : "—"}</td>
                    <td data-label="עדכונים">{p.marketing ? "✓" : "—"}</td>
                    <td className="text-left">
                      {p.email && !isAdmin(p) && (
                        <button
                          className="text-xs font-semibold text-muted hover:text-ink"
                          onClick={() => confirm(`להפוך את ${p.full_name || p.email} למנהל עם גישה מלאה?`) && addAdmin(undefined, p.email!, p.full_name ?? "")}
                        >
                          הפוך למנהל
                        </button>
                      )}
                      {isAdmin(p) && <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-bold text-gold-light">מנהל{p.id === myId ? " · אתה" : ""}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
