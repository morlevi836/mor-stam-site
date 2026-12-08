import Link from "next/link";
import { A11yButton } from "./A11yButton";
import { getCategories, getSettings } from "@/lib/data";
import { SITE, telHref, waLink } from "@/lib/site";
import { Logo } from "./ui";

export default async function Footer() {
  const [s, cats] = await Promise.all([getSettings(), getCategories()]);
  return (
    <footer className="relative overflow-hidden bg-night text-gold-light">
      <div aria-hidden="true" className="h-1.5 bg-gradient-to-l from-[#6f5524] via-gold-light to-[#6f5524]" />
      <span aria-hidden="true" className="font-stam pointer-events-none absolute -bottom-20 left-4 select-none text-[320px] leading-none text-gold/[0.05]">ת</span>
      <div className="container-site relative grid gap-12 py-16 md:grid-cols-4">
        <div className="flex flex-col gap-4">
          <Logo light />
          <p className="max-w-sm leading-7">{s.footerText}</p>
          <div className="flex gap-4 text-sm">
            {s.instagram && <a href={s.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-parchment">אינסטגרם</a>}
            {s.facebook && <a href={s.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-parchment">פייסבוק</a>}
          </div>
        </div>
        <div>
          <h2 className="mb-4 font-serif text-xl font-bold text-parchment">חנות</h2>
          <ul className="flex flex-col gap-2.5">
            {cats.map((c) => (
              <li key={c.slug}>
                <Link href={`/shop/${c.slug}`} className="hover:text-parchment">{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-4 font-serif text-xl font-bold text-parchment">מידע</h2>
          <ul className="flex flex-col gap-2.5">
            <li><Link href="/about" className="hover:text-parchment">אודות והסמכות</Link></li>
            <li><Link href="/gallery" className="hover:text-parchment">גלריה</Link></li>
            <li><Link href="/articles" className="hover:text-parchment">מאמרים</Link></li>
            <li><Link href="/faq" className="hover:text-parchment">שאלות נפוצות</Link></li>
            <li><Link href="/track" className="hover:text-parchment">מעקב אחרי הזמנה</Link></li>
            <li><Link href="/account" className="hover:text-parchment">האזור האישי · הרשמה</Link></li>
            <li><Link href="/terms" className="hover:text-parchment">תקנון ומדיניות פרטיות</Link></li>
            <li><Link href="/accessibility" className="hover:text-parchment">הצהרת נגישות</Link></li>
            <li><A11yButton /></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-4 font-serif text-xl font-bold text-parchment">יצירת קשר</h2>
          <ul className="flex flex-col gap-2.5">
            <li><a href={waLink(s)} className="hover:text-parchment">וואטסאפ: {s.phoneDisplay}</a></li>
            <li><a href={telHref(s)} className="hover:text-parchment">טלפון: {s.phoneDisplay}</a></li>
            <li><a href={`mailto:${s.email}`} className="hover:text-parchment">{s.email}</a></li>
            <li>{s.hours}</li>
            <li>{s.pickupArea}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-site flex flex-wrap justify-between gap-2 pb-20 pt-6 text-sm text-[#a39a8e] md:pb-6">
          <span>© 2026 {SITE.name} · {SITE.tagline}</span>
        </div>
      </div>
    </footer>
  );
}
