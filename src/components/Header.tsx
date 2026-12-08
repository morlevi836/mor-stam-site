"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV, SITE, waLink } from "@/lib/site";
import { WhatsAppIcon, Logo } from "./ui";
import { useBasket, useSettings } from "./providers";
import { useMember } from "./member";
import { openA11yMenu } from "./A11yMenu";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const s = useSettings();
  const basket = useBasket();
  const member = useMember();
  const memberName = (member.profile?.full_name || "").split(" ")[0];
  const [scrolled, setScrolled] = useState(false);
  const [bump, setBump] = useState(false);
  const prevCount = useRef(basket.count);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  // little jump of the basket icon when something is added
  useEffect(() => {
    if (basket.count > prevCount.current) {
      setBump(true);
      const t = setTimeout(() => setBump(false), 650);
      prevCount.current = basket.count;
      return () => clearTimeout(t);
    }
    prevCount.current = basket.count;
  }, [basket.count]);
  useEffect(() => setOpen(false), [pathname]);
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href.split("/").slice(0, 2).join("/"));

  return (
    <header className={`sticky top-0 z-30 backdrop-blur transition-shadow duration-300 ${scrolled ? "bg-page/90 shadow-[0_8px_30px_-18px_rgba(30,26,22,.45)]" : "bg-page/95"}`}>
      <div className="hidden bg-ink md:block">
        <div className="container-site flex items-center justify-between py-2 text-sm">
          <span className="text-gold-light">{SITE.tagline} ממכון עליה</span>
          <span className="text-parchment">{[s.announcement, s.phoneDisplay].filter(Boolean).join(" · ")}</span>
        </div>
      </div>
      <div className="border-b border-line">
        <div className={`container-site flex items-center justify-between transition-[padding] duration-300 ${scrolled ? "py-2" : "py-3 md:py-4"}`}>
          <Logo size="md" />
          <nav aria-label="תפריט ראשי" className="hidden items-center gap-9 lg:flex">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                aria-current={isActive(n.href) ? "page" : undefined}
                className={`nav-link font-semibold transition-colors hover:text-gold ${isActive(n.href) ? "text-gold" : "text-ink"}`}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-0.5 md:gap-2">
          <Link
            href="/account"
            aria-label={member.session ? "האזור האישי" : "כניסה / הרשמה"}
            title={member.session ? "האזור האישי" : "כניסה / הרשמה"}
            className="flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-md px-2 text-sm font-semibold hover:bg-parchment"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1E1A16" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
            {member.session ? (
              <span className="hidden max-w-24 truncate md:inline">{memberName || "האזור שלי"}</span>
            ) : (
              <span className="hidden xl:inline">כניסה</span>
            )}
            {member.session && <span className="h-2 w-2 rounded-full bg-[#2E9D5B]" aria-hidden="true" />}
          </Link>
          <Link href="/cart" aria-label={`סל הבקשות (${basket.count})`} className={`relative flex h-11 w-11 items-center justify-center rounded-md hover:bg-parchment ${bump ? "animate-bump" : ""}`}>
            <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="#1E1A16" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 7h12l-1 13H7L6 7z" /><path d="M9 7a3 3 0 0 1 6 0" /></svg>
            {basket.count > 0 && <span key={basket.count} className="animate-pop-in absolute left-0 top-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-xs font-bold text-white">{basket.count}</span>}
          </Link>
          <a
            href={waLink(s, "שלום מור, הגעתי מהאתר")}
            target="_blank"
            rel="noopener noreferrer"
            className="press shine hidden rounded-md bg-gold px-6 py-3 font-bold text-white hover:bg-[#6c521f] lg:inline-flex transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-12px_rgba(30,26,22,.55)] active:translate-y-0"
          >
            דברו איתי בוואטסאפ
          </a>
          <button
            className="flex h-11 w-11 items-center justify-center rounded-md hover:bg-parchment lg:hidden"
            aria-label={open ? "סגירת התפריט" : "פתיחת התפריט"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true">
              {open ? (
                <path d="M7 7l14 14M21 7L7 21" stroke="#1E1A16" strokeWidth="2" strokeLinecap="round" />
              ) : (
                <g fill="#1E1A16">
                  <rect x="3" y="7" width="22" height="2" rx="1" />
                  <rect x="3" y="13" width="22" height="2" rx="1" />
                  <rect x="3" y="19" width="16" height="2" rx="1" />
                </g>
              )}
            </svg>
          </button>
          </div>
        </div>
      </div>
      {open && (
        <nav aria-label="תפריט נייד" className="max-h-[calc(100dvh-64px)] overflow-y-auto border-b border-line bg-night animate-[page-in_0.25s_ease_both] lg:hidden">
          <ul className="container-site flex flex-col py-4">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(n.href) ? "page" : undefined}
                  className={`block border-b border-white/10 py-3.5 font-serif text-xl font-bold md:text-2xl ${isActive(n.href) ? "text-gold-light" : "text-parchment"}`}
                >
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/account" onClick={() => setOpen(false)} className="block border-b border-white/10 py-3.5 font-serif text-xl font-bold text-parchment md:text-2xl">
                {member.session ? "האזור האישי" : "כניסה / הרשמה"}
              </Link>
            </li>
            <li className="flex flex-col gap-3 pt-6">
              <a href={waLink(s)} className="flex items-center justify-center gap-2 rounded-md bg-whatsapp py-3.5 font-bold text-white">
                <WhatsAppIcon className="h-5 w-5" />
                דברו איתי בוואטסאפ
              </a>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openA11yMenu();
                }}
                className="flex items-center justify-center gap-2 rounded-md border border-white/25 py-3.5 font-bold text-parchment"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true"><circle cx="12" cy="4" r="2" /><path d="M19 7.5c-2.2.6-4.6.9-7 .9s-4.8-.3-7-.9l-.5 1.8c1.8.5 3.7.8 5.5 1V13l-2 8h2l1.9-6.5h.2L14 21h2l-2-8v-2.7c1.8-.2 3.7-.5 5.5-1z" /></svg>
                תפריט נגישות
              </button>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
