"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** "Back to top" button that appears after scrolling down */
export default function ScrollTop() {
  const [show, setShow] = useState(false);
  const admin = usePathname().startsWith("/admin");
  useEffect(() => {
    const on = () => setShow(window.scrollY > 900);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  if (admin) return null;
  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="חזרה לראש העמוד"
      className={`fixed bottom-[76px] left-5 z-40 flex h-11 w-11 md:bottom-[104px] md:left-8 md:h-12 md:w-12 items-center justify-center rounded-full border border-gold/40 bg-ink text-gold-light shadow-xl transition-all duration-500 hover:-translate-y-1 hover:bg-gold hover:text-white ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      }`}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
    </button>
  );
}
