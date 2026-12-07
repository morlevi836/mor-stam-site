"use client";

import { useEffect, useRef } from "react";

/** <img> that fades in once it has loaded */
export default function FadeImg({ className = "", ...props }: React.ImgHTMLAttributes<HTMLImageElement>) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (ref.current?.complete) ref.current.classList.add("loaded");
  }, []);
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  return <img ref={ref} {...props} className={`fade-img ${className}`} onLoad={(e) => e.currentTarget.classList.add("loaded")} />;
}
