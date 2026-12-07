"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase-browser";
import type { OptionGroup } from "@/lib/catalog";
import { Btn, Card, Empty, Field, Toggle, inputCls, refreshSite, Loading, Spin } from "./ui";
import { uploadImage, useCategories, type CategoryRow } from "./shared";

type P = { category: string; options: OptionGroup[] };

const BLANK: CategoryRow = { slug: "", name: "", intro: "", filters: [], image_url: null, image_caption: null, visible: true, show_on_home: true, sort: 0 };

export default function Categories() {
  const { cats, loaded, reload } = useCategories();
  const [products, setProducts] = useState<P[]>([]);
  const [open, setOpen] = useState<string | null>(null); // slug being edited, "" = new
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    supabase().from("products").select("category,options").then(({ data }) => setProducts((data as P[]) ?? []));
  }, []);

  const count = (slug: string) => products.filter((p) => p.category === slug).length;

  async function save(row: CategoryRow, isNew: boolean) {
    const slug = row.slug.trim().toLowerCase();
    if (!row.name.trim()) return setMsg("חסר שם לקטגוריה.");
    if (!/^[a-z0-9-]+$/.test(slug)) return setMsg("כתובת (slug) באנגלית בלבד – אותיות קטנות, מספרים ומקפים, למשל mezuzot.");
    const data = { ...row, slug, sort: isNew ? (cats.at(-1)?.sort ?? 0) + 1 : row.sort };
    const { error } = isNew ? await supabase().from("categories").insert(data) : await supabase().from("categories").update(data).eq("slug", row.slug);
    if (error) return setMsg(error.code === "23505" ? "כבר יש קטגוריה עם הכתובת הזו." : error.message);
    await refreshSite(["catalog"]);
    setMsg("נשמר ✓");
    setOpen(null);
    reload();
  }

  async function patch(slug: string, data: Partial<CategoryRow>) {
    await supabase().from("categories").update(data).eq("slug", slug);
    await refreshSite(["catalog"]);
    reload();
  }

  async function move(i: number, dir: -1 | 1) {
    const list = [...cats];
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    await Promise.all(list.map((c, k) => supabase().from("categories").update({ sort: k }).eq("slug", c.slug)));
    await refreshSite(["catalog"]);
    reload();
  }

  async function remove(c: CategoryRow) {
    const n = count(c.slug);
    if (n > 0) return alert(`יש ${n} מוצרים בקטגוריה "${c.name}". העבר אותם לקטגוריה אחרת או מחק אותם קודם (או פשוט הסתר את הקטגוריה).`);
    if (!confirm(`למחוק את הקטגוריה "${c.name}"?`)) return;
    await supabase().from("categories").delete().eq("slug", c.slug);
    await refreshSite(["catalog"]);
    reload();
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-[28px] font-bold leading-tight md:text-4xl">קטגוריות בחנות</h1>
        <div className="flex items-center gap-3">
          {msg && <span className="text-sm">{msg}</span>}
          <Btn onClick={() => { setOpen(""); setMsg(null); }}>+ קטגוריה חדשה</Btn>
        </div>
      </div>
      <p className="text-sm text-muted">
        הקטגוריות מופיעות כלשוניות בחנות, בפוטר ובדף הבית. הסדר כאן הוא הסדר באתר. &quot;מסננים&quot; הם האפשרויות שהלקוח יכול לסנן לפיהן (גודל, סוג כתב…) – הם נלקחים מהאפשרויות של המוצרים בקטגוריה.
      </p>

      {open === "" && <Editor initial={BLANK} isNew products={products} onCancel={() => setOpen(null)} onSave={(r) => save(r, true)} />}

      {!loaded ? (
        <Loading />
      ) : cats.length === 0 && open !== "" ? (
        <Empty>
          אין עדיין קטגוריות, ולכן החנות באתר ריקה. הוסף קטגוריה חדשה, או חזור ללוח הבקרה וטען תוכן התחלתי.
        </Empty>
      ) : (
        <div className="flex flex-col gap-3">
          {cats.map((c, i) =>
            open === c.slug ? (
              <Editor key={c.slug} initial={c} products={products} onCancel={() => setOpen(null)} onSave={(r) => save(r, false)} />
            ) : (
              <Card key={c.slug} className={`flex flex-wrap items-center gap-4 ${c.visible ? "" : "opacity-60"}`}>
                <div className="flex flex-col">
                  <button aria-label="למעלה" className="px-2 text-muted hover:text-ink disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)}>▲</button>
                  <button aria-label="למטה" className="px-2 text-muted hover:text-ink disabled:opacity-30" disabled={i === cats.length - 1} onClick={() => move(i, 1)}>▼</button>
                </div>
                {c.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.image_url} alt="" className="h-14 w-20 rounded object-cover" />
                ) : (
                  <div className="flex h-14 w-20 items-center justify-center rounded bg-scroll text-xs text-muted">אין תמונה</div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-xl font-bold">{c.name}</p>
                  <p className="text-sm text-muted" dir="ltr" style={{ textAlign: "right" }}>/shop/{c.slug} · {count(c.slug)} מוצרים</p>
                </div>
                <Toggle on={c.visible} onChange={(v) => patch(c.slug, { visible: v })} label={c.visible ? "מוצגת" : "מוסתרת"} />
                <Toggle on={c.show_on_home} onChange={(v) => patch(c.slug, { show_on_home: v })} label="בדף הבית" />
                <Btn variant="outline" onClick={() => { setOpen(c.slug); setMsg(null); }}>עריכה</Btn>
                <button className="text-sm text-wax" onClick={() => remove(c)}>מחיקה</button>
              </Card>
            ),
          )}
        </div>
      )}
    </div>
  );
}

function Editor({
  initial,
  isNew = false,
  products,
  onSave,
  onCancel,
}: {
  initial: CategoryRow;
  isNew?: boolean;
  products: P[];
  onSave: (r: CategoryRow) => void;
  onCancel: () => void;
}) {
  const [c, setC] = useState<CategoryRow>(initial);
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof CategoryRow>(k: K, v: CategoryRow[K]) => setC((x) => ({ ...x, [k]: v }));

  // option groups used by the products in this category → possible filters
  const groups = useMemo(() => {
    const m = new Map<string, string>();
    for (const p of products) if (p.category === c.slug) for (const g of p.options ?? []) if (!m.has(g.id)) m.set(g.id, g.label);
    for (const f of c.filters) if (!m.has(f)) m.set(f, f);
    return [...m.entries()];
  }, [products, c.slug, c.filters]);

  function toggleFilter(id: string) {
    set("filters", c.filters.includes(id) ? c.filters.filter((f) => f !== id) : [...c.filters, id]);
  }

  async function pickImage(f: File) {
    setBusy(true);
    const url = await uploadImage(f, "categories");
    if (url) set("image_url", url);
    setBusy(false);
  }

  return (
    <Card className="flex flex-col gap-4 border-gold">
      <h2 className="font-serif text-2xl font-bold">{isNew ? "קטגוריה חדשה" : `עריכת "${initial.name}"`}</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="שם הקטגוריה"><input className={inputCls} value={c.name} placeholder="למשל: מזוזות" onChange={(e) => set("name", e.target.value)} /></Field>
        <Field label="כתובת בחנות (באנגלית)" hint={isNew ? "יופיע בכתובת: /shop/…  למשל mezuzot" : "לא ניתן לשנות אחרי יצירה, כי מוצרים מקושרים אליה"}>
          <input className={inputCls} dir="ltr" value={c.slug} disabled={!isNew} onChange={(e) => set("slug", e.target.value)} />
        </Field>
      </div>
      <Field label="פסקת פתיחה" hint="מוצגת בראש עמוד הקטגוריה ובכרטיס בדף הבית">
        <textarea className={inputCls} rows={2} value={c.intro ?? ""} onChange={(e) => set("intro", e.target.value)} />
      </Field>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold">מסננים בחנות</span>
        {groups.length === 0 ? (
          <p className="text-sm text-muted">{isNew ? "אחרי שתוסיף מוצרים עם אפשרויות לקטגוריה, תוכל לבחור כאן לפי מה הלקוחות יסננו." : "למוצרים בקטגוריה הזו עדיין אין אפשרויות (גודל, כתב…)."}</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {groups.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => toggleFilter(id)}
                className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${c.filters.includes(id) ? "border-ink bg-ink text-parchment" : "border-line bg-white"}`}
              >
                {c.filters.includes(id) ? "✓ " : ""}{label}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-end gap-4">
        {c.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={c.image_url} alt="" className="h-24 w-32 rounded object-cover" />
        )}
        <label className="cursor-pointer rounded-md border-[1.5px] border-dashed border-gold px-5 py-2.5 text-sm font-bold text-gold">
          {busy ? <><Spin />מעלה…</> : c.image_url ? "החלפת תמונה" : "העלאת תמונה"}
          <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && pickImage(e.target.files[0])} />
        </label>
        {c.image_url && <button className="text-sm text-wax" onClick={() => set("image_url", null)}>הסרת התמונה</button>}
      </div>
      <div className="flex flex-wrap gap-6">
        <Toggle on={c.visible} onChange={(v) => set("visible", v)} label="מוצגת באתר" />
        <Toggle on={c.show_on_home} onChange={(v) => set("show_on_home", v)} label="מוצגת בדף הבית" />
      </div>
      <div className="flex gap-3">
        <Btn onClick={() => onSave(c)} disabled={busy}>שמירה</Btn>
        <Btn variant="outline" onClick={onCancel}>ביטול</Btn>
      </div>
    </Card>
  );
}
