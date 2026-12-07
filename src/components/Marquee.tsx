"use client";

import { useState } from "react";

/** Scrolling aleph-bet band in Mor's STaM letters, with a pause button (WCAG 2.2.2) */
export default function Marquee({ letters }: { letters: string[] }) {
  const [paused, setPaused] = useState(false);
  return (
    <div className="group relative overflow-hidden border-y border-gold-bright/30 bg-ink py-5">
      <div
        aria-hidden="true"
        className="animate-marquee flex w-max gap-12 whitespace-nowrap group-hover:[animation-play-state:paused]"
        style={paused ? { animationPlayState: "paused" } : undefined}
      >
        {[...letters, ...letters, ...letters, ...letters].map((l, i) => (
          <span key={i} className="font-stam text-5xl leading-none text-gold-light/80">
            {l}
            <span className="mx-6 inline-block h-1.5 w-1.5 rotate-45 bg-gold-bright/60 align-middle" />
          </span>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        aria-label={paused ? "הפעלת תנועת פס האותיות" : "עצירת תנועת פס האותיות"}
        className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-night/90 text-gold-light ring-1 ring-gold-bright/40 transition-opacity hover:bg-night focus-visible:opacity-100 md:opacity-60"
      >
        {paused ? (
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11l9-5.5z" fill="currentColor" /></svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5h3v11H3zM8 1.5h3v11H8z" fill="currentColor" /></svg>
        )}
      </button>
    </div>
  );
}
