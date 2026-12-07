"use client";

import { useEffect, useRef, useState } from "react";

/** Counts a number up from 0 when it scrolls into view ("100%", "1,200+", "6"). Other text is shown as is. */
export default function CountUp({ value, className = "" }: { value: string; className?: string }) {
  const m = value.match(/^([^\d]*)([\d,]+)(.*)$/);
  const target = m ? Number(m[2].replace(/,/g, "")) : NaN;
  const [n, setN] = useState(Number.isFinite(target) ? target : 0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!Number.isFinite(target) || target === 0 || value.includes(":")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("a11y-still")) return;
    const el = ref.current;
    if (!el) return;
    setN(0);
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const dur = Math.min(1800, 700 + target * 8);
      const tick = (t: number) => {
        const k = Math.min(1, (t - start) / dur);
        setN(Math.round(target * (1 - Math.pow(1 - k, 3))));
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [target, value]);

  if (!m || value.includes(":")) return <span className={className}>{value}</span>;
  return (
    <span ref={ref} className={className}>
      {m[1]}
      {n.toLocaleString("en-US")}
      {m[3]}
    </span>
  );
}
