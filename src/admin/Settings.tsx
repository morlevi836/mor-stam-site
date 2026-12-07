"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-browser";
import { DEFAULT_SETTINGS, type SiteSettings } from "@/lib/site";
import { Btn, Card, Field, inputCls, refreshSite, Spin } from "./ui";
import { uploadImage } from "./shared";

type F = { key: keyof SiteSettings; label: string; hint?: string; ltr?: boolean; kind?: "text" | "area" | "image"; wide?: boolean };

const SECTIONS: { title: string; note?: string; fields: F[] }[] = [
  {
    title: "פרטי העסק",
    note: "מופיעים בפס העליון, בפוטר, בעמוד צור קשר ובכפתורי הוואטסאפ.",
    fields: [
      { key: "phoneDisplay", label: "טלפון להצגה", hint: "כפי שיופיע באתר, למשל 050-1234567", ltr: true },
      { key: "whatsapp", label: "מספר וואטסאפ", hint: "אפשר לכתוב 050… – יומר אוטומטית", ltr: true },
      { key: "email", label: "אימייל", ltr: true },
      { key: "hours", label: "שעות זמינות", hint: "למשל א׳–ה׳ 9:00–20:00" },
      { key: "pickupArea", label: "איסוף עצמי", hint: "למשל: איסוף עצמי בירושלים, בתיאום מראש" },
      { key: "announcement", label: "הודעה בפס העליון", hint: "השאר ריק כדי להסתיר" },
      { key: "instagram", label: "קישור לאינסטגרם (לא חובה)", ltr: true },
      { key: "facebook", label: "קישור לפייסבוק (לא חובה)", ltr: true },
    ],
  },
  {
    title: "דף הבית – החלק העליון",
    fields: [
      { key: "heroEyebrow", label: "שורה קטנה מעל הכותרת" },
      { key: "heroTitle", label: "כותרת ראשית", hint: "כל שורה כאן = שורה בכותרת", kind: "area" },
      { key: "heroText", label: "פסקה", kind: "area", wide: true },
      { key: "heroBadges", label: "נקודות עם ✓", hint: "נקודה בכל שורה", kind: "area" },
      { key: "heroImage", label: "תמונה ראשית", kind: "image" },
      { key: "heroQuote", label: "פסוק על התמונה", hint: "השאר ריק כדי להסתיר" },
      { key: "heroQuoteSource", label: "מקור הפסוק" },
    ],
  },
  {
    title: "דף הבית – מספרים ו\"מאחורי כל אות\"",
    note: "השאר שדה ריק כדי להסתיר את החלק. כתוב רק דברים נכונים – הלקוחות סומכים עליהם.",
    fields: [
      { key: "homeStats", label: "פס מספרים", hint: "שורה לכל מספר, בפורמט: מספר | תיאור", kind: "area", wide: true },
      { key: "craftTitle", label: "כותרת החלק" },
      { key: "craftItems", label: "שלושה כרטיסים", hint: "שורה לכל כרטיס, בפורמט: כותרת | תיאור", kind: "area", wide: true },
    ],
  },
  {
    title: "דף הבית – \"נעים להכיר\"",
    fields: [
      { key: "homeAboutTitle", label: "כותרת" },
      { key: "homeAboutImage", label: "תמונה", hint: "אם ריק – התמונה מעמוד אודות", kind: "image" },
      { key: "homeAboutText", label: "טקסט", hint: "כל שורה = פסקה", kind: "area", wide: true },
    ],
  },
  {
    title: "דף הבית – בלוק מבצע 1 (רקע כהה)",
    note: "השאר כותרת ריקה כדי להסתיר את הבלוק. בקישור אפשר לשים כתובת של מוצר (/product/…) או קטגוריה (/shop/…).",
    fields: [
      { key: "promo1Eyebrow", label: "שורה קטנה" },
      { key: "promo1Title", label: "כותרת" },
      { key: "promo1Text", label: "טקסט", kind: "area", wide: true },
      { key: "promo1Button", label: "טקסט הכפתור" },
      { key: "promo1Link", label: "קישור הכפתור", ltr: true },
      { key: "promo1Image", label: "תמונה", kind: "image" },
    ],
  },
  {
    title: "דף הבית – בלוק מבצע 2",
    note: "השאר כותרת ריקה כדי להסתיר את הבלוק.",
    fields: [
      { key: "promo2Eyebrow", label: "שורה קטנה" },
      { key: "promo2Title", label: "כותרת" },
      { key: "promo2Text", label: "טקסט", kind: "area", wide: true },
      { key: "promo2Button", label: "טקסט הכפתור" },
      { key: "promo2Link", label: "קישור הכפתור", ltr: true },
      { key: "promo2Image", label: "תמונה", kind: "image" },
    ],
  },
  {
    title: "עמוד אודות",
    note: "את התעודות וההסכמות מעלים בלשונית \"תוכן האתר\".",
    fields: [
      { key: "aboutIntro", label: "משפט פתיחה (בראש העמוד)", wide: true },
      { key: "aboutTitle", label: "כותרת" },
      { key: "aboutImage", label: "תמונה", kind: "image" },
      { key: "aboutText", label: "הסיפור שלי", hint: "כל שורה = פסקה", kind: "area", wide: true },
      { key: "aboutValues", label: "העקרונות שלי", hint: "שורה לכל עיקרון, בפורמט: כותרת | תיאור", kind: "area", wide: true },
    ],
  },
  {
    title: "מועדון לקוחות רשומים",
    note: "לקוחות יכולים להירשם לאתר (עמוד \"האזור האישי\"). ההנחה מוצגת להם ליד המחיר ומופיעה בפנייה שמגיעה אליך – את המחיר הסופי אתה קובע בשיחה.",
    fields: [
      { key: "memberDiscount", label: "הנחה לרשומים (%)", hint: "מספר בלבד, למשל 5. ריק = בלי הנחה", ltr: true },
      { key: "memberPerks", label: "היתרונות בהרשמה", hint: "שורה לכל יתרון – מוצג בעמוד ההרשמה", kind: "area", wide: true },
    ],
  },
  {
    title: "הצהרת נגישות",
    note: "לפי התקנות צריך להציג בהצהרה פרטי רכז/ת נגישות ותאריך עדכון. שדות טלפון ואימייל ריקים = פרטי העסק.",
    fields: [
      { key: "a11yName", label: "רכז/ת נגישות" },
      { key: "a11yPhone", label: "טלפון רכז/ת הנגישות", ltr: true },
      { key: "a11yEmail", label: "אימייל רכז/ת הנגישות", ltr: true },
      { key: "a11yUpdated", label: "תאריך עדכון ההצהרה", hint: "למשל: דצמבר 2026" },
      { key: "a11yLimits", label: "חלקים שעדיין לא נגישים במלואם", hint: "שורה לכל נושא", kind: "area", wide: true },
      { key: "a11yPlace", label: "נגישות מקום האיסוף / השירות הפיזי", kind: "area", wide: true },
    ],
  },
  {
    title: "פוטר",
    fields: [{ key: "footerText", label: "טקסט קצר על העסק", kind: "area", wide: true }],
  },
];

export default function Settings() {
  const [s, setS] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    supabase()
      .from("site_settings")
      .select("data")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data }) => data?.data && setS({ ...DEFAULT_SETTINGS, ...(data.data as Partial<SiteSettings>) }));
  }, []);

  const set = (k: keyof SiteSettings, v: string) => {
    setS((x) => ({ ...x, [k]: v }));
    setMsg(null);
  };

  async function save() {
    const whatsapp = s.whatsapp.replace(/\D/g, "").replace(/^0/, "972");
    const { error } = await supabase().from("site_settings").upsert({ id: 1, data: { ...s, whatsapp } });
    if (error) return setMsg(error.message);
    setS({ ...s, whatsapp });
    await refreshSite(["settings"]);
    setMsg("נשמר ✓ – האתר עודכן");
  }

  async function pick(k: keyof SiteSettings, f: File) {
    setBusy(k);
    const url = await uploadImage(f, "site");
    if (url) set(k, url);
    setBusy(null);
  }

  function input(f: F) {
    if (f.kind === "image")
      return (
        <div className="flex items-center gap-3">
          {s[f.key] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={s[f.key]} alt="" className="h-16 w-24 rounded object-cover" />
          ) : (
            <div className="flex h-16 w-24 items-center justify-center rounded bg-scroll text-xs font-normal text-muted">אין תמונה</div>
          )}
          <label className="cursor-pointer rounded-md border-[1.5px] border-dashed border-gold px-4 py-2 text-sm font-bold text-gold">
            {busy === f.key ? <><Spin />מעלה…</> : s[f.key] ? "החלפה" : "העלאה"}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && pick(f.key, e.target.files[0])} />
          </label>
          {s[f.key] && <button type="button" className="text-sm font-normal text-wax" onClick={() => set(f.key, "")}>הסרה</button>}
        </div>
      );
    if (f.kind === "area")
      return <textarea className={inputCls} rows={f.wide ? 4 : 3} value={s[f.key]} onChange={(e) => set(f.key, e.target.value)} />;
    return <input className={inputCls} dir={f.ltr ? "ltr" : undefined} value={s[f.key]} onChange={(e) => set(f.key, e.target.value)} />;
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="sticky top-[64px] z-20 -mx-4 flex flex-wrap items-center justify-between gap-3 bg-page/95 px-4 py-3 backdrop-blur md:-mx-6 md:px-6 lg:top-0 lg:-mx-10 lg:px-10">
        <h1 className="font-serif text-2xl font-bold md:text-4xl">הגדרות וטקסטים באתר</h1>
        <div className="flex items-center gap-3">
          {msg && <span className="text-sm">{msg}</span>}
          <Btn onClick={save} disabled={!!busy}>שמירה</Btn>
        </div>
      </div>
      {SECTIONS.map((sec) => (
        <Card key={sec.title} className="flex max-w-4xl flex-col gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold">{sec.title}</h2>
            {sec.note && <p className="text-sm text-muted">{sec.note}</p>}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {sec.fields.map((f) => (
              <div key={f.key} className={f.wide ? "md:col-span-2" : ""}>
                <Field label={f.label} hint={f.hint}>{input(f)}</Field>
              </div>
            ))}
          </div>
        </Card>
      ))}
      <div><Btn onClick={save} disabled={!!busy}>שמירה</Btn> {msg && <span className="mr-3 text-sm">{msg}</span>}</div>
    </div>
  );
}
