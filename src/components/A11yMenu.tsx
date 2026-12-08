"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

/** Accessibility menu ("תפריט נגישות"). Choices are saved in this browser and applied as classes on <html>. */
type Prefs = {
  size: number; // 0..4 → 100%..150%
  contrast: boolean;
  dark: boolean;
  gray: boolean;
  links: boolean;
  readable: boolean;
  still: boolean;
  cursor: boolean;
  spacing: boolean;
  focus: boolean;
  headings: boolean;
};
const EMPTY: Prefs = { size: 0, contrast: false, dark: false, gray: false, links: false, readable: false, still: false, cursor: false, spacing: false, focus: false, headings: false };
export const A11Y_KEY = "a11y-v1";
const SIZES = [100, 112.5, 125, 137.5, 150];

/** Runs before the page is painted (see layout.tsx) so saved settings don't flicker */
export const A11Y_BOOT = `try{var p=JSON.parse(localStorage.getItem("${A11Y_KEY}")||"{}"),h=document.documentElement;
var s=[100,112.5,125,137.5,150][p.size||0];if(s!==100)h.style.fontSize=s+"%";
["contrast","dark","gray","links","readable","still","cursor","spacing","focus","headings"].forEach(function(k){if(p[k])h.classList.add("a11y-"+k)})}catch(e){}`;

function apply(p: Prefs) {
  const h = document.documentElement;
  h.style.fontSize = p.size ? `${SIZES[p.size]}%` : "";
  for (const k of Object.keys(EMPTY) as (keyof Prefs)[]) if (k !== "size") h.classList.toggle(`a11y-${k}`, !!p[k]);
}

const OPTIONS: { key: Exclude<keyof Prefs, "size">; label: string; icon: string }[] = [
  { key: "contrast", label: "ניגודיות גבוהה", icon: "◐" },
  { key: "dark", label: "רקע כהה", icon: "☾" },
  { key: "gray", label: "גווני אפור", icon: "▦" },
  { key: "links", label: "הדגשת קישורים", icon: "🔗" },
  { key: "headings", label: "הדגשת כותרות", icon: "H" },
  { key: "readable", label: "גופן קריא", icon: "Aa" },
  { key: "spacing", label: "ריווח טקסט", icon: "↕" },
  { key: "still", label: "עצירת אנימציות", icon: "⏸" },
  { key: "cursor", label: "סמן גדול", icon: "➤" },
  { key: "focus", label: "הדגשת פוקוס מקלדת", icon: "⌨" },
];

/** Opens the accessibility menu from anywhere (phone menu, footer…) */
export function openA11yMenu() {
  window.dispatchEvent(new Event("open-a11y"));
}

export default function A11yMenu() {
  const [open, setOpen] = useState(false);
  const [p, setP] = useState<Prefs>(EMPTY);
  const panel = useRef<HTMLDivElement>(null);
  const toggleBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const close = useCallback(() => {
    setOpen(false);
    (opener.current ?? toggleBtn.current)?.focus();
  }, []);

  // opened from the phone menu / footer
  useEffect(() => {
    const on = () => {
      opener.current = document.activeElement as HTMLElement | null;
      setOpen(true);
    };
    window.addEventListener("open-a11y", on);
    return () => window.removeEventListener("open-a11y", on);
  }, []);
  const admin = usePathname().startsWith("/admin");

  useEffect(() => {
    try {
      setP({ ...EMPTY, ...JSON.parse(localStorage.getItem(A11Y_KEY) || "{}") });
    } catch {}
  }, []);

  const update = useCallback((next: Prefs) => {
    setP(next);
    apply(next);
    try {
      localStorage.setItem(A11Y_KEY, JSON.stringify(next));
    } catch {}
  }, []);

  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>("button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  // keyboard shortcut: Alt + A opens the menu
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === "a" || e.key === "A" || e.key === "ש")) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  if (admin) return null;
  const active = p.size > 0 || OPTIONS.some((o) => p[o.key]);

  return (
    <div className="a11y-menu fixed bottom-6 right-6 z-[60]" dir="rtl">
      <button
        ref={toggleBtn}
        type="button"
        onClick={() => {
          opener.current = null;
          setOpen((o) => !o);
        }}
        aria-expanded={open}
        aria-controls="a11y-panel"
        aria-label="תפריט נגישות (Alt+A)"
        title="תפריט נגישות (Alt+A)"
        className="relative hidden h-14 w-14 items-center justify-center rounded-full bg-[#1F4E9C] text-white shadow-xl ring-4 ring-white transition-transform hover:scale-105 md:flex"
      >
        <svg viewBox="0 0 24 24" className="h-8 w-8" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="4" r="2" />
          <path d="M19 7.5c-2.2.6-4.6.9-7 .9s-4.8-.3-7-.9l-.5 1.8c1.8.5 3.7.8 5.5 1V13l-2 8h2l1.9-6.5h.2L14 21h2l-2-8v-2.7c1.8-.2 3.7-.5 5.5-1z" />
        </svg>
        {active && <span className="absolute -left-0.5 -top-0.5 h-4 w-4 rounded-full border-2 border-white bg-[#2E9D5B]" aria-hidden="true" />}
      </button>

      {open && <button type="button" aria-label="סגירת תפריט הנגישות" tabIndex={-1} onClick={close} className="fixed inset-0 bg-black/40 md:hidden" />}
      {open && (
        <div
          ref={panel}
          id="a11y-panel"
          role="dialog"
          aria-label="הגדרות נגישות"
          className="fixed inset-x-3 bottom-3 flex max-h-[85dvh] flex-col md:absolute md:inset-x-auto md:bottom-[72px] md:right-0 md:max-h-[min(78vh,640px)] md:w-[330px] overflow-hidden rounded-2xl bg-white text-[#111] shadow-2xl ring-1 ring-black/10 animate-[page-in_0.25s_ease_both]"
        >
          <div className="flex items-center justify-between bg-[#1F4E9C] px-5 py-4 text-white">
            <h2 className="text-lg font-bold" style={{ fontFamily: "Arial, sans-serif" }}>תפריט נגישות</h2>
            <button type="button" onClick={close} aria-label="סגירת תפריט הנגישות" className="flex h-8 w-8 items-center justify-center rounded-full text-xl hover:bg-white/15">✕</button>
          </div>
          <div className="flex flex-col gap-4 overflow-y-auto p-4" style={{ fontFamily: "Arial, sans-serif" }}>
            <div>
              <p className="mb-2 text-sm font-bold" id="a11y-size">גודל טקסט · {SIZES[p.size]}%</p>
              <div className="grid grid-cols-3 gap-2" role="group" aria-labelledby="a11y-size">
                <button type="button" disabled={p.size === 0} onClick={() => update({ ...p, size: p.size - 1 })} className="rounded-lg border border-[#ccc] py-2.5 text-lg font-bold hover:border-[#1F4E9C] disabled:opacity-40" aria-label="הקטנת טקסט">א−</button>
                <button type="button" disabled={p.size === 0} onClick={() => update({ ...p, size: 0 })} className="rounded-lg border border-[#ccc] py-2.5 text-sm font-bold hover:border-[#1F4E9C] disabled:opacity-40">רגיל</button>
                <button type="button" disabled={p.size === SIZES.length - 1} onClick={() => update({ ...p, size: p.size + 1 })} className="rounded-lg border border-[#ccc] py-2.5 text-lg font-bold hover:border-[#1F4E9C] disabled:opacity-40" aria-label="הגדלת טקסט">א+</button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {OPTIONS.map((o) => (
                <button
                  key={o.key}
                  type="button"
                  aria-pressed={p[o.key]}
                  onClick={() => {
                    const next = { ...p, [o.key]: !p[o.key] };
                    if (o.key === "contrast" && next.contrast) next.dark = false;
                    if (o.key === "dark" && next.dark) next.contrast = false;
                    update(next);
                  }}
                  className={`flex flex-col items-center gap-1 rounded-xl border-2 px-2 py-3 text-sm font-semibold transition-colors ${
                    p[o.key] ? "border-[#1F4E9C] bg-[#E8EFFB] text-[#0B2E66]" : "border-[#ddd] hover:border-[#1F4E9C]"
                  }`}
                >
                  <span className="text-xl leading-none" aria-hidden="true">{o.icon}</span>
                  {o.label}
                  {p[o.key] && <span className="sr-only">(פעיל)</span>}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => update(EMPTY)} disabled={!active} className="rounded-lg bg-[#111] py-3 font-bold text-white disabled:opacity-40">
              איפוס הגדרות נגישות
            </button>
            <Link href="/accessibility" onClick={() => setOpen(false)} className="text-center text-sm font-bold text-[#1F4E9C] underline">
              הצהרת נגישות
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
