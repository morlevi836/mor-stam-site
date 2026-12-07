"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-browser";
import { Btn, Card, Field, Toggle, inputCls, refreshSite, Spin } from "./ui";
import { uploadImage } from "./shared";

type T = { id?: number; name: string; city: string | null; product: string | null; text: string; visible: boolean; sort: number };
type G = { id: number; image_url: string; caption: string | null; category: string | null; visible: boolean; sort: number };

export default function Content() {
  return (
    <div className="flex flex-col gap-8">
      <h1 className="font-serif text-[28px] font-bold leading-tight md:text-4xl">תוכן האתר</h1>
      <div className="flex flex-wrap gap-2 text-sm">
        {[["testimonials", "המלצות"], ["gallery", "גלריה"], ["faq", "שאלות נפוצות"], ["certs", "תעודות והסכמות"]].map(([id, l]) => (
          <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); }} className="rounded-full border border-line bg-white px-4 py-1.5 font-semibold hover:border-gold">{l}</a>
        ))}
      </div>
      <div id="testimonials"><Testimonials /></div>
      <div id="gallery"><Gallery /></div>
      <div id="faq"><Faqs /></div>
      <div id="certs"><Certificates /></div>
    </div>
  );
}

function Testimonials() {
  const [rows, setRows] = useState<T[]>([]);
  const [draft, setDraft] = useState<T>({ name: "", city: "", product: "", text: "", visible: true, sort: 0 });

  const load = useCallback(async () => {
    const { data } = await supabase().from("testimonials").select("*").order("sort").order("id", { ascending: false });
    setRows((data as T[]) ?? []);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  async function add() {
    if (!draft.name || !draft.text) return;
    await supabase().from("testimonials").insert(draft);
    setDraft({ name: "", city: "", product: "", text: "", visible: true, sort: 0 });
    await refreshSite(["content"]);
    load();
  }
  async function update(id: number, patch: Partial<T>) {
    await supabase().from("testimonials").update(patch).eq("id", id);
    await refreshSite(["content"]);
    load();
  }
  async function remove(id: number) {
    if (!confirm("למחוק את ההמלצה?")) return;
    await supabase().from("testimonials").delete().eq("id", id);
    await refreshSite(["content"]);
    load();
  }

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="font-serif text-2xl font-bold">המלצות לקוחות</h2>
      <p className="text-sm text-muted">מוצגות בדף הבית. הכנס רק המלצות אמיתיות, ורצוי באישור הלקוח.</p>
      <div className="grid gap-3 md:grid-cols-3">
        <Field label="שם הלקוח"><input className={inputCls} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></Field>
        <Field label="עיר (לא חובה)"><input className={inputCls} value={draft.city ?? ""} onChange={(e) => setDraft({ ...draft, city: e.target.value })} /></Field>
        <Field label="מה קנה (לא חובה)"><input className={inputCls} value={draft.product ?? ""} onChange={(e) => setDraft({ ...draft, product: e.target.value })} /></Field>
      </div>
      <Field label="ההמלצה"><textarea className={inputCls} rows={3} value={draft.text} onChange={(e) => setDraft({ ...draft, text: e.target.value })} /></Field>
      <div><Btn onClick={add}>הוספת המלצה</Btn></div>
      {rows.length > 0 && (
        <ul className="divide-y divide-line">
          {rows.map((t) => (
            <li key={t.id} className="flex flex-wrap items-start gap-4 py-3">
              <div className="min-w-0 flex-1">
                <p>״{t.text}״</p>
                <p className="text-sm text-muted">{t.name}{t.city ? ` · ${t.city}` : ""}{t.product ? ` · ${t.product}` : ""}</p>
              </div>
              <Toggle on={t.visible} onChange={(v) => update(t.id!, { visible: v })} label={t.visible ? "מוצג" : "מוסתר"} />
              <button className="text-sm text-wax" onClick={() => remove(t.id!)}>מחיקה</button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function Gallery() {
  const [rows, setRows] = useState<G[]>([]);
  const [busy, setBusy] = useState(false);
  const [category, setCategory] = useState("");

  const load = useCallback(async () => {
    const { data } = await supabase().from("gallery").select("*").order("sort").order("id", { ascending: false });
    setRows((data as G[]) ?? []);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  async function upload(files: FileList) {
    setBusy(true);
    const sb = supabase();
    for (const f of Array.from(files)) {
      const path = `gallery/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${f.name.split(".").pop() ?? "jpg"}`;
      const { error } = await sb.storage.from("images").upload(path, f);
      if (error) {
        alert("העלאה נכשלה: " + error.message);
        continue;
      }
      await sb.from("gallery").insert({ image_url: sb.storage.from("images").getPublicUrl(path).data.publicUrl, category: category || null });
    }
    setBusy(false);
    await refreshSite(["content"]);
    load();
  }
  async function update(id: number, patch: Partial<G>) {
    await supabase().from("gallery").update(patch).eq("id", id);
    await refreshSite(["content"]);
    load();
  }
  async function remove(id: number) {
    if (!confirm("למחוק את התמונה מהגלריה?")) return;
    await supabase().from("gallery").delete().eq("id", id);
    await refreshSite(["content"]);
    load();
  }

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="font-serif text-2xl font-bold">גלריה</h2>
      <div className="flex flex-wrap items-end gap-3">
        <Field label="נושא לתמונות שמעלים עכשיו (לא חובה)"><input className={`${inputCls} w-56`} value={category} placeholder="מזוזות" onChange={(e) => setCategory(e.target.value)} /></Field>
        <label className="cursor-pointer rounded-md border-[1.5px] border-dashed border-gold px-5 py-2.5 text-sm font-bold text-gold">
          {busy ? <><Spin />מעלה…</> : "העלאת תמונות"}
          <input type="file" accept="image/*" multiple className="hidden" disabled={busy} onChange={(e) => e.target.files && upload(e.target.files)} />
        </label>
      </div>
      {rows.length === 0 ? (
        <p className="text-muted">אין עדיין תמונות. כל עוד הגלריה ריקה, באתר מוצגים מקומות שמורים.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {rows.map((g) => (
            <div key={g.id} className={`flex flex-col gap-2 rounded-lg border border-line p-2 ${g.visible ? "" : "opacity-50"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.image_url} alt="" className="aspect-square w-full rounded object-cover" />
              <input className={`${inputCls} text-sm`} placeholder="כיתוב" defaultValue={g.caption ?? ""} onBlur={(e) => e.target.value !== (g.caption ?? "") && update(g.id, { caption: e.target.value || null })} />
              <div className="flex items-center justify-between">
                <Toggle on={g.visible} onChange={(v) => update(g.id, { visible: v })} />
                <button className="text-sm text-wax" onClick={() => remove(g.id)}>מחיקה</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

// ---------- FAQ

type F = { id: number; grp: string; question: string; answer: string; visible: boolean; sort: number };

function Faqs() {
  const [rows, setRows] = useState<F[]>([]);
  const [draft, setDraft] = useState({ grp: "", question: "", answer: "" });
  const [edit, setEdit] = useState<F | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase().from("faqs").select("*").order("sort").order("id");
    setRows((data as F[]) ?? []);
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  const after = async () => {
    await refreshSite(["content"]);
    load();
  };

  async function add() {
    if (!draft.question || !draft.answer) return;
    await supabase().from("faqs").insert({ ...draft, grp: draft.grp || "כללי", sort: (rows.at(-1)?.sort ?? 0) + 1 });
    setDraft({ grp: draft.grp, question: "", answer: "" });
    after();
  }
  async function update(id: number, patch: Partial<F>) {
    await supabase().from("faqs").update(patch).eq("id", id);
    after();
  }
  async function remove(id: number) {
    if (!confirm("למחוק את השאלה?")) return;
    await supabase().from("faqs").delete().eq("id", id);
    after();
  }
  async function move(i: number, dir: -1 | 1) {
    const list = [...rows];
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    await Promise.all(list.map((r, k) => supabase().from("faqs").update({ sort: k }).eq("id", r.id)));
    after();
  }
  const groups = [...new Set(rows.map((r) => r.grp))];

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="font-serif text-2xl font-bold">שאלות נפוצות</h2>
      <p className="text-sm text-muted">מוצגות בעמוד &quot;שאלות נפוצות&quot;, מקובצות לפי נושא.</p>
      <div className="grid gap-3 md:grid-cols-3">
        <Field label="נושא" hint="למשל: מזוזות, משלוחים">
          <input className={inputCls} list="faq-groups" value={draft.grp} onChange={(e) => setDraft({ ...draft, grp: e.target.value })} />
          <datalist id="faq-groups">{groups.map((g) => <option key={g} value={g} />)}</datalist>
        </Field>
        <div className="md:col-span-2"><Field label="שאלה"><input className={inputCls} value={draft.question} onChange={(e) => setDraft({ ...draft, question: e.target.value })} /></Field></div>
      </div>
      <Field label="תשובה"><textarea className={inputCls} rows={2} value={draft.answer} onChange={(e) => setDraft({ ...draft, answer: e.target.value })} /></Field>
      <div><Btn onClick={add}>הוספת שאלה</Btn></div>
      {rows.length > 0 && (
        <ul className="divide-y divide-line">
          {rows.map((f, i) =>
            edit?.id === f.id ? (
              <li key={f.id} className="flex flex-col gap-2 py-3">
                <div className="grid gap-2 md:grid-cols-3">
                  <input className={inputCls} value={edit.grp} onChange={(e) => setEdit({ ...edit, grp: e.target.value })} />
                  <input className={`${inputCls} md:col-span-2`} value={edit.question} onChange={(e) => setEdit({ ...edit, question: e.target.value })} />
                </div>
                <textarea className={inputCls} rows={2} value={edit.answer} onChange={(e) => setEdit({ ...edit, answer: e.target.value })} />
                <div className="flex gap-2">
                  <Btn onClick={async () => { await update(f.id, { grp: edit.grp, question: edit.question, answer: edit.answer }); setEdit(null); }}>שמירה</Btn>
                  <Btn variant="outline" onClick={() => setEdit(null)}>ביטול</Btn>
                </div>
              </li>
            ) : (
              <li key={f.id} className={`flex flex-wrap items-start gap-3 py-3 ${f.visible ? "" : "opacity-50"}`}>
                <div className="flex flex-col text-xs">
                  <button className="text-muted disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)}>▲</button>
                  <button className="text-muted disabled:opacity-30" disabled={i === rows.length - 1} onClick={() => move(i, 1)}>▼</button>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-gold">{f.grp}</p>
                  <p className="font-semibold">{f.question}</p>
                  <p className="text-sm text-muted">{f.answer}</p>
                </div>
                <Toggle on={f.visible} onChange={(v) => update(f.id, { visible: v })} />
                <button className="text-sm" onClick={() => setEdit(f)}>עריכה</button>
                <button className="text-sm text-wax" onClick={() => remove(f.id)}>מחיקה</button>
              </li>
            ),
          )}
        </ul>
      )}
    </Card>
  );
}

// ---------- certificates & approbations

type C = { id: number; title: string; subtitle: string | null; image_url: string | null; visible: boolean; sort: number };

function Certificates() {
  const [rows, setRows] = useState<C[]>([]);
  const [draft, setDraft] = useState({ title: "", subtitle: "" });
  const [busy, setBusy] = useState<number | "new" | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase().from("certificates").select("*").order("sort").order("id");
    setRows((data as C[]) ?? []);
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  const after = async () => {
    await refreshSite(["content"]);
    load();
  };

  async function add(file?: File) {
    if (!draft.title) return alert("כתוב קודם כותרת, למשל: תעודת הסמכה");
    setBusy("new");
    const image_url = file ? await uploadImage(file, "certificates") : null;
    await supabase().from("certificates").insert({ ...draft, subtitle: draft.subtitle || null, image_url, sort: (rows.at(-1)?.sort ?? 0) + 1 });
    setDraft({ title: "", subtitle: "" });
    setBusy(null);
    after();
  }
  async function update(id: number, patch: Partial<C>) {
    await supabase().from("certificates").update(patch).eq("id", id);
    after();
  }
  async function replaceImage(id: number, file: File) {
    setBusy(id);
    const url = await uploadImage(file, "certificates");
    if (url) await update(id, { image_url: url });
    setBusy(null);
  }
  async function remove(id: number) {
    if (!confirm("למחוק?")) return;
    await supabase().from("certificates").delete().eq("id", id);
    after();
  }

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="font-serif text-2xl font-bold">תעודות והסכמות</h2>
      <p className="text-sm text-muted">מוצגות בעמוד &quot;אודות&quot;. הראשונה ברשימה מוצגת גם בדף הבית ליד התמונה שלך.</p>
      <div className="grid gap-3 md:grid-cols-2">
        <Field label="כותרת"><input className={inputCls} value={draft.title} placeholder="תעודת הסמכה לסופר סת״ם" onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></Field>
        <Field label="מאת (לא חובה)"><input className={inputCls} value={draft.subtitle} placeholder="מכון עליה" onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })} /></Field>
      </div>
      <div className="flex flex-wrap gap-3">
        <label className="cursor-pointer rounded-md bg-ink px-4 py-2.5 text-sm font-bold text-parchment">
          {busy === "new" ? <><Spin />מעלה…</> : "הוספה עם סריקה"}
          <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && add(e.target.files[0])} />
        </label>
        <Btn variant="outline" onClick={() => add()}>הוספה בלי תמונה (אעלה אחר כך)</Btn>
      </div>
      {rows.length > 0 && (
        <div className="grid gap-4 md:grid-cols-3">
          {rows.map((c) => (
            <div key={c.id} className={`flex flex-col gap-2 rounded-lg border border-line p-3 ${c.visible ? "" : "opacity-50"}`}>
              {c.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.image_url} alt="" className="aspect-[3/2] w-full rounded object-contain bg-page" />
              ) : (
                <div className="flex aspect-[3/2] items-center justify-center rounded bg-scroll text-sm text-muted">אין סריקה</div>
              )}
              <input className={inputCls} defaultValue={c.title} onBlur={(e) => e.target.value && e.target.value !== c.title && update(c.id, { title: e.target.value })} />
              <input className={inputCls} placeholder="מאת" defaultValue={c.subtitle ?? ""} onBlur={(e) => e.target.value !== (c.subtitle ?? "") && update(c.id, { subtitle: e.target.value || null })} />
              <div className="flex items-center justify-between text-sm">
                <label className="cursor-pointer font-semibold text-gold">
                  {busy === c.id ? <><Spin />מעלה…</> : c.image_url ? "החלפת סריקה" : "העלאת סריקה"}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && replaceImage(c.id, e.target.files[0])} />
                </label>
                <Toggle on={c.visible} onChange={(v) => update(c.id, { visible: v })} />
                <button className="text-wax" onClick={() => remove(c.id)}>מחיקה</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
