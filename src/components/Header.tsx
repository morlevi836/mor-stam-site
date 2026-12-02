"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { NAV, SITE, whatsappLink } from "@/lib/site";
import { Logo } from "./ui";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href.split("/").slice(0, 2).join("/"));

  return (
    <header className="sticky top-0 z-30 bg-page/95 backdrop-blur">
      <div className="hidden bg-ink md:block">
        <div className="container-site flex items-center justify-between py-2 text-sm">
          <span className="text-gold-light">{SITE.tagline} ממכון עליה</span>
          <span className="text-parchment">משלוחים לכל הארץ או איסוף עצמי · {SITE.phoneDisplay}</span>
        </div>
      </div>
      <div className="border-b border-line">
        <div className="container-site flex items-center justify-between py-3 md:py-4">
          <Logo size="md" />
          <nav aria-label="תפריט ראשי" className="hidden items-center gap-9 lg:flex">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={`font-semibold transition-colors hover:text-gold ${isActive(n.href) ? "text-gold" : "text-ink"}`}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <a
            href={whatsappLink("שלום מור, הגעתי מהאתר")}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden rounded-md bg-gold px-6 py-3 font-bold text-white hover:bg-[#967434] lg:inline-flex"
          >
            דברו איתי בוואטסאפ
          </a>
          <button
            className="p-2 lg:hidden"
            aria-label={open ? "סגירת התפריט" : "פתיחת התפריט"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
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
      {open && (
        <nav aria-label="תפריט נייד" className="border-b border-line bg-night lg:hidden">
          <ul className="container-site flex flex-col py-4">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  onClick={() => setOpen(false)}
                  className="block border-b border-white/10 py-4 font-serif text-2xl font-bold text-parchment"
                >
                  {n.label}
                </Link>
              </li>
            ))}
            <li className="pt-6">
              <a href={whatsappLink()} className="block rounded-md bg-gold py-3.5 text-center font-bold text-white">
                דברו איתי בוואטסאפ
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
