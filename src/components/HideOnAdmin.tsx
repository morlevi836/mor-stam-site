"use client";

import { usePathname } from "next/navigation";

/** Hides the public site's header/footer inside the admin area */
export default function HideOnAdmin({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return <>{children}</>;
}
