"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase-browser";
import { PRODUCTS, type OptionGroup } from "@/lib/catalog";
import { productRow, useCategories, type CategoryRow } from "./shared";
import { Btn, Card, Empty, Field, Toggle, go, inputCls, money, refreshSite, Loading, Spin } from "./ui";

type Row = {
  id?: number;
  slug: string;
  category: string;
  title: string;
  short: string | null;
  description: string | null;
  base_price: number | null;
  price_suffix: string | null;
  stock_status: string;
  stock_note: string | null;
  options: OptionGroup[];
  checklist: { title: string; items: string[] } | null;
  includes: string[];
  faq: [string, string][];
  image_caption: string | null;
  image_url: string | null;
  visible: boolean;
  featured: boolean;
  sort: number;
};

type Variant = {
  id?: number;
  product_id?: number;
  label: string;
  selection: Record<string, string>;
  cost: number;
  price: number | null;
  stock: number;
  low_stock_alert: number;
  made_to_order_when_empty: boolean;
  _delete?: boolean;
};


/** Option groups used in the example catalog – offered as quick presets */
const PRESETS: OptionGroup[] = (() => {
  const m = new Map<string, OptionGroup>();
  for (const p of PRODUCTS) for (const g of p.options) if (!m.has(g.id + g.label)) m.set(g.id + g.label, g);
  return [...m.values()];
})();

export default function Products({ id }: { id?: string }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [cat, setCat] = useState("all");
  const { cats, name: catName } = useCategories();

  const load = useCallback(async () => {
    const { data } = await supabase().from("products").select("*").order("sort").order("id");
    setRows((data as Row[]) ?? []);
    setLoading(false);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  async function importExamples() {
    const { error } = await supabase().from("products").insert(PRODUCTS.map((p, i) => productRow(p, i)));
    if (error) return alert(error.message);
    await refreshSite(["catalog"]);
    load();
  }

  /** Bring the example products' option groups up to date (adds new groups & explanations, keeps prices of existing choices) */
  async function refreshOptions() {
    const targets = rows.filter((r) => PRODUCTS.some((x) => x.slug === r.slug));
    if (!targets.length) return alert("אין מוצרים שנוצרו מהדוגמה – אפשר להוסיף קבוצות מוכנות מתוך עריכת מוצר.");
    if (!confirm(`לעדכן את האפשרויות של ${targets.length} מוצרים לגרסה החדשה? יתווספו קבוצות והסברים חדשים. תוספות מחיר שכבר שינית נשמרות.`)) return;
    for (const r of targets) {
      const fresh = structuredClone(PRODUCTS.find((x) => x.slug === r.slug)!.options);
      const merged = fresh.map((g) => {
        const old = r.options.find((o) => o.id === g.id);
        if (!old) return g;
        return {
          ...g,
          label: old.label || g.label,
          defaultId: old.defaultId ?? g.defaultId,
          help: old.help ?? g.help,
          values: [
            ...g.values.map((v) => {
              const ov = old.values.find((x) => x.id === v.id);
              return ov ? { ...v, label: ov.label || v.label, delta: ov.delta ?? v.delta, hint: ov.hint ?? v.hint } : v;
            }),
            ...old.values.filter((ov) => !g.values.some((v) => v.id === ov.id)),
          ],
        };
      });
      // groups Mor added himself stay at the end
      const extra = r.options.filter((o) => !fresh.some((g) => g.id === o.id));
      await supabase().from("products").update({ options: [...merged, ...extra] }).eq("id", r.id!);
    }
    const missing = PRODUCTS.filter((x) => !rows.some((r) => r.slug === x.slug));
    await refreshSite(["catalog"]);
    load();
    alert("עודכן ✓" + (missing.length ? `\n\nיש ${missing.length} מוצרי דוגמה שלא קיימים אצלך (${missing.map((m) => m.title).join(", ")}). לא הוספתי אותם.` : ""));
  }

  async function quickToggle(r: Row, key: "visible" | "featured") {
    await supabase().from("products").update({ [key]: !r[key] }).eq("id", r.id!);
    await refreshSite(["catalog"]);
    load();
  }

  if (id) {
    if (loading) return <Loading rows={3} />;
    const row = id === "new" ? null : rows.find((r) => String(r.id) === id);
    if (id !== "new" && !row) return <Empty>המוצר לא נמצא.</Empty>;
    return <ProductEditor initial={row ?? null} onSaved={load} cats={cats} />;
  }

  const shown = cat === "all" ? rows : rows.filter((r) => r.category === cat);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-[28px] font-bold leading-tight md:text-4xl">מוצרים ומחירים</h1>
        <div className="flex flex-wrap gap-2">
          {rows.length > 0 && <Btn variant="outline" onClick={refreshOptions}>↻ עדכון אפשרויות מומלצות</Btn>}
          <Btn onClick={() => go("/products/new")}>+ מוצר חדש</Btn>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {[["all", "הכל"], ...cats.map((c) => [c.slug, c.name])].map(([k, l]) => (
          <button key={k} onClick={() => setCat(k)} className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${cat === k ? "border-ink bg-ink text-parchment" : "border-line bg-white"}`}>{l}</button>
        ))}
      </div>
      {loading ? (
        <Loading />
      ) : rows.length === 0 ? (
        <Empty>
          <p className="mb-4">עדיין אין מוצרים – החנות באתר ריקה. אפשר להוסיף מוצר חדש, או לייבא את מוצרי הדוגמה ולערוך אותם.</p>
          <Btn variant="gold" onClick={importExamples}>ייבוא מוצרי הדוגמה כנקודת התחלה</Btn>
        </Empty>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="rtable w-full min-w-[820px] text-right">
            <thead className="bg-parchment text-sm text-muted">
              <tr>{["", "מוצר", "קטגוריה", "מחיר בסיס", "מוצג באתר", "מומלץ", ""].map((h, i) => <th key={i} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-line">
              {shown.map((r) => (
                <tr key={r.id} className="hover:bg-page">
                  <td className="rt-img px-4 py-2">
                    {r.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={r.image_url} alt="" className="h-11 w-11 rounded object-cover" />
                    ) : (
                      <div className="h-11 w-11 rounded bg-scroll" />
                    )}
                  </td>
                  <td className="rt-main px-4 py-2 font-semibold"><a href={`#/products/${r.id}`} className="hover:text-gold">{r.title}</a></td>
                  <td data-label="קטגוריה" className="px-4 py-2">{catName(r.category)}</td>
                  <td data-label="מחיר בסיס" className="px-4 py-2">{r.base_price === null ? <span className="text-muted">לבירורים</span> : money(r.base_price)}</td>
                  <td data-label="מוצג באתר" className="px-4 py-2"><Toggle on={r.visible} onChange={() => quickToggle(r, "visible")} /></td>
                  <td data-label="מומלץ" className="px-4 py-2"><Toggle on={r.featured} onChange={() => quickToggle(r, "featured")} /></td>
                  <td className="px-4 py-2"><a href={`#/products/${r.id}`} className="font-bold text-gold">עריכה</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const EMPTY: Row = {
  slug: "",
  category: "",
  title: "",
  short: "",
  description: "",
  base_price: 0,
  price_suffix: null,
  stock_status: "in",
  stock_note: null,
  options: [],
  checklist: null,
  includes: [],
  faq: [],
  image_caption: "",
  image_url: null,
  visible: true,
  featured: false,
  sort: 100,
};

function variantLabel(sel: Record<string, string>, groups: OptionGroup[]) {
  const parts = groups.map((g) => g.values.find((v) => v.id === sel[g.id])?.label).filter(Boolean);
  return parts.length ? parts.join(" · ") : "כל האפשרויות";
}

function calcPrice(base: number | null, sel: Record<string, string>, groups: OptionGroup[]) {
  if (base === null) return null;
  return groups.reduce((s, g) => s + (g.values.find((v) => v.id === (sel[g.id] ?? g.defaultId ?? g.values[0]?.id))?.delta ?? 0), base);
}

function ProductEditor({ initial, onSaved, cats }: { initial: Row | null; onSaved: () => void; cats: CategoryRow[] }) {
  const [p, setP] = useState<Row>(initial ?? { ...EMPTY, category: cats[0]?.slug ?? "" });
  const [variants, setVariants] = useState<Variant[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const inquiry = p.base_price === null;
  const set = <K extends keyof Row>(k: K, v: Row[K]) => setP((x) => ({ ...x, [k]: v }));

  useEffect(() => {
    if (initial?.id)
      supabase().from("variants").select("*").eq("product_id", initial.id).order("id").then(({ data }) => setVariants((data as Variant[]) ?? []));
  }, [initial?.id]);

  async function uploadImage(file: File) {
    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `products/${p.slug || "item"}-${Date.now()}.${ext}`;
    const { error } = await supabase().storage.from("images").upload(path, file, { upsert: true });
    if (error) return setMsg("העלאת התמונה נכשלה: " + error.message);
    set("image_url", supabase().storage.from("images").getPublicUrl(path).data.publicUrl);
  }

  async function save() {
    if (!p.title || !p.slug) return setMsg("חסר שם מוצר או כתובת (slug).");
    if (!p.category) return setMsg("צריך לבחור קטגוריה (אפשר ליצור קטגוריות בלשונית \"קטגוריות\").");
    setBusy(true);
    setMsg(null);
    const sb = supabase();
    const { id, ...fields } = p;
    const res = id ? await sb.from("products").update(fields).eq("id", id).select().single() : await sb.from("products").insert(fields).select().single();
    if (res.error) {
      setBusy(false);
      return setMsg(res.error.message.includes("duplicate") ? "כבר יש מוצר עם הכתובת הזו (slug) – בחר אחרת." : res.error.message);
    }
    const pid = (res.data as Row).id!;
    const toDelete = variants.filter((v) => v._delete && v.id).map((v) => v.id!);
    if (toDelete.length) await sb.from("variants").delete().in("id", toDelete);
    for (const v of variants.filter((x) => !x._delete)) {
      const { _delete, id: vid, ...vf } = v;
      void _delete;
      const row = { ...vf, product_id: pid, label: variantLabel(v.selection, p.options) };
      if (vid) await sb.from("variants").update(row).eq("id", vid);
      else await sb.from("variants").insert(row);
    }
    await refreshSite(["catalog"]);
    setBusy(false);
    onSaved();
    if (!id) go(`/products/${pid}`);
    else setMsg("נשמר ✓ – האתר עודכן");
  }

  async function remove() {
    if (!p.id || !confirm(`למחוק את "${p.title}"? אי אפשר לבטל.`)) return;
    await supabase().from("products").delete().eq("id", p.id);
    await refreshSite(["catalog"]);
    onSaved();
    go("/products");
  }

  // ----- option groups editor helpers
  const updGroup = (gi: number, g: Partial<OptionGroup>) => set("options", p.options.map((x, i) => (i === gi ? { ...x, ...g } : x)));
  const updValue = (gi: number, vi: number, patch: Partial<OptionGroup["values"][number]>) =>
    updGroup(gi, { values: p.options[gi].values.map((v, i) => (i === vi ? { ...v, ...patch } : v)) });

  const totals = useMemo(() => {
    const live = variants.filter((v) => !v._delete);
    return {
      stock: live.reduce((s, v) => s + v.stock, 0),
      cost: live.reduce((s, v) => s + v.stock * v.cost, 0),
      sale: live.reduce((s, v) => s + v.stock * (v.price ?? calcPrice(p.base_price, v.selection, p.options) ?? 0), 0),
    };
  }, [variants, p.base_price, p.options]);

  const numCell = (v: Variant, i: number, k: "cost" | "price" | "stock" | "low_stock_alert") => (
    <td className="px-2 py-2">
      <input
        className={`${inputCls} w-20`}
        inputMode="numeric"
        aria-label={k}
        value={v[k] ?? ""}
        placeholder={k === "price" ? String(calcPrice(p.base_price, v.selection, p.options) ?? "—") : ""}
        onChange={(e) => {
          const raw = e.target.value.replace(/\D/g, "");
          const val = k === "price" ? (raw === "" ? null : Number(raw)) : Number(raw) || 0;
          setVariants((vs) => vs.map((x, j) => (j === i ? { ...x, [k]: val } : x)));
        }}
      />
    </td>
  );

  return (
    <div className="flex flex-col gap-5">
      <a href="#/products" className="text-sm font-bold text-gold">→ חזרה למוצרים</a>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-[28px] font-bold leading-tight md:text-4xl">{initial ? `עריכה: ${initial.title}` : "מוצר חדש"}</h1>
        <div className="flex items-center gap-3">
          {msg && <span className="text-sm">{msg}</span>}
          {p.id && <a href={`/product/${p.slug}`} target="_blank" className="text-sm font-bold text-gold">צפייה באתר ↗</a>}
          <Btn onClick={save} disabled={busy}>{busy ? <><Spin />שומר…</> : "שמירה"}</Btn>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <Card className="flex flex-col gap-4">
          <h2 className="font-serif text-2xl font-bold">פרטי המוצר</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="שם המוצר"><input className={inputCls} value={p.title} onChange={(e) => set("title", e.target.value)} /></Field>
            <Field label="כתובת בעמוד (slug, באנגלית)" hint={`mor-stam.co.il/product/${p.slug || "..."}`}>
              <input className={inputCls} dir="ltr" value={p.slug} onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} />
            </Field>
            <Field label="קטגוריה">
              <select className={inputCls} value={p.category} onChange={(e) => set("category", e.target.value)}>
                {!cats.some((c) => c.slug === p.category) && <option value={p.category}>{p.category || "— בחר קטגוריה —"}</option>}
                {cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}{c.visible ? "" : " (מוסתרת)"}</option>)}
              </select>
            </Field>
            <Field label="שורת תיאור קצרה (בכרטיס)"><input className={inputCls} value={p.short ?? ""} onChange={(e) => set("short", e.target.value)} /></Field>
          </div>
          <Field label="תיאור"><textarea className={inputCls} rows={3} value={p.description ?? ""} onChange={(e) => set("description", e.target.value)} /></Field>

          <h3 className="mt-2 font-serif text-xl font-bold">מחיר</h3>
          <div className="flex flex-wrap items-end gap-4">
            <Toggle on={!inquiry} onChange={(v) => set("base_price", v ? 0 : null)} label={inquiry ? "לבירורים (בלי מחיר באתר)" : "מחיר גלוי באתר"} />
            {!inquiry && (
              <>
                <Field label="מחיר בסיס (₪)" hint="המחיר של האפשרויות הזולות ביותר">
                  <input className={`${inputCls} w-36`} inputMode="numeric" value={p.base_price ?? 0} onChange={(e) => set("base_price", Number(e.target.value.replace(/\D/g, "")) || 0)} />
                </Field>
                <Field label="תוספת למחיר (לא חובה)"><input className={`${inputCls} w-32`} value={p.price_suffix ?? ""} placeholder="לאות" onChange={(e) => set("price_suffix", e.target.value || null)} /></Field>
              </>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif text-xl font-bold">אפשרויות ללקוח</h3>
            {PRODUCTS.some((x) => x.slug === p.slug) && (
              <button
                className="text-sm font-bold text-gold"
                onClick={() => {
                  if (confirm("להחליף את האפשרויות של המוצר באפשרויות המומלצות (כולל הסברים ותוספות מחיר)? אפשר לערוך אחר כך, והשינוי נשמר רק כשלוחצים שמירה.")) set("options", structuredClone(PRODUCTS.find((x) => x.slug === p.slug)!.options));
                }}
              >
                ↻ טעינת האפשרויות המומלצות
              </button>
            )}
          </div>
          <p className="text-sm text-muted">כל קבוצה מופיעה בעמוד המוצר (וגם כסינון בחנות). ה״תוספת״ מתווספת למחיר הבסיס כשבוחרים את האפשרות.</p>
          {p.options.map((g, gi) => (
            <div key={gi} className="rounded-lg border border-line p-4">
              <div className="mb-3 flex flex-wrap items-end gap-3">
                <Field label="שם הקבוצה"><input className={`${inputCls} w-44`} value={g.label} onChange={(e) => updGroup(gi, { label: e.target.value })} /></Field>
                <Field label="מזהה (לסינון)"><input className={`${inputCls} w-32`} dir="ltr" value={g.id} onChange={(e) => updGroup(gi, { id: e.target.value.replace(/[^a-zA-Z0-9]/g, "") })} /></Field>
                <Field label="ברירת מחדל">
                  <select className={inputCls} value={g.defaultId ?? ""} onChange={(e) => updGroup(gi, { defaultId: e.target.value || undefined })}>
                    <option value="">הראשונה</option>
                    {g.values.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
                  </select>
                </Field>
                <span className="mr-auto flex gap-3 text-sm">
                  <button disabled={gi === 0} className="disabled:opacity-30" onClick={() => { const o = [...p.options]; [o[gi - 1], o[gi]] = [o[gi], o[gi - 1]]; set("options", o); }}>▲</button>
                  <button disabled={gi === p.options.length - 1} className="disabled:opacity-30" onClick={() => { const o = [...p.options]; [o[gi + 1], o[gi]] = [o[gi], o[gi + 1]]; set("options", o); }}>▼</button>
                  <button className="text-wax" onClick={() => set("options", p.options.filter((_, i) => i !== gi))}>מחיקת קבוצה</button>
                </span>
              </div>
              <div className="mb-3">
                <Field label="הסבר קצר מתחת לכותרת (לא חובה)">
                  <input className={inputCls} value={g.help ?? ""} placeholder="למשל: 12 ס״מ מתאים לרוב הדלתות" onChange={(e) => updGroup(gi, { help: e.target.value || undefined })} />
                </Field>
              </div>
              <div className="flex flex-col gap-2">
                {g.values.map((v, vi) => (
                  <div key={vi} className="flex flex-wrap items-center gap-2">
                    <input className={`${inputCls} w-48`} value={v.label} placeholder="תווית" onChange={(e) => updValue(gi, vi, { label: e.target.value })} />
                    <input className={`${inputCls} w-28`} dir="ltr" value={v.id} placeholder="id" onChange={(e) => updValue(gi, vi, { id: e.target.value.replace(/\s/g, "") })} />
                    {!inquiry && (
                      <label className="flex items-center gap-1 text-sm">
                        תוספת ₪
                        <input className={`${inputCls} w-24`} inputMode="numeric" value={v.delta ?? 0} onChange={(e) => updValue(gi, vi, { delta: Number(e.target.value.replace(/[^\d-]/g, "")) || 0 })} />
                      </label>
                    )}
                    <input className={`${inputCls} min-w-40 flex-1`} value={v.hint ?? ""} placeholder="הסבר כשבוחרים (לא חובה)" onChange={(e) => updValue(gi, vi, { hint: e.target.value || undefined })} />
                    <button className="text-sm text-wax" onClick={() => updGroup(gi, { values: g.values.filter((_, i) => i !== vi) })}>✕</button>
                  </div>
                ))}
                <button className="w-fit text-sm font-bold text-gold" onClick={() => updGroup(gi, { values: [...g.values, { id: `v${g.values.length + 1}`, label: "", delta: 0 }] })}>+ אפשרות</button>
              </div>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-2">
            <Btn variant="outline" onClick={() => set("options", [...p.options, { id: `group${p.options.length + 1}`, label: "קבוצה חדשה", values: [] }])}>+ קבוצה ריקה</Btn>
            <select className={`${inputCls} w-auto`} value="" onChange={(e) => { const g = PRESETS[Number(e.target.value)]; if (g) set("options", [...p.options, structuredClone(g)]); }}>
              <option value="">+ קבוצה מוכנה…</option>
              {PRESETS.map((g, i) => <option key={i} value={i}>{g.label} ({g.values.map((v) => v.label).slice(0, 4).join(", ")}{g.values.length > 4 ? "…" : ""})</option>)}
            </select>
          </div>
        </Card>

        <div className="flex flex-col gap-5">
          <Card className="flex flex-col gap-3">
            <h2 className="font-serif text-xl font-bold">תמונה</h2>
            {p.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image_url} alt="" className="aspect-square w-full rounded-lg object-cover" />
            ) : (
              <div className="flex aspect-square items-center justify-center rounded-lg bg-scroll text-muted">אין תמונה</div>
            )}
            <label className="cursor-pointer rounded-md border-[1.5px] border-dashed border-gold py-2.5 text-center text-sm font-bold text-gold">
              העלאת תמונה
              <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0])} />
            </label>
            {p.image_url && <button className="text-sm text-wax" onClick={() => set("image_url", null)}>הסרת התמונה</button>}
            <Field label="תיאור התמונה (לנגישות)"><input className={inputCls} value={p.image_caption ?? ""} onChange={(e) => set("image_caption", e.target.value)} /></Field>
          </Card>
          <Card className="flex flex-col gap-3">
            <h2 className="font-serif text-xl font-bold">תצוגה וזמינות</h2>
            <Toggle on={p.visible} onChange={(v) => set("visible", v)} label="מוצג בחנות" />
            <Toggle on={p.featured} onChange={(v) => set("featured", v)} label="מומלץ בדף הבית" />
            <Field label="זמינות כשאין וריאציה תואמת">
              <select className={inputCls} value={p.stock_status} onChange={(e) => set("stock_status", e.target.value)}>
                <option value="in">במלאי</option>
                <option value="low">נותרו יחידות אחרונות</option>
                <option value="mto">נכתב בהזמנה אישית</option>
                <option value="inquiry">לבירורים</option>
              </select>
            </Field>
            <Field label="הערת זמינות (לא חובה)"><input className={inputCls} value={p.stock_note ?? ""} placeholder="נכתבת בהזמנה · 6–8 שבועות" onChange={(e) => set("stock_note", e.target.value || null)} /></Field>
            <Field label="סדר הופעה (מספר קטן = קודם)"><input className={`${inputCls} w-24`} inputMode="numeric" value={p.sort} onChange={(e) => set("sort", Number(e.target.value) || 0)} /></Field>
          </Card>
          <Card className="flex flex-col gap-3">
            <h2 className="font-serif text-xl font-bold">מה כלול (שורה לכל פריט)</h2>
            <textarea className={inputCls} rows={4} value={p.includes.join("\n")} onChange={(e) => set("includes", e.target.value.split("\n"))} />
            <h2 className="font-serif text-xl font-bold">שאלות נפוצות</h2>
            <p className="text-xs text-muted">שאלה ותשובה בשורה, מופרדות ב־ | </p>
            <textarea className={inputCls} rows={4} value={p.faq.map(([q, a]) => `${q} | ${a}`).join("\n")} onChange={(e) => set("faq", e.target.value.split("\n").map((l) => { const [q, ...a] = l.split("|"); return [q.trim(), a.join("|").trim()] as [string, string]; }))} />
          </Card>
        </div>
      </div>

      <Card className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl font-bold">וריאציות, מלאי ועלויות</h2>
          <Btn variant="outline" onClick={() => setVariants((v) => [...v, { label: "", selection: {}, cost: 0, price: null, stock: 0, low_stock_alert: 2, made_to_order_when_empty: true }])}>+ וריאציה</Btn>
        </div>
        <p className="text-sm text-muted">
          לכל שילוב שאתה מחזיק במלאי (למשל 12 ס״מ · ספרדי · מהודר): כמה זה עלה לך, במה מוכרים וכמה יש. השאר את ״מחיר״ ריק כדי שיחושב מהאפשרויות. האתר מציג ללקוח &quot;במלאי&quot; / &quot;נותרו אחרונות&quot; / &quot;נכתב בהזמנה&quot; לפי הכמות.
        </p>
        {variants.filter((v) => !v._delete).length === 0 ? (
          <p className="text-muted">אין וריאציות. הוסף רק את מה שאתה רוצה לעקוב אחרי המלאי שלו.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-right text-sm">
              <thead className="text-muted">
                <tr>
                  {p.options.map((g) => <th key={g.id} className="px-2 py-2 font-semibold">{g.label}</th>)}
                  <th className="px-2 py-2 font-semibold">עלות ₪</th>
                  <th className="px-2 py-2 font-semibold">מחיר ₪</th>
                  <th className="px-2 py-2 font-semibold">רווח</th>
                  <th className="px-2 py-2 font-semibold">במלאי</th>
                  <th className="px-2 py-2 font-semibold">התראה מתחת ל־</th>
                  <th className="px-2 py-2 font-semibold">כשנגמר</th>
                  <th />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {variants.map((v, i) =>
                  v._delete ? null : (
                    <tr key={v.id ?? `n${i}`}>
                      {p.options.map((g) => (
                        <td key={g.id} className="px-2 py-2">
                          <select className={inputCls} value={v.selection[g.id] ?? ""} onChange={(e) => {
                            const sel = { ...v.selection };
                            if (e.target.value) sel[g.id] = e.target.value; else delete sel[g.id];
                            setVariants((vs) => vs.map((x, j) => (j === i ? { ...x, selection: sel } : x)));
                          }}>
                            <option value="">כל</option>
                            {g.values.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                          </select>
                        </td>
                      ))}
                      {numCell(v, i, "cost")}
                      {numCell(v, i, "price")}
                      <td className="px-2 py-2 font-semibold">{money((v.price ?? calcPrice(p.base_price, v.selection, p.options) ?? 0) - v.cost)}</td>
                      {numCell(v, i, "stock")}
                      {numCell(v, i, "low_stock_alert")}
                      <td className="px-2 py-2">
                        <select className={inputCls} value={v.made_to_order_when_empty ? "mto" : "out"} onChange={(e) => setVariants((vs) => vs.map((x, j) => (j === i ? { ...x, made_to_order_when_empty: e.target.value === "mto" } : x)))}>
                          <option value="mto">נכתב בהזמנה</option>
                          <option value="out">אזל</option>
                        </select>
                      </td>
                      <td className="px-2 py-2">
                        <button className="text-wax" onClick={() => setVariants((vs) => (v.id ? vs.map((x, j) => (j === i ? { ...x, _delete: true } : x)) : vs.filter((_, j) => j !== i)))}>✕</button>
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        )}
        <p className="text-sm">
          סה״כ במלאי: <b>{totals.stock}</b> · שווי לפי עלות: <b>{money(totals.cost)}</b> · שווי לפי מחיר מכירה: <b>{money(totals.sale)}</b>
        </p>
      </Card>

      {p.id && (
        <div>
          <Btn variant="danger" onClick={remove}>מחיקת המוצר</Btn>
        </div>
      )}
    </div>
  );
}
