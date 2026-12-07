"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-browser";
import { formatPrice, lines, waLink } from "@/lib/site";
import type { Product } from "@/lib/catalog";
import { useMember } from "@/components/member";
import { useSettings } from "@/components/providers";
import ProductCard from "@/components/ProductCard";
import { InkLoader, Skeleton } from "@/components/Loader";
import { Ornament } from "@/components/ui";

const input = "w-full rounded-md border border-line bg-page px-4 py-3 text-[17px] outline-none transition-colors focus:border-gold";

const STEPS = [
  ["new", "הבקשה התקבלה"],
  ["talking", "בשיחה"],
  ["awaiting_payment", "ממתין לתשלום"],
  ["paid", "שולם"],
  ["in_work", "בעבודה"],
  ["delivered", "נמסר"],
] as const;

/** how often each kind should be checked (months) – mezuzah/tefillin: twice in seven years */
const CHECK_EVERY: Record<string, number> = { mezuzah: 42, tefillin: 42, megillah: 0, other: 0 };
const KIND_LABEL: Record<string, string> = { mezuzah: "מזוזה", tefillin: "תפילין", megillah: "מגילה", other: "אחר" };

function errorText(msg: string) {
  const m = msg.toLowerCase();
  if (m.includes("invalid login")) return "האימייל או הסיסמה לא נכונים.";
  if (m.includes("already registered") || m.includes("already been registered")) return "כבר יש חשבון עם האימייל הזה – אפשר להתחבר או לאפס סיסמה.";
  if (m.includes("email not confirmed")) return "צריך לאשר את האימייל – חפשו אצלכם מייל מאיתנו (גם בספאם).";
  if (m.includes("password should be")) return "הסיסמה קצרה מדי – לפחות 8 תווים.";
  if (m.includes("signups not allowed") || m.includes("signup is disabled")) return "ההרשמה סגורה כרגע. אפשר לפנות אליי בוואטסאפ.";
  if (m.includes("rate limit")) return "נשלחו יותר מדי בקשות. נסו שוב בעוד כמה דקות.";
  return msg;
}

function PasswordField({ value, onChange, autoComplete }: { value: string; onChange: (v: string) => void; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input className={`${input} pl-20`} type={show ? "text" : "password"} dir="ltr" required minLength={8} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} />
      <button type="button" aria-pressed={show} onClick={() => setShow((x) => !x)} className="absolute left-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-sm font-semibold text-gold hover:bg-parchment">
        {show ? "הסתר" : "הצג"}<span className="sr-only"> סיסמה</span>{!show && <span aria-hidden="true"> 👁</span>}
      </button>
      {/[֐-׿]/.test(value) && <p className="mt-1 text-xs text-wax">יש בסיסמה אותיות בעברית – אולי המקלדת בשפה הלא נכונה? (Alt+Shift)</p>}
    </div>
  );
}

export default function AccountView({ products }: { products: Product[] }) {
  const m = useMember();
  const [recovery, setRecovery] = useState(false);

  useEffect(() => {
    const { data } = supabase().auth.onAuthStateChange((e) => {
      if (e === "PASSWORD_RECOVERY") setRecovery(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  if (m.session === undefined) return <InkLoader label="טוען את האזור האישי…" />;
  if (recovery && m.session) return <NewPassword onDone={() => setRecovery(false)} />;
  if (!m.session) return <Auth />;
  return <Dashboard products={products} />;
}

// ---------------------------------------------------------------- register / login

function Auth() {
  const s = useSettings();
  const [mode, setMode] = useState<"register" | "login" | "forgot">("register");
  const [f, setF] = useState({ name: "", phone: "", email: "", password: "", marketing: false });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f, v: string | boolean) => setF((x) => ({ ...x, [k]: v }));
  const discount = Number(s.memberDiscount) || 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const sb = supabase();
    const email = f.email.trim().toLowerCase();
    if (mode === "register") {
      const { data, error } = await sb.auth.signUp({
        email,
        password: f.password,
        options: { data: { full_name: f.name.trim(), phone: f.phone.trim() }, emailRedirectTo: `${location.origin}/account` },
      });
      if (error) setMsg({ ok: false, text: errorText(error.message) });
      else if (!data.session) setMsg({ ok: true, text: `נרשמתם! שלחנו מייל אישור ל־${email}. לחצו על הקישור במייל – ותחזרו לכאן מחוברים.` });
      else if (f.marketing) await sb.from("profiles").update({ marketing: true }).eq("id", data.session.user.id);
    } else if (mode === "login") {
      const { error } = await sb.auth.signInWithPassword({ email, password: f.password });
      if (error) setMsg({ ok: false, text: errorText(error.message) });
    } else {
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/account` });
      setMsg(error ? { ok: false, text: errorText(error.message) } : { ok: true, text: "שלחנו מייל עם קישור לבחירת סיסמה חדשה." });
    }
    setBusy(false);
  }

  const tab = (k: typeof mode, label: string) => (
    <button
      type="button"
      onClick={() => {
        setMode(k);
        setMsg(null);
      }}
      className={`flex-1 rounded-md py-2.5 font-bold transition-colors ${mode === k ? "bg-ink text-parchment shadow" : "text-muted hover:text-ink"}`}
    >
      {label}
    </button>
  );

  return (
    <div className="container-site grid items-start gap-12 py-14 lg:grid-cols-[1fr_480px]">
      <div className="animate-fade-up flex flex-col gap-6">
        <span className="flex items-center gap-3 text-sm font-semibold tracking-[0.15em] text-gold"><span className="h-px w-10 bg-gold" />מועדון הלקוחות</span>
        <h2 className="font-serif text-4xl font-bold md:text-5xl">למה כדאי להירשם?</h2>
        <p className="text-xl leading-9 text-muted">ההרשמה חינם ולוקחת חצי דקה. מה מקבלים:</p>
        <ul className="flex flex-col gap-4">
          {discount > 0 && (
            <li className="flex items-start gap-4 rounded-xl border-[1.5px] border-gold bg-parchment p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold font-bold text-white">%</span>
              <span className="pt-1.5 text-lg font-bold">{discount}% הנחה על כל הזמנה ללקוחות רשומים</span>
            </li>
          )}
          {lines(s.memberPerks).map((p, i) => (
            <li key={p} className="animate-fade-up flex items-start gap-4" style={{ animationDelay: `${150 + i * 90}ms` }}>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold font-stam text-xl text-gold">{"אבגדהוז"[i]}</span>
              <span className="pt-1.5 text-lg">{p}</span>
            </li>
          ))}
        </ul>
      </div>

      <form onSubmit={submit} className="animate-fade-up flex flex-col gap-4 rounded-2xl border border-line bg-white p-8 shadow-[0_30px_60px_-35px_rgba(30,26,22,.5)] [animation-delay:.1s]">
        <div className="flex gap-1 rounded-lg bg-parchment p-1">
          {tab("register", "הרשמה")}
          {tab("login", "כניסה")}
        </div>
        <h1 className="mt-2 font-serif text-3xl font-bold">
          {mode === "register" ? "פתיחת חשבון" : mode === "login" ? "ברוכים השבים" : "איפוס סיסמה"}
        </h1>
        {mode === "register" && (
          <>
            <label className="flex flex-col gap-1.5 text-sm font-semibold">שם מלא<input className={input} required value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" /></label>
            <label className="flex flex-col gap-1.5 text-sm font-semibold">טלפון<input className={`${input} text-right`} dir="ltr" type="tel" required value={f.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" /></label>
          </>
        )}
        <label className="flex flex-col gap-1.5 text-sm font-semibold">אימייל<input className={input} dir="ltr" type="email" required value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" /></label>
        {mode !== "forgot" && (
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            סיסמה {mode === "register" && <span className="font-normal text-muted">(לפחות 8 תווים)</span>}
            <PasswordField value={f.password} onChange={(v) => set("password", v)} autoComplete={mode === "register" ? "new-password" : "current-password"} />
          </label>
        )}
        {mode === "register" && (
          <label className="flex items-center gap-2.5 text-sm">
            <input type="checkbox" checked={f.marketing} onChange={(e) => set("marketing", e.target.checked)} className="h-5 w-5 shrink-0 accent-[var(--color-gold)]" />
            אשמח לקבל עדכונים על מוצרים ומבצעים
          </label>
        )}
        <button disabled={busy} className="shine mt-1 rounded-md bg-ink py-3.5 text-lg font-bold text-parchment transition-colors hover:bg-black disabled:opacity-60">
          {busy ? <span className="inline-flex items-center gap-2"><span className="spinner" />רגע…</span> : mode === "register" ? "יצירת חשבון" : mode === "login" ? "כניסה" : "שליחת קישור לאיפוס"}
        </button>
        {mode === "login" && <button type="button" onClick={() => { setMode("forgot"); setMsg(null); }} className="text-sm font-semibold text-gold">שכחתי סיסמה</button>}
        {mode === "forgot" && <button type="button" onClick={() => { setMode("login"); setMsg(null); }} className="text-sm font-semibold text-gold">→ חזרה לכניסה</button>}
        {msg && <p role="status" className={`animate-fade-up rounded-md p-3 text-sm ${msg.ok ? "bg-[#E3F2E8] text-[#1F7A45]" : "bg-[#FBEAE7] text-wax"}`}>{msg.text}</p>}
        {mode === "register" && (
          <p className="text-xs text-muted">
            בהרשמה אתם מסכימים ל<Link href="/terms" className="underline">תקנון</Link>. הפרטים משמשים רק ליצירת קשר לגבי ההזמנות שלכם.
          </p>
        )}
      </form>
    </div>
  );
}

function NewPassword({ onDone }: { onDone: () => void }) {
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const { error } = await supabase().auth.updateUser({ password: pw });
        if (error) setMsg(errorText(error.message));
        else onDone();
      }}
      className="mx-auto my-16 flex max-w-md flex-col gap-4 rounded-2xl border border-line bg-white p-8 shadow-xl"
    >
      <h1 className="font-serif text-3xl font-bold">בחירת סיסמה חדשה</h1>
      <PasswordField value={pw} onChange={setPw} autoComplete="new-password" />
      <button className="rounded-md bg-ink py-3.5 font-bold text-parchment">שמירה</button>
      {msg && <p className="text-sm text-wax">{msg}</p>}
    </form>
  );
}

// ---------------------------------------------------------------- dashboard

type Req = { id: number; created_at: string; kind: string; status: string; summary: string | null; amount: number | null; items: { title: string; options: string; qty: number }[] | null };
type Item = { id: number; kind: string; label: string; checked_at: string | null; notes: string | null };

const TABS = [
  ["overview", "סקירה"],
  ["orders", "ההזמנות שלי"],
  ["favorites", "מועדפים"],
  ["items", "המזוזות והתפילין שלי"],
  ["details", "הפרטים שלי"],
] as const;
type Tab = (typeof TABS)[number][0];

function nextCheck(it: Item) {
  const months = CHECK_EVERY[it.kind] ?? 0;
  if (!months || !it.checked_at) return null;
  const d = new Date(it.checked_at);
  d.setMonth(d.getMonth() + months);
  return d;
}

function Dashboard({ products }: { products: Product[] }) {
  const m = useMember();
  const s = useSettings();
  const [tab, setTab] = useState<Tab>("overview");
  const [reqs, setReqs] = useState<Req[] | null>(null);
  const [items, setItems] = useState<Item[] | null>(null);

  useEffect(() => {
    const h = location.hash.slice(1) as Tab;
    if (TABS.some(([k]) => k === h)) setTab(h);
  }, []);
  const go = (t: Tab) => {
    setTab(t);
    history.replaceState(null, "", `#${t}`);
  };

  const loadItems = useCallback(async () => {
    const { data } = await supabase().from("my_items").select("*").order("created_at");
    setItems((data as Item[]) ?? []);
  }, []);
  useEffect(() => {
    supabase()
      .from("requests")
      .select("id,created_at,kind,status,summary,amount,items")
      .order("created_at", { ascending: false })
      .then(({ data }) => setReqs((data as Req[]) ?? []));
    loadItems();
  }, [loadItems]);

  const favs = products.filter((p) => m.favorites.has(p.slug));
  const due = (items ?? []).filter((it) => {
    const d = nextCheck(it);
    return d && d.getTime() - Date.now() < 1000 * 60 * 60 * 24 * 60;
  });
  const open = (reqs ?? []).filter((r) => !["delivered", "cancelled"].includes(r.status));
  const first = (m.profile?.full_name || "").trim().split(" ")[0];

  return (
    <div className="container-site py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="animate-fade-up">
          <p className="text-sm font-semibold text-gold">האזור האישי</p>
          <h1 className="font-serif text-4xl font-black md:text-5xl">שלום{first ? ` ${first}` : ""} 👋</h1>
          <p dir="ltr" className="text-right text-sm text-muted">{m.session?.user.email}</p>
        </div>
        <button onClick={m.signOut} className="text-sm font-semibold text-muted hover:text-ink">יציאה מהחשבון</button>
      </div>

      {m.profile && !m.profile.full_name?.trim() && <NameNudge />}

      <nav className="mb-8 flex gap-1 overflow-x-auto rounded-xl bg-parchment p-1.5" aria-label="אזור אישי">
        {TABS.map(([k, l]) => (
          <button
            key={k}
            onClick={() => go(k)}
            aria-current={tab === k ? "page" : undefined}
            className={`relative whitespace-nowrap rounded-lg px-5 py-2.5 font-semibold transition-all ${tab === k ? "bg-white text-ink shadow" : "text-muted hover:text-ink"}`}
          >
            {l}
            {k === "items" && due.length > 0 && <span className="mr-2 rounded-full bg-wax px-2 text-xs text-white">{due.length}</span>}
            {k === "favorites" && m.favorites.size > 0 && <span className="mr-2 text-xs text-gold">{m.favorites.size}</span>}
          </button>
        ))}
      </nav>

      <div key={tab} className="animate-[page-in_0.4s_ease_both]">
        {tab === "overview" && (
          <div className="grid gap-5 md:grid-cols-3">
            <StatCard n={reqs === null ? null : open.length} label="פניות פתוחות" onClick={() => go("orders")} />
            <StatCard n={m.favorites.size} label="מוצרים במועדפים" onClick={() => go("favorites")} />
            <StatCard n={items === null ? null : due.length} label="פריטים שהגיע זמן לבדוק" warn={due.length > 0} onClick={() => go("items")} />
            {Number(s.memberDiscount) > 0 && (
              <div className="paper rounded-2xl border-[1.5px] border-gold bg-parchment p-6 md:col-span-3">
                <p className="font-serif text-2xl font-bold">{s.memberDiscount}% הנחה על כל הזמנה – כי אתם רשומים 🎉</p>
                <p className="text-muted">ההנחה מצורפת אוטומטית לכל בקשה שתשלחו כשאתם מחוברים.</p>
              </div>
            )}
            {!m.profile?.phone && (
              <div className="rounded-2xl bg-ink p-6 text-parchment md:col-span-3">
                <p className="font-serif text-xl font-bold">השלימו את הפרטים שלכם</p>
                <p className="text-gold-light">כך הטפסים יתמלאו לבד בהזמנה הבאה.</p>
                <button onClick={() => go("details")} className="mt-3 rounded-md bg-gold px-5 py-2 font-bold text-white">להשלמת הפרטים</button>
              </div>
            )}
          </div>
        )}

        {tab === "orders" && <Orders reqs={reqs} />}

        {tab === "favorites" &&
          (favs.length ? (
            <div className="stagger grid grid-cols-2 gap-4 md:gap-7 lg:grid-cols-4">
              {favs.map((p) => (
                <ProductCard key={p.slug} p={p} />
              ))}
            </div>
          ) : (
            <EmptyBox title="עדיין אין מועדפים" text="לוחצים על ה־♡ בכרטיס של מוצר בחנות – והוא נשמר כאן." cta={["לחנות", "/shop"]} />
          ))}

        {tab === "items" && <MyItems items={items} reload={loadItems} waText={(t) => waLink(s, t)} />}

        {tab === "details" && <Details key={m.profile?.id ?? "loading"} />}
      </div>
    </div>
  );
}

function StatCard({ n, label, onClick, warn }: { n: number | null; label: string; onClick: () => void; warn?: boolean }) {
  return (
    <button onClick={onClick} className={`group flex flex-col items-start gap-1 rounded-2xl border bg-white p-6 text-start transition-all hover:-translate-y-1 hover:shadow-lg ${warn ? "border-wax" : "border-line"}`}>
      {n === null ? <Skeleton className="h-12 w-16" /> : <span className={`font-serif text-5xl font-black ${warn ? "text-wax" : "text-gold"}`}>{n}</span>}
      <span className="text-muted">{label}</span>
      <span className="mt-2 text-sm font-bold opacity-0 transition-opacity group-hover:opacity-100">לצפייה ←</span>
    </button>
  );
}

function EmptyBox({ title, text, cta }: { title: string; text: string; cta?: [string, string] }) {
  return (
    <div className="paper flex flex-col items-center gap-3 rounded-2xl border border-dashed border-gold/50 bg-parchment px-6 py-14 text-center">
      <span className="font-stam text-6xl text-gold/50" aria-hidden="true">ס</span>
      <h3 className="font-serif text-2xl font-bold">{title}</h3>
      <p className="max-w-md text-muted">{text}</p>
      {cta && <Link href={cta[1]} className="mt-2 rounded-md bg-ink px-6 py-3 font-bold text-parchment">{cta[0]}</Link>}
    </div>
  );
}

function Orders({ reqs }: { reqs: Req[] | null }) {
  if (reqs === null)
    return (
      <div className="flex flex-col gap-4">
        {[0, 1, 2].map((i) => <Skeleton key={i} className="h-32 w-full rounded-2xl" />)}
      </div>
    );
  if (!reqs.length) return <EmptyBox title="עדיין אין הזמנות" text="כל בקשה שתשלחו כשאתם מחוברים תופיע כאן, עם הסטטוס שלה." cta={["לחנות", "/shop"]} />;
  return (
    <div className="flex flex-col gap-4">
      {reqs.map((r, i) => {
        const step = STEPS.findIndex(([k]) => k === r.status);
        return (
          <article key={r.id} className="animate-fade-up rounded-2xl border border-line bg-white p-6" style={{ animationDelay: `${i * 70}ms` }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif text-xl font-bold">פנייה #{r.id}</h3>
              <span className="text-sm text-muted">{new Date(r.created_at).toLocaleDateString("he-IL")}</span>
            </div>
            {r.items?.length ? (
              <ul className="mt-2 text-sm">
                {r.items.map((it, j) => (
                  <li key={j}>• {it.title} {it.options && <span className="text-muted">– {it.options}</span>} × {it.qty}</li>
                ))}
              </ul>
            ) : (
              r.summary && <p className="mt-2 text-sm text-muted">{r.summary}</p>
            )}
            {r.amount ? <p className="mt-1 font-bold">{formatPrice(r.amount)}</p> : null}
            {r.status === "cancelled" ? (
              <p className="mt-4 text-sm font-semibold text-wax">הפנייה בוטלה</p>
            ) : (
              <ol className="mt-5 grid grid-cols-6 gap-1" aria-label="סטטוס">
                {STEPS.map(([k, l], j) => (
                  <li key={k} className="flex flex-col items-center gap-1.5 text-center">
                    <span className={`h-1.5 w-full rounded-full transition-colors duration-700 ${j <= step ? "bg-gold" : "bg-line"}`} />
                    <span className={`hidden text-xs md:block ${j === step ? "font-bold text-ink" : "text-muted"}`}>{l}</span>
                  </li>
                ))}
              </ol>
            )}
            {step >= 0 && r.status !== "cancelled" && <p className="mt-2 text-sm font-semibold text-gold md:hidden">{STEPS[step][1]}</p>}
          </article>
        );
      })}
    </div>
  );
}

function MyItems({ items, reload, waText }: { items: Item[] | null; reload: () => void; waText: (t: string) => string }) {
  const m = useMember();
  const [f, setF] = useState({ kind: "mezuzah", label: "", checked_at: "", notes: "" });
  const [busy, setBusy] = useState(false);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!f.label.trim()) return;
    setBusy(true);
    await supabase().from("my_items").insert({ user_id: m.session!.user.id, kind: f.kind, label: f.label.trim(), checked_at: f.checked_at || null, notes: f.notes || null });
    setF({ ...f, label: "", notes: "" });
    setBusy(false);
    reload();
  }
  async function checkedToday(id: number) {
    await supabase().from("my_items").update({ checked_at: new Date().toISOString().slice(0, 10) }).eq("id", id);
    reload();
  }
  async function remove(id: number) {
    if (!confirm("למחוק את הפריט מהרשימה?")) return;
    await supabase().from("my_items").delete().eq("id", id);
    reload();
  }

  const due = (items ?? []).filter((it) => {
    const d = nextCheck(it);
    return d && d.getTime() < Date.now() + 1000 * 60 * 60 * 24 * 60;
  });

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="flex flex-col gap-4">
        <p className="text-muted">
          רשמו כאן את המזוזות והתפילין שבבית ומתי נבדקו לאחרונה – ונציג לכם מתי הגיע הזמן לבדיקה הבאה (מזוזות ותפילין: פעמיים בשבע שנים).
        </p>
        {due.length > 0 && (
          <div className="animate-fade-up flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-wax/10 p-5 ring-1 ring-wax/40">
            <p className="font-semibold">⏰ הגיע הזמן לבדוק {due.length} {due.length === 1 ? "פריט" : "פריטים"}: {due.map((d) => d.label).join(", ")}</p>
            <a href={waText(`שלום מור, אשמח לתאם בדיקה ל: ${due.map((d) => `${KIND_LABEL[d.kind]} – ${d.label}`).join(", ")}`)} target="_blank" rel="noopener noreferrer" className="rounded-md bg-wax px-5 py-2.5 font-bold text-white">
              תיאום בדיקה בוואטסאפ
            </a>
          </div>
        )}
        {items === null ? (
          [0, 1, 2].map((i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)
        ) : items.length === 0 ? (
          <EmptyBox title="הרשימה ריקה" text="הוסיפו את הפריט הראשון בטופס – למשל: מזוזה, דלת כניסה." />
        ) : (
          <ul className="flex flex-col gap-3">
            {items.map((it, i) => {
              const d = nextCheck(it);
              const late = d && d.getTime() < Date.now();
              const soon = d && !late && d.getTime() < Date.now() + 1000 * 60 * 60 * 24 * 60;
              return (
                <li key={it.id} className="animate-fade-up flex flex-wrap items-center gap-4 rounded-xl border border-line bg-white p-4" style={{ animationDelay: `${i * 50}ms` }}>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-parchment font-stam text-2xl text-gold">{KIND_LABEL[it.kind][0]}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{KIND_LABEL[it.kind]} · {it.label}</p>
                    <p className="text-sm text-muted">
                      {it.checked_at ? `נבדק ב־${new Date(it.checked_at).toLocaleDateString("he-IL")}` : "לא ידוע מתי נבדק"}
                      {d && <> · בדיקה הבאה: <b className={late ? "text-wax" : soon ? "text-gold" : ""}>{d.toLocaleDateString("he-IL", { month: "long", year: "numeric" })}</b></>}
                      {it.notes && ` · ${it.notes}`}
                    </p>
                  </div>
                  {(late || !it.checked_at) && CHECK_EVERY[it.kind] > 0 && <span className="rounded-full bg-wax px-3 py-1 text-xs font-bold text-white">לבדיקה</span>}
                  <button onClick={() => checkedToday(it.id)} className="text-sm font-semibold text-gold">נבדק היום ✓</button>
                  <button onClick={() => remove(it.id)} className="text-sm text-muted hover:text-wax">מחיקה</button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <form onSubmit={add} className="flex h-fit flex-col gap-3 rounded-2xl border border-line bg-white p-6 lg:sticky lg:top-28">
        <h3 className="font-serif text-xl font-bold">הוספת פריט</h3>
        <select className={input} value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}>
          {Object.entries(KIND_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <input className={input} required placeholder={f.kind === "tefillin" ? "למשל: התפילין של אבא" : "למשל: דלת כניסה"} value={f.label} onChange={(e) => setF({ ...f, label: e.target.value })} />
        <label className="flex flex-col gap-1 text-sm font-semibold">
          מתי נבדק לאחרונה?
          <input type="date" className={input} value={f.checked_at} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setF({ ...f, checked_at: e.target.value })} />
        </label>
        <input className={input} placeholder="הערות (לא חובה)" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} />
        <button disabled={busy} className="rounded-md bg-ink py-3 font-bold text-parchment disabled:opacity-60">{busy ? <span className="inline-flex items-center gap-2"><span className="spinner" />שומר…</span> : "הוספה"}</button>
      </form>
    </div>
  );
}

function Details() {
  const m = useMember();
  const [f, setF] = useState({
    full_name: m.profile?.full_name ?? "",
    phone: m.profile?.phone ?? "",
    city: m.profile?.city ?? "",
    address: m.profile?.address ?? "",
    marketing: m.profile?.marketing ?? false,
  });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const err = await m.saveProfile(f);
        setBusy(false);
        setMsg(err ? { ok: false, text: err } : { ok: true, text: "הפרטים נשמרו ✓" });
      }}
      className="flex max-w-2xl flex-col gap-4 rounded-2xl border border-line bg-white p-8"
    >
      <p className="text-sm text-muted">אימייל: <b dir="ltr">{m.session?.user.email}</b></p>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-semibold">שם מלא<input className={input} value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} /></label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">טלפון<input className={`${input} text-right`} dir="ltr" type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">עיר<input className={input} value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">כתובת למשלוח<input className={input} value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></label>
      </div>
      <label className="flex items-center gap-2.5 text-sm">
        <input type="checkbox" checked={f.marketing} onChange={(e) => setF({ ...f, marketing: e.target.checked })} className="h-5 w-5 shrink-0 accent-[var(--color-gold)]" />
        אשמח לקבל עדכונים על מוצרים ומבצעים
      </label>
      <div className="flex items-center gap-4">
        <button disabled={busy} className="rounded-md bg-ink px-8 py-3 font-bold text-parchment disabled:opacity-60">{busy ? <span className="inline-flex items-center gap-2"><span className="spinner" />שומר…</span> : "שמירה"}</button>
        {msg && <span className={`animate-fade-up text-sm ${msg.ok ? "text-[#1F7A45]" : "text-wax"}`}>{msg.text}</span>}
      </div>
      <Ornament className="!mx-0 my-2" />
      <ChangePassword />
    </form>
  );
}

function ChangePassword() {
  const [open, setOpen] = useState(false);
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="w-fit text-sm font-semibold text-gold">שינוי סיסמה</button>;
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-semibold">סיסמה חדשה</span>
      <PasswordField value={pw} onChange={setPw} autoComplete="new-password" />
      <button
        type="button"
        onClick={async () => {
          if (pw.length < 8) return setMsg("לפחות 8 תווים");
          const { error } = await supabase().auth.updateUser({ password: pw });
          setMsg(error ? errorText(error.message) : "הסיסמה עודכנה ✓");
          if (!error) setPw("");
        }}
        className="w-fit rounded-md border-[1.5px] border-ink px-5 py-2 text-sm font-bold"
      >
        עדכון סיסמה
      </button>
      {msg && <span className="text-sm">{msg}</span>}
    </div>
  );
}

/** Shown when the account has no name yet */
function NameNudge() {
  const m = useMember();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!name.trim()) return;
        setBusy(true);
        await m.saveProfile({ full_name: name.trim() });
        setBusy(false);
      }}
      className="animate-fade-up mb-8 flex flex-wrap items-end gap-3 rounded-2xl border-[1.5px] border-gold bg-parchment p-5"
    >
      <label className="flex min-w-60 flex-1 flex-col gap-1.5 font-semibold">
        איך לקרוא לכם? השם יוצג במקום האימייל
        <input className={input} autoFocus value={name} placeholder="השם שלכם" onChange={(e) => setName(e.target.value)} />
      </label>
      <button disabled={busy} className="rounded-md bg-ink px-6 py-3 font-bold text-parchment disabled:opacity-60">{busy ? "שומר…" : "שמירה"}</button>
    </form>
  );
}
