"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/** Thin gold bar at the top while moving to another page */
export default function NavProgress() {
  const pathname = usePathname();
  const [p, setP] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  // start when an internal link is clicked
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a || a.target || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname.startsWith("/admin")) return;
      if (url.pathname === location.pathname) return; // same page (hash / query)
      setP(0.08);
      if (timer.current) clearInterval(timer.current);
      timer.current = setInterval(() => setP((x) => (x === null ? x : Math.min(x + (0.9 - x) * 0.12, 0.9))), 180);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // finish when the new page is shown
  useEffect(() => {
    if (timer.current) clearInterval(timer.current);
    setP((x) => (x === null ? null : 1));
    const t = setTimeout(() => setP(null), 350);
    return () => clearTimeout(t);
  }, [pathname]);

  if (p === null) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px]" aria-hidden="true">
      <div
        className="h-full origin-right bg-gradient-to-l from-gold via-gold-light to-gold shadow-[0_0_10px_rgba(168,132,60,.8)] transition-transform duration-200 ease-out"
        style={{ transform: `scaleX(${p})`, opacity: p >= 1 ? 0 : 1, transition: "transform .2s ease-out, opacity .3s .1s" }}
      />
    </div>
  );
}
