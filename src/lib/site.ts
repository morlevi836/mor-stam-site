// Basic business details. Replace the placeholders with the real ones
// (or set them as environment variables in Vercel).
export const SITE = {
  name: "מכון מור לסת״ם",
  owner: "מור לוי",
  tagline: "מור לוי · סופר סת״ם מוסמך",
  certifiedBy: "מכון עליה",
  phoneDisplay: process.env.NEXT_PUBLIC_PHONE_DISPLAY ?? "05X-XXXXXXX",
  phoneHref: process.env.NEXT_PUBLIC_PHONE_HREF ?? "tel:+972500000000",
  // International format without "+" — used for wa.me links
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP ?? "972500000000",
  email: process.env.NEXT_PUBLIC_EMAIL ?? "mor@example.co.il",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://mor-stam.co.il",
};

export function whatsappLink(text?: string) {
  const base = `https://wa.me/${SITE.whatsapp}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export const NAV = [
  { href: "/", label: "דף הבית" },
  { href: "/shop/mezuzot", label: "חנות" },
  { href: "/articles", label: "מאמרים" },
  { href: "/about", label: "אודות" },
  { href: "/contact", label: "צור קשר" },
];

export function formatPrice(n: number) {
  return "₪" + n.toLocaleString("he-IL");
}
