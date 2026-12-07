"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/lib/supabase-browser";
import { ARTICLES } from "@/lib/articles";
import ArticleBody from "@/components/ArticleBody";
import { Btn, Card, Empty, Field, Toggle, go, inputCls, refreshSite, Loading, Spin } from "./ui";
import { uploadImage } from "./shared";

type Row = {
  id?: number;
  slug: string;
  title: string;
  tag: string | null;
  tags: string[];
  excerpt: string | null;
  body: string | null;
  read_minutes: number;
  image_url: string | null;
  featured: boolean;
  published: boolean;
  published_at: string | null;
  sort: number;
};

const EMPTY: Row = { slug: "", title: "", tag: "", tags: [], excerpt: "", body: "", read_minutes: 4, image_url: null, featured: false, published: false, published_at: null, sort: 100 };

const starterRow = (a: (typeof ARTICLES)[number], sort: number, now: string) => ({
  slug: a.slug,
  title: a.title,
  tag: a.tag,
  tags: a.tags ?? [],
  excerpt: a.excerpt,
  body: a.body.join("\n"),
  read_minutes: a.readMinutes,
  featured: !!a.featured,
  published: true,
  published_at: now,
  sort,
});

/** about 200 words a minute */
const minutesFor = (body: string) => Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 200));

export default function Articles({ id }: { id?: string }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [tag, setTag] = useState("");

  const load = useCallback(async () => {
    const { data } = await supabase().from("articles").select("*").order("sort").order("id", { ascending: false });
    setRows(((data as Row[]) ?? []).map((r) => ({ ...r, tags: r.tags ?? [] })));
    setLoading(false);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const allTags = useMemo(() => [...new Set(rows.flatMap((r) => r.tags))].sort(), [rows]);
  const missing = ARTICLES.filter((a) => !rows.some((r) => r.slug === a.slug));

  async function importMissing() {
    const now = new Date().toISOString();
    const base = rows.length ? Math.max(...rows.map((r) => r.sort ?? 0)) + 1 : 0;
    const { error } = await supabase().from("articles").insert(missing.map((a, i) => starterRow(a, base + i, now)));
    if (error) return alert(error.message);
    await refreshSite(["articles"]);
    load();
  }

  async function quick(r: Row, patch: Partial<Row>) {
    await supabase().from("articles").update(patch).eq("id", r.id!);
    await refreshSite(["articles"]);
    load();
  }

  async function move(i: number, dir: -1 | 1) {
    const list = [...rows];
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    await Promise.all(list.map((r, k) => supabase().from("articles").update({ sort: k }).eq("id", r.id!)));
    await refreshSite(["articles"]);
    load();
  }

  if (id) {
    if (loading) return <Loading rows={3} />;
    const row = id === "new" ? null : rows.find((r) => String(r.id) === id);
    if (id !== "new" && !row) return <Empty>המאמר לא נמצא.</Empty>;
    return <Editor initial={row ?? null} onSaved={load} allTags={allTags} topics={[...new Set(rows.map((r) => r.tag).filter(Boolean) as string[])]} />;
  }

  const shown = rows.filter(
    (r) => (!tag || r.tags.includes(tag) || r.tag === tag) && (!q || (r.title + " " + (r.excerpt ?? "")).includes(q)),
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-[28px] font-bold leading-tight md:text-4xl">מאמרים</h1>
        <div className="flex flex-wrap gap-2">
          {rows.length > 0 && missing.length > 0 && (
            <Btn variant="gold" onClick={importMissing}>+ הוספת {missing.length} מאמרים מוכנים</Btn>
          )}
          <Btn onClick={() => go("/articles/new")}>+ מאמר חדש</Btn>
        </div>
      </div>
      {loading ? (
        <Loading />
      ) : rows.length === 0 ? (
        <Empty>
          <p className="mb-4">עדיין אין מאמרים – עמוד המאמרים באתר ריק. אפשר לכתוב מאמר חדש, או לייבא {ARTICLES.length} מאמרים מוכנים ולערוך אותם.</p>
          <Btn variant="gold" onClick={importMissing}>ייבוא {ARTICLES.length} מאמרים מוכנים</Btn>
        </Empty>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <input className={`${inputCls} w-60`} placeholder="חיפוש מאמר…" value={q} onChange={(e) => setQ(e.target.value)} />
            {["", ...allTags].map((t) => (
              <button key={t || "all"} onClick={() => setTag(t)} className={`rounded-full border px-3 py-1 text-sm font-semibold ${tag === t ? "border-ink bg-ink text-parchment" : "border-line bg-white"}`}>
                {t ? `#${t}` : "הכל"}
              </button>
            ))}
          </div>
          <div className="divide-y divide-line rounded-xl border border-line bg-white">
            {shown.map((r) => {
              const i = rows.indexOf(r);
              return (
                <div key={r.id} className="flex flex-wrap items-center gap-4 p-4 hover:bg-page">
                  <div className="flex flex-col text-xs">
                    <button className="text-muted disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)}>▲</button>
                    <button className="text-muted disabled:opacity-30" disabled={i === rows.length - 1} onClick={() => move(i, 1)}>▼</button>
                  </div>
                  {r.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.image_url} alt="" className="h-12 w-16 rounded object-cover" />
                  ) : (
                    <div className="h-12 w-16 rounded bg-scroll" />
                  )}
                  <a href={`#/articles/${r.id}`} className="min-w-0 flex-1">
                    <span className="block font-serif text-xl font-bold hover:text-gold">{r.title}</span>
                    <span className="text-sm text-gold">{r.tag}</span>
                    {r.tags.length > 0 && <span className="mr-2 text-xs text-muted">{r.tags.map((t) => `#${t}`).join(" ")}</span>}
                  </a>
                  <button title="מאמר מומלץ (מוצג בגדול בראש עמוד המאמרים)" onClick={() => quick(r, { featured: !r.featured })} className={`text-xl ${r.featured ? "text-gold" : "text-line"}`}>★</button>
                  <Toggle on={r.published} onChange={(v) => quick(r, { published: v, published_at: v ? r.published_at ?? new Date().toISOString() : r.published_at })} label={r.published ? "מפורסם" : "טיוטה"} />
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function TagInput({ value, onChange, suggestions }: { value: string[]; onChange: (v: string[]) => void; suggestions: string[] }) {
  const [text, setText] = useState("");
  const add = (t: string) => {
    const clean = t.trim().replace(/^#/, "");
    if (clean && !value.includes(clean)) onChange([...value, clean]);
    setText("");
  };
  const rest = suggestions.filter((s) => !value.includes(s) && (!text || s.includes(text)));
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-1.5">
        {value.map((t) => (
          <span key={t} className="flex items-center gap-1 rounded-full bg-ink px-3 py-1 text-sm text-parchment">
            #{t}
            <button aria-label={`הסרת ${t}`} className="text-gold-light" onClick={() => onChange(value.filter((x) => x !== t))}>✕</button>
          </span>
        ))}
      </div>
      <input
        className={inputCls}
        placeholder="תגית חדשה + Enter"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add(text);
          }
        }}
        onBlur={() => text && add(text)}
      />
      {rest.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {rest.slice(0, 12).map((s) => (
            <button key={s} type="button" onClick={() => add(s)} className="rounded-full border border-line px-2.5 py-0.5 text-xs hover:border-gold">
              + {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const TOOLS: [string, string, string][] = [
  ["כותרת", "## ", "כותרת משנה"],
  ["כותרת קטנה", "### ", "כותרת קטנה"],
  ["רשימה", "- ", "פריט ברשימה"],
  ["ציטוט", "> ", "ציטוט או פסוק"],
  ["טיפ מודגש", "! ", "טיפ חשוב"],
];

function Editor({ initial, onSaved, allTags, topics }: { initial: Row | null; onSaved: () => void; allTags: string[]; topics: string[] }) {
  const [a, setA] = useState<Row>(initial ?? { ...EMPTY, slug: `article-${Date.now().toString(36)}` });
  const [msg, setMsg] = useState<string | null>(null);
  const [view, setView] = useState<"edit" | "preview" | "split">("split");
  const [busy, setBusy] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const set = <K extends keyof Row>(k: K, v: Row[K]) => {
    setA((x) => ({ ...x, [k]: v }));
    setMsg(null);
  };

  function insert(prefix: string, sample: string) {
    const el = area.current;
    const body = a.body ?? "";
    const pos = el?.selectionStart ?? body.length;
    const end = el?.selectionEnd ?? pos;
    const chosen = body.slice(pos, end) || sample;
    const before = body.slice(0, pos);
    const lineStart = before.length === 0 || before.endsWith("\n") ? "" : "\n";
    const next = before + lineStart + prefix + chosen + "\n" + body.slice(end);
    set("body", next);
    requestAnimationFrame(() => {
      el?.focus();
      const at = (before + lineStart + prefix).length;
      el?.setSelectionRange(at, at + chosen.length);
    });
  }

  async function save() {
    if (!a.title.trim()) return setMsg("חסרה כותרת.");
    if (!a.slug) return setMsg("חסרה כתובת (slug).");
    setBusy(true);
    const { id, ...f } = a;
    const fields = { ...f, published_at: f.published ? f.published_at ?? new Date().toISOString() : f.published_at };
    const sb = supabase();
    const res = id ? await sb.from("articles").update(fields).eq("id", id).select().single() : await sb.from("articles").insert(fields).select().single();
    setBusy(false);
    if (res.error) return setMsg(res.error.code === "23505" ? "כבר יש מאמר עם הכתובת הזו – שנה את ה־slug." : res.error.message);
    await refreshSite(["articles"]);
    onSaved();
    if (!id) go(`/articles/${(res.data as Row).id}`);
    else setMsg("נשמר ✓");
  }

  async function remove() {
    if (!a.id || !confirm(`למחוק את "${a.title}"?`)) return;
    await supabase().from("articles").delete().eq("id", a.id);
    await refreshSite(["articles"]);
    onSaved();
    go("/articles");
  }

  async function cover(f: File) {
    setBusy(true);
    const url = await uploadImage(f, "articles");
    if (url) set("image_url", url);
    setBusy(false);
  }

  const lines = (a.body ?? "").split("\n");

  return (
    <div className="flex flex-col gap-5">
      <a href="#/articles" className="text-sm font-bold text-gold">→ חזרה למאמרים</a>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-[28px] font-bold leading-tight md:text-4xl">{initial ? "עריכת מאמר" : "מאמר חדש"}</h1>
        <div className="flex items-center gap-3">
          {msg && <span className="text-sm">{msg}</span>}
          {a.id && a.published && <a href={`/articles/${a.slug}`} target="_blank" className="text-sm font-bold text-gold">צפייה באתר ↗</a>}
          <Btn onClick={save} disabled={busy}>{a.published ? "שמירה ופרסום" : "שמירת טיוטה"}</Btn>
        </div>
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-5">
          <Card className="flex flex-col gap-4">
            <Field label="כותרת המאמר">
              <input className={`${inputCls} font-serif text-2xl font-bold`} value={a.title} placeholder="למשל: איך בוחרים מזוזה?" onChange={(e) => set("title", e.target.value)} />
            </Field>
            <Field label="תקציר" hint="2–3 שורות. מוצג בכרטיס המאמר, בראש המאמר ובתוצאות של גוגל.">
              <textarea className={inputCls} rows={2} value={a.excerpt ?? ""} onChange={(e) => set("excerpt", e.target.value)} />
            </Field>
          </Card>
          <Card className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-xl font-bold">תוכן המאמר</h2>
              <div className="flex overflow-hidden rounded-md border border-line text-sm">
                {(
                  [
                    ["edit", "עריכה"],
                    ["split", "עריכה + תצוגה"],
                    ["preview", "תצוגה מקדימה"],
                  ] as const
                ).map(([k, l]) => (
                  <button key={k} onClick={() => setView(k)} className={`px-3 py-1.5 font-semibold ${view === k ? "bg-ink text-parchment" : "bg-white"}`}>{l}</button>
                ))}
              </div>
            </div>
            {view !== "preview" && (
              <div className="flex flex-wrap gap-1.5">
                {TOOLS.map(([l, pre, sample]) => (
                  <button key={l} onClick={() => insert(pre, sample)} className="rounded-md border border-line bg-page px-3 py-1 text-sm font-semibold hover:border-gold">
                    {l}
                  </button>
                ))}
                <span className="self-center text-xs text-muted">כל שורה = פסקה. מסמנים טקסט ולוחצים כדי להפוך אותו לכותרת/ציטוט.</span>
              </div>
            )}
            <div className={`grid gap-4 ${view === "split" ? "lg:grid-cols-2" : ""}`}>
              {view !== "preview" && (
                <textarea ref={area} className={`${inputCls} min-h-[520px] text-lg leading-8`} value={a.body ?? ""} onChange={(e) => set("body", e.target.value)} />
              )}
              {view !== "edit" && (
                <div className="max-h-[620px] overflow-y-auto rounded-md border border-line bg-page p-5">
                  <h1 className="mb-2 font-serif text-3xl font-bold">{a.title || "כותרת"}</h1>
                  {a.excerpt && <p className="mb-4 text-muted">{a.excerpt}</p>}
                  <ArticleBody lines={lines} />
                </div>
              )}
            </div>
            <p className="text-xs text-muted">{(a.body ?? "").split(/\s+/).filter(Boolean).length} מילים · כ־{minutesFor(a.body ?? "")} דקות קריאה</p>
          </Card>
        </div>
        <div className="flex flex-col gap-5">
          <Card className="flex h-fit flex-col gap-4">
            <Toggle on={a.published} onChange={(v) => set("published", v)} label={a.published ? "מפורסם באתר" : "טיוטה (לא מוצג)"} />
            <Toggle on={a.featured} onChange={(v) => set("featured", v)} label="מאמר מומלץ (מוצג בגדול)" />
            <Field label="נושא ראשי" hint="מוצג מעל הכותרת">
              <input className={inputCls} list="topics" value={a.tag ?? ""} placeholder="הלכות מזוזה" onChange={(e) => set("tag", e.target.value)} />
              <datalist id="topics">{topics.map((t) => <option key={t} value={t} />)}</datalist>
            </Field>
            <Field label="תגיות" hint="לסינון בעמוד המאמרים ולהצגת מאמרים קשורים">
              <TagInput value={a.tags} onChange={(v) => set("tags", v)} suggestions={allTags} />
            </Field>
          </Card>
          <Card className="flex h-fit flex-col gap-3">
            <h2 className="font-serif text-lg font-bold">תמונה ראשית</h2>
            {a.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={a.image_url} alt="" className="aspect-[16/9] w-full rounded object-cover" />
            ) : (
              <div className="flex aspect-[16/9] items-center justify-center rounded bg-scroll text-sm text-muted">אין תמונה</div>
            )}
            <div className="flex items-center gap-3">
              <label className="cursor-pointer rounded-md border-[1.5px] border-dashed border-gold px-4 py-2 text-sm font-bold text-gold">
                {busy ? <><Spin />מעלה…</> : a.image_url ? "החלפה" : "העלאה"}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && cover(e.target.files[0])} />
              </label>
              {a.image_url && <button className="text-sm text-wax" onClick={() => set("image_url", null)}>הסרה</button>}
            </div>
          </Card>
          <Card className="flex h-fit flex-col gap-4">
            <Field label="כתובת (slug, באנגלית)" hint={`/articles/${a.slug}`}>
              <input className={inputCls} dir="ltr" value={a.slug} onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} />
            </Field>
            <Field label="דקות קריאה">
              <div className="flex items-center gap-2">
                <input className={`${inputCls} w-20`} inputMode="numeric" value={a.read_minutes} onChange={(e) => set("read_minutes", Number(e.target.value) || 1)} />
                <button className="text-sm font-bold text-gold" onClick={() => set("read_minutes", minutesFor(a.body ?? ""))}>חישוב אוטומטי</button>
              </div>
            </Field>
            {a.id && <Btn variant="danger" onClick={remove}>מחיקת המאמר</Btn>}
          </Card>
        </div>
      </div>
    </div>
  );
}
