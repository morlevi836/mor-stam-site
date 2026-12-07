"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-browser";

/** The logged-in admin's name in the sidebar – big name, small email, click to edit */
export default function MyName({ email, userId }: { email: string; userId: string }) {
  const [name, setName] = useState<string | null>(null);
  const [edit, setEdit] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const sb = supabase();
    Promise.all([
      sb.from("profiles").select("full_name").eq("id", userId).maybeSingle(),
      sb.from("admins").select("name").eq("email", email.toLowerCase()).maybeSingle(),
    ]).then(([p, a]) => {
      const n = (p.data?.full_name as string) || (a.data?.name as string) || "";
      setName(n);
      if (!n) setEdit(true);
    });
  }, [email, userId]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const n = draft.trim();
    if (!n) return;
    setBusy(true);
    const sb = supabase();
    await Promise.all([
      sb.from("profiles").upsert({ id: userId, email: email.toLowerCase(), full_name: n }),
      sb.from("admins").update({ name: n }).eq("email", email.toLowerCase()),
    ]);
    setName(n);
    setEdit(false);
    setBusy(false);
  }

  if (name === null) return <div className="skeleton h-12 w-full opacity-30" />;
  if (edit)
    return (
      <form onSubmit={save} className="flex flex-col gap-2">
        <label className="text-xs text-gold-light">איך לקרוא לך?</label>
        <input
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="השם שלך"
          className="rounded-md border border-gold/40 bg-white/10 px-3 py-2 text-parchment outline-none placeholder:text-parchment/40 focus:border-gold"
        />
        <div className="flex gap-3 text-sm">
          <button disabled={busy} className="rounded bg-gold px-3 py-1 font-bold text-white">{busy ? "שומר…" : "שמירה"}</button>
          {name && <button type="button" onClick={() => setEdit(false)} className="text-[#a39a8e]">ביטול</button>}
        </div>
      </form>
    );
  return (
    <button onClick={() => { setDraft(name); setEdit(true); }} className="group flex items-center gap-3 text-start" title="שינוי השם">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold font-serif text-xl font-bold text-white">{name.trim()[0]}</span>
      <span className="min-w-0">
        <span className="block truncate font-serif text-xl font-bold text-parchment">{name}</span>
        <span dir="ltr" className="block truncate text-right text-xs text-[#a39a8e]">{email}</span>
      </span>
      <span className="text-xs text-gold-light opacity-0 transition-opacity group-hover:opacity-100">✎</span>
    </button>
  );
}
