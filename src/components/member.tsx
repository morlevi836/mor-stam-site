"use client";

// Registered customers ("מועדון הלקוחות"): login state, profile and favourites.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase-browser";

export type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  city: string | null;
  address: string | null;
  marketing: boolean;
};

type Member = {
  /** undefined = still checking */
  session: Session | null | undefined;
  profile: Profile | null;
  favorites: Set<string>;
  toggleFavorite: (slug: string) => Promise<"added" | "removed" | "login">;
  saveProfile: (p: Partial<Profile>) => Promise<string | null>;
  signOut: () => Promise<void>;
  /** access token to send with requests, so they are linked to the account */
  token: string | null;
};

const Ctx = createContext<Member | null>(null);
export function useMember() {
  const m = useContext(Ctx);
  if (!m) throw new Error("useMember outside MemberProvider");
  return m;
}

export function MemberProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  useEffect(() => {
    const sb = supabase();
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const uid = session?.user.id;
  useEffect(() => {
    if (!uid) {
      setProfile(null);
      setFavorites(new Set());
      return;
    }
    const sb = supabase();
    sb.from("profiles").select("*").eq("id", uid).maybeSingle().then(({ data }) => setProfile((data as Profile) ?? null));
    sb.from("favorites").select("product_slug").then(({ data }) => setFavorites(new Set((data ?? []).map((r) => r.product_slug as string))));
  }, [uid]);

  const toggleFavorite = useCallback(
    async (slug: string) => {
      if (!uid) return "login" as const;
      const sb = supabase();
      if (favorites.has(slug)) {
        setFavorites((f) => new Set([...f].filter((x) => x !== slug)));
        await sb.from("favorites").delete().eq("user_id", uid).eq("product_slug", slug);
        return "removed" as const;
      }
      setFavorites((f) => new Set([...f, slug]));
      await sb.from("favorites").insert({ user_id: uid, product_slug: slug });
      return "added" as const;
    },
    [uid, favorites],
  );

  const saveProfile = useCallback(
    async (p: Partial<Profile>) => {
      if (!uid) return "לא מחובר";
      const { data, error } = await supabase()
        .from("profiles")
        .upsert({ ...p, id: uid, email: session?.user.email?.toLowerCase() })
        .select()
        .single();
      if (error) return error.message;
      setProfile(data as Profile);
      return null;
    },
    [uid, session],
  );

  const value = useMemo<Member>(
    () => ({
      session,
      profile,
      favorites,
      toggleFavorite,
      saveProfile,
      signOut: async () => {
        await supabase().auth.signOut();
      },
      token: session?.access_token ?? null,
    }),
    [session, profile, favorites, toggleFavorite, saveProfile],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Heart button to save a product to favourites */
export function FavoriteButton({ slug, className = "" }: { slug: string; className?: string }) {
  const m = useMember();
  const on = m.favorites.has(slug);
  const [hint, setHint] = useState(false);
  const [pop, setPop] = useState(false);
  return (
    <span className={`${/\b(absolute|fixed)\b/.test(className) ? "" : "relative"} inline-flex ${className}`}>
      <button
        type="button"
        aria-pressed={on}
        aria-label={on ? "הסרה מהמועדפים" : "שמירה במועדפים"}
        title={on ? "הסרה מהמועדפים" : "שמירה במועדפים"}
        onClick={async (e) => {
          e.preventDefault();
          e.stopPropagation();
          const r = await m.toggleFavorite(slug);
          if (r === "login") {
            setHint(true);
            setTimeout(() => setHint(false), 3500);
          } else if (r === "added") {
            setPop(true);
            setTimeout(() => setPop(false), 600);
          }
        }}
        className={`flex h-10 w-10 items-center justify-center rounded-full bg-page/90 shadow-md backdrop-blur transition-transform hover:scale-110 ${pop ? "animate-bump" : ""}`}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill={on ? "#B23A2E" : "none"} stroke={on ? "#B23A2E" : "#1E1A16"} strokeWidth="1.8" aria-hidden="true">
          <path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5C19 15.6 12 20 12 20Z" />
        </svg>
      </button>
      {hint && (
        <span role="status" className="animate-fade-up absolute left-0 top-12 z-20 w-56 rounded-lg bg-ink p-3 text-xs leading-5 text-parchment shadow-xl">
          כדי לשמור מועדפים צריך חשבון.{" "}
          <a href="/account" className="font-bold text-gold-light underline" onClick={(e) => e.stopPropagation()}>
            הרשמה חינם ←
          </a>
        </span>
      )}
    </span>
  );
}
