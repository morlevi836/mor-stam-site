"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { DEFAULT_SETTINGS, waLink, type SiteSettings } from "@/lib/site";
import { WhatsAppIcon } from "./ui";
import { MemberProvider } from "./member";

// ---------------- settings (business details from the admin)
const SettingsCtx = createContext<SiteSettings>(DEFAULT_SETTINGS);
export const useSettings = () => useContext(SettingsCtx);

// ---------------- request basket ("סל בקשות")
export type BasketItem = {
  key: string; // slug + options
  slug: string;
  title: string;
  options: string; // human readable: "12 ס״מ · ספרדי · מהודר"
  unit: number | null; // null = price on inquiry
  qty: number;
};

type Basket = {
  items: BasketItem[];
  count: number;
  total: number;
  add: (item: Omit<BasketItem, "key" | "qty">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

const BasketCtx = createContext<Basket | null>(null);
export function useBasket() {
  const b = useContext(BasketCtx);
  if (!b) throw new Error("useBasket outside provider");
  return b;
}

const STORAGE = "mor-basket-v1";

export function Providers({ settings, children }: { settings: SiteSettings; children: React.ReactNode }) {
  const [items, setItems] = useState<BasketItem[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
  }, []);
  const persist = useCallback((next: BasketItem[]) => {
    setItems(next);
    try {
      localStorage.setItem(STORAGE, JSON.stringify(next));
    } catch {}
  }, []);

  const basket = useMemo<Basket>(
    () => ({
      items,
      count: items.reduce((n, i) => n + i.qty, 0),
      total: items.reduce((n, i) => n + (i.unit ?? 0) * i.qty, 0),
      add: (item, qty = 1) => {
        const key = `${item.slug}|${item.options}`;
        const found = items.find((i) => i.key === key);
        persist(found ? items.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i)) : [...items, { ...item, key, qty }]);
      },
      setQty: (key, qty) => persist(items.map((i) => (i.key === key ? { ...i, qty: Math.max(1, qty) } : i))),
      remove: (key) => persist(items.filter((i) => i.key !== key)),
      clear: () => persist([]),
    }),
    [items, persist],
  );

  return (
    <SettingsCtx.Provider value={settings}>
      <MemberProvider>
        <BasketCtx.Provider value={basket}>{children}</BasketCtx.Provider>
      </MemberProvider>
    </SettingsCtx.Provider>
  );
}

export function WhatsAppFab() {
  const s = useSettings();
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return (
    <a
      href={waLink(s, "שלום מור, הגעתי מהאתר ואשמח לשאול")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="שיחה בוואטסאפ"
      className="fixed bottom-4 left-4 z-40 flex h-13 w-13 items-center justify-center rounded-full bg-whatsapp text-white shadow-lg transition-transform hover:scale-105 md:bottom-6 md:left-6 md:h-15 md:w-15"
    >
      <WhatsAppIcon className="h-7 w-7 md:h-8 md:w-8" />
    </a>
  );
}
