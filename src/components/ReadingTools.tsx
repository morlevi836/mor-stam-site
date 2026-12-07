"use client";

import { useEffect, useState } from "react";

/** Thin gold bar at the top of the page that fills while reading */
export function ReadingProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => {
      const el = document.getElementById("article-body");
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight * 0.6;
      setP(Math.min(1, Math.max(0, -r.top / Math.max(total, 1))));
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <div className="fixed inset-x-0 top-0 z-[60] h-1 bg-transparent" aria-hidden="true">
      <div className="h-full origin-right bg-gradient-to-l from-gold to-gold-light" style={{ transform: `scaleX(${p})` }} />
    </div>
  );
}

/** Share on WhatsApp / copy link */
export function ShareButtons({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState("");
  useEffect(() => setUrl(window.location.href), []);
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="font-semibold text-muted">שיתוף:</span>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full border border-line bg-white px-4 py-1.5 font-semibold hover:border-whatsapp hover:text-[#128C7E]"
      >
        וואטסאפ
      </a>
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          } catch {}
        }}
        className="rounded-full border border-line bg-white px-4 py-1.5 font-semibold hover:border-gold"
      >
        {copied ? "הקישור הועתק ✓" : "העתקת קישור"}
      </button>
    </div>
  );
}
