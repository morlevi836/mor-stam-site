import Link from "next/link";
import { CATEGORIES } from "@/lib/catalog";
import { SITE, whatsappLink } from "@/lib/site";
import { Logo } from "./ui";

export default function Footer() {
  return (
    <footer className="bg-night text-gold-light">
      <div className="container-site grid gap-12 py-16 md:grid-cols-4">
        <div className="flex flex-col gap-4">
          <Logo light />
          <p className="max-w-sm leading-7">
            כתיבת סת״ם מהודרת, באהבה ובקדושה. כל מזוזה, תפילין ומגילה נכתבות בעבודת יד ועוברות הגהה.
          </p>
        </div>
        <div>
          <h2 className="mb-4 font-serif text-xl font-bold text-parchment">חנות</h2>
          <ul className="flex flex-col gap-2.5">
            {CATEGORIES.map((c) => (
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
            <li><Link href="/articles" className="hover:text-parchment">מאמרים</Link></li>
            <li><Link href="/terms" className="hover:text-parchment">תקנון ומדיניות פרטיות</Link></li>
            <li><Link href="/accessibility" className="hover:text-parchment">הצהרת נגישות</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-4 font-serif text-xl font-bold text-parchment">יצירת קשר</h2>
          <ul className="flex flex-col gap-2.5">
            <li><a href={whatsappLink()} className="hover:text-parchment">וואטסאפ: {SITE.phoneDisplay}</a></li>
            <li><a href={SITE.phoneHref} className="hover:text-parchment">טלפון: {SITE.phoneDisplay}</a></li>
            <li><a href={`mailto:${SITE.email}`} className="hover:text-parchment">{SITE.email}</a></li>
            <li>איסוף עצמי בתיאום מראש</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-site flex flex-wrap justify-between gap-2 py-6 text-sm text-muted">
          <span>© 2026 {SITE.name} · {SITE.tagline}</span>
        </div>
      </div>
    </footer>
  );
}
