"use client";

import { InkLoader } from "@/components/Loader";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase-browser";
import { Logo } from "@/components/ui";
import { Btn, Field, inputCls, Spin } from "./ui";
import Dashboard from "./Dashboard";
import Requests from "./Requests";
import Products from "./Products";
import Inventory from "./Inventory";
import Articles from "./Articles";
import Customers from "./Customers";
import Reports from "./Reports";
import Content from "./Content";
import Settings from "./Settings";
import Categories from "./Categories";
import Users from "./Users";
import MyName from "./MyName";

/** bottom tab bar on phones: [hash, label, svg path] */
const TABS = [
  ["", "בית", "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"],
  ["requests", "הזמנות", "M9 5h6M9 3h6a1 1 0 0 1 1 1v1h2a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h2V4a1 1 0 0 1 1-1zM9 12h6M9 16h4"],
  ["products", "מוצרים", "M4 7l8-4 8 4-8 4zM4 7v10l8 4 8-4V7M12 11v10"],
  ["customers", "לקוחות", "M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM21 20v-1a4 4 0 0 0-3-3.9M16 4.1a3.5 3.5 0 0 1 0 6.8"],
] as const;

const NAV = [
  ["", "לוח בקרה"],
  ["requests", "הזמנות ופניות"],
  ["products", "מוצרים ומחירים"],
  ["categories", "קטגוריות"],
  ["inventory", "מלאי ועלויות"],
  ["customers", "לקוחות"],
  ["reports", "דוחות"],
  ["articles", "מאמרים"],
  ["content", "תוכן האתר"],
  ["users", "משתמשים והרשאות"],
  ["settings", "הגדרות וטקסטים"],
] as const;

function useHash() {
  const [hash, setHash] = useState("");
  useEffect(() => {
    const read = () => setHash(window.location.hash.replace(/^#\/?/, ""));
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  return hash;
}

export default function AdminApp() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [recovery, setRecovery] = useState(false);
  const [newCount, setNewCount] = useState(0);
  /** null = still checking, true/false = is this user in the admins table */
  const [admin, setAdmin] = useState<boolean | null>(null);
  const [adminErr, setAdminErr] = useState<string | null>(null);
  const hash = useHash();
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    setMenu(false);
  }, [hash]);
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menu]);

  useEffect(() => {
    if (!session) return;
    setAdmin(null);
    supabase()
      .rpc("is_admin")
      .then(({ data, error }) => {
        setAdminErr(error ? error.message : null);
        setAdmin(!error && data === true);
      });
  }, [session]);

  useEffect(() => {
    if (!session) return;
    const check = () =>
      supabase()
        .from("requests")
        .select("id", { count: "exact", head: true })
        .eq("status", "new")
        .then(({ count }) => {
          setNewCount(count ?? 0);
          document.title = count ? `(${count}) ניהול · מכון מור לסת״ם` : "ניהול · מכון מור לסת״ם";
        });
    check();
    const t = setInterval(check, 60_000);
    return () => clearInterval(t);
  }, [session, hash]);

  useEffect(() => {
    const sb = supabase();
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = sb.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  if (session === undefined) return <div className="flex min-h-screen items-center justify-center bg-parchment"><InkLoader label="טוען את אזור הניהול…" /></div>;
  if (recovery && session) return <SetPassword onDone={() => setRecovery(false)} />;
  if (!session) return <Login />;
  if (admin === null) return <div className="flex min-h-screen items-center justify-center bg-parchment"><InkLoader label="בודק הרשאות…" /></div>;
  if (!admin) return <NotAdmin email={session.user.email ?? ""} error={adminErr} />;

  const [section, id] = hash.split("/");
  const view = (() => {
    switch (section) {
      case "requests":
        return <Requests id={id} />;
      case "products":
        return <Products id={id} />;
      case "categories":
        return <Categories />;
      case "inventory":
        return <Inventory />;
      case "articles":
        return <Articles id={id} />;
      case "customers":
        return <Customers phone={id ? decodeURIComponent(id) : undefined} />;
      case "reports":
        return <Reports />;
      case "content":
        return <Content />;
      case "users":
        return <Users />;
      case "settings":
        return <Settings />;
      default:
        return <Dashboard />;
    }
  })();

  const current = NAV.find(([h]) => h === (section ?? ""))?.[1] ?? "ניהול";
  const navLinks = (onPick?: () => void) =>
    NAV.map(([h, label]) => (
      <a
        key={h}
        href={`#/${h}`}
        onClick={onPick}
        aria-current={(section ?? "") === h ? "page" : undefined}
        className={`flex items-center justify-between whitespace-nowrap rounded-lg px-4 py-2.5 font-semibold transition-colors ${
          (section ?? "") === h ? "bg-gold text-white" : "text-gold-light hover:bg-white/5"
        }`}
      >
        {label}
        {h === "requests" && newCount > 0 && <span className="mr-2 rounded-full bg-wax px-2 py-0.5 text-xs text-white">{newCount}</span>}
      </a>
    ));

  return (
    <div className="flex min-h-screen flex-col bg-page lg:flex-row">
      {/* desktop sidebar */}
      <aside className="hidden shrink-0 flex-col gap-1 bg-night p-5 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:overflow-y-auto">
        <div className="mb-6 [&_a]:text-parchment">
          <Logo light size="sm" />
        </div>
        <nav aria-label="ניהול" className="flex flex-col gap-1">{navLinks()}</nav>
        <div className="mt-auto pt-8 text-sm">
          <MyName email={session.user.email ?? ""} userId={session.user.id} />
          <div className="mt-3 flex gap-4">
            <a href="/" target="_blank" className="text-gold-light hover:text-parchment">לאתר ↗</a>
            <button className="text-[#a39a8e] hover:text-parchment" onClick={() => supabase().auth.signOut()}>יציאה</button>
          </div>
        </div>
      </aside>

      {/* phone / tablet top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 bg-night px-4 py-2.5 text-parchment shadow-lg lg:hidden">
        <button
          onClick={() => setMenu(true)}
          aria-label="פתיחת תפריט הניהול"
          aria-expanded={menu}
          className="relative flex h-11 w-11 items-center justify-center rounded-lg hover:bg-white/10"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h11" /></svg>
          {newCount > 0 && <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-wax ring-2 ring-night" />}
        </button>
        <p className="min-w-0 flex-1 truncate font-serif text-xl font-bold">{current}</p>
        <a href="/" target="_blank" aria-label="פתיחת האתר בלשונית חדשה" className="flex h-11 w-11 items-center justify-center rounded-lg text-gold-light hover:bg-white/10">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>
        </a>
      </header>

      {/* phone / tablet drawer */}
      {menu && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="תפריט ניהול">
          <button aria-label="סגירת התפריט" className="absolute inset-0 bg-black/50 animate-[page-in_0.2s_ease_both]" onClick={() => setMenu(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[82%] max-w-xs flex-col gap-1 overflow-y-auto bg-night p-5 shadow-2xl animate-[drawer-in_0.25s_ease_both]">
            <div className="mb-4 flex items-center justify-between [&_a]:text-parchment">
              <Logo light size="sm" />
              <button onClick={() => setMenu(false)} aria-label="סגירת התפריט" className="flex h-10 w-10 items-center justify-center rounded-lg text-xl text-parchment hover:bg-white/10">✕</button>
            </div>
            <nav aria-label="ניהול" className="flex flex-col gap-1">{navLinks(() => setMenu(false))}</nav>
            <div className="mt-auto border-t border-white/10 pt-5 text-sm">
              <MyName email={session.user.email ?? ""} userId={session.user.id} />
              <button className="mt-4 text-[#a39a8e] hover:text-parchment" onClick={() => supabase().auth.signOut()}>יציאה מהחשבון</button>
            </div>
          </div>
        </div>
      )}

      <main className="min-w-0 flex-1 p-4 pb-28 md:p-6 md:pb-28 lg:p-10">{view}</main>

      {/* phone / tablet bottom tabs */}
      <nav aria-label="קיצורים" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        {TABS.map(([h, label, icon]) => {
          const on = (section ?? "") === h;
          return (
            <a key={h} href={`#/${h}`} aria-current={on ? "page" : undefined} className={`relative flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${on ? "text-gold" : "text-muted"}`}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon} /></svg>
              {label}
              {h === "requests" && newCount > 0 && <span className="absolute right-[calc(50%-20px)] top-1 rounded-full bg-wax px-1.5 text-[10px] text-white">{newCount}</span>}
              {on && <span className="absolute inset-x-5 top-0 h-0.5 rounded bg-gold" aria-hidden="true" />}
            </a>
          );
        })}
        <a href="#/requests/new" className="flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold text-ink">
          <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-gold text-lg leading-none text-white" aria-hidden="true">+</span>
          הזמנה חדשה
        </a>
      </nav>
    </div>
  );
}

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const { error } = await supabase().auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (!error) return;
    const m = error.message.toLowerCase();
    if (m.includes("email not confirmed"))
      setMsg("המשתמש קיים אבל לא אושר. ב־Supabase → Authentication → Users: לחץ על המשתמש ובחר Confirm email (או מחק אותו וצור מחדש עם Auto Confirm User).");
    else if (m.includes("invalid login credentials"))
      setMsg("האימייל או הסיסמה לא נכונים – או שעוד לא נוצר משתמש עם האימייל הזה ב־Supabase → Authentication → Users.");
    else if (m.includes("fetch") || m.includes("network"))
      setMsg("אין חיבור ל־Supabase. בדוק את החיבור לאינטרנט ואת הקובץ ‎.env.local, והפעל מחדש את npm run dev.");
    else setMsg(`שגיאה: ${error.message}`);
  }
  async function forgot() {
    if (!email) return setMsg("כתוב קודם את האימייל, ואז לחץ שוב על \"שכחתי סיסמה\".");
    await supabase().auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/admin` });
    setMsg("נשלח אליך מייל עם קישור לאיפוס הסיסמה.");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-parchment p-4">
      <form onSubmit={submit} className="flex w-full max-w-md flex-col gap-4 rounded-2xl bg-white p-10 shadow-xl">
        <div className="mb-2 flex justify-center"><Logo /></div>
        <h1 className="text-center font-serif text-3xl font-bold">כניסה לאזור הניהול</h1>
        <Field label="אימייל"><input className={inputCls} type="email" dir="ltr" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></Field>
        <Field label="סיסמה"><PasswordInput value={password} onChange={setPassword} autoComplete="current-password" /></Field>
        <Btn type="submit" disabled={busy} className="py-3 text-base">{busy ? <><Spin />נכנס…</> : "כניסה"}</Btn>
        <button type="button" onClick={forgot} className="text-sm font-semibold text-gold">שכחתי סיסמה</button>
        {msg && <p className="text-center text-sm text-wax" role="alert">{msg}</p>}
      </form>
    </div>
  );
}

function SetPassword({ onDone }: { onDone: () => void }) {
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase().auth.updateUser({ password: pw });
    if (error) setMsg(error.message.includes("different from the old") ? "הסיסמה החדשה זהה לישנה – בחר סיסמה אחרת." : error.message);
    else onDone();
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-parchment p-4">
      <form onSubmit={save} className="flex w-full max-w-md flex-col gap-4 rounded-2xl bg-white p-10 shadow-xl">
        <h1 className="font-serif text-3xl font-bold">סיסמה חדשה</h1>
        <Field label="סיסמה חדשה (לפחות 8 תווים, באנגלית ומספרים)"><PasswordInput value={pw} onChange={setPw} autoComplete="new-password" minLength={8} /></Field>
        <Btn type="submit">שמירה</Btn>
        {msg && <p className="text-sm text-wax">{msg}</p>}
      </form>
    </div>
  );
}

/** Logged in, but the email isn't in the admins table (or the schema wasn't run yet) */
function NotAdmin({ email, error }: { email: string; error: string | null }) {
  const sql = `insert into admins(email) values ('${email}') on conflict do nothing;`;
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex min-h-screen items-center justify-center bg-parchment p-4">
      <div className="flex w-full max-w-xl flex-col gap-4 rounded-2xl bg-white p-10 shadow-xl">
        <h1 className="font-serif text-3xl font-bold">כמעט בפנים</h1>
        <p>
          התחברת בהצלחה בתור <b dir="ltr">{email}</b>, אבל המשתמש הזה עוד לא מוגדר כמנהל.
        </p>
        {error ? (
          <p className="rounded-md bg-parchment p-3 text-sm">
            נראה שקובץ <b>supabase/schema.sql</b> עוד לא רץ עד הסוף ב־Supabase (חסרה פונקציית ההרשאות). הרץ אותו קודם ב־SQL Editor, ואז את השורה למטה.
            <span className="mt-1 block text-xs text-[#a39a8e]" dir="ltr">{error}</span>
          </p>
        ) : null}
        <p>ב־Supabase → SQL Editor → New query, הדבק את השורה הזו ולחץ Run:</p>
        <pre dir="ltr" className="overflow-x-auto rounded-md bg-ink p-4 text-left text-sm text-parchment">{sql}</pre>
        <div className="flex flex-wrap gap-3">
          <Btn
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(sql);
                setCopied(true);
              } catch {}
            }}
          >
            {copied ? "הועתק ✓" : "העתקת השורה"}
          </Btn>
          <Btn variant="outline" onClick={() => window.location.reload()}>הרצתי – בדיקה שוב</Btn>
          <button className="text-sm text-[#a39a8e]" onClick={() => supabase().auth.signOut()}>יציאה</button>
        </div>
      </div>
    </div>
  );
}

/** Password field with a show / hide button (👁) */
function PasswordInput({ value, onChange, autoComplete, minLength }: { value: string; onChange: (v: string) => void; autoComplete: string; minLength?: number }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        className={`${inputCls} pl-20`}
        type={show ? "text" : "password"}
        dir="ltr"
        required
        minLength={minLength}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
      />
      <button
        type="button"
        onClick={() => setShow((x) => !x)}
        aria-pressed={show}
        className="absolute left-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-sm font-semibold text-gold hover:bg-parchment"
      >
        {show ? "הסתר" : "הצג"}<span className="sr-only"> סיסמה</span>{!show && <span aria-hidden="true"> 👁</span>}
      </button>
      {/[\u0590-\u05FF]/.test(value) && (
        <p className="mt-1 text-xs text-wax">שים לב: בסיסמה יש אותיות בעברית – אולי המקלדת בשפה הלא נכונה? (Alt+Shift)</p>
      )}
    </div>
  );
}
