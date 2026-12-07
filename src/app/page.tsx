import Link from "next/link";
import { getArticles, getCategories, getCertificates, getProducts, getSettings, getTestimonials } from "@/lib/data";
import { SITE, lines, waLink, type SiteSettings } from "@/lib/site";
import ProductCard from "@/components/ProductCard";
import RequestForm from "@/components/RequestForm";
import { Button, Ornament, Picture, SectionHeading } from "@/components/ui";
import { MEM_PATH } from "@/lib/wordmark";
import ArticleCard from "@/components/ArticleCard";
import Reveal from "@/components/Reveal";
import CountUp from "@/components/CountUp";
import Marquee from "@/components/Marquee";

function Check({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-2 text-sm">
      <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-gold text-[11px] text-white">✓</span>
      {children}
    </span>
  );
}

const STEPS = [
  ["א", "בוחרים מוצר", "מעיינים בחנות, בוחרים גודל, כתב והידור – ושולחים בקשה (או פשוט כותבים לי)."],
  ["ב", "מדברים וסוגרים", "אחזור אליכם בטלפון או בוואטסאפ, נעבור יחד על הבחירה ונסגור את הפרטים."],
  ["ג", "משלמים בקלות", "שולח לכם קישור אישי לתשלום באשראי או בביט, או תשלום במזומן."],
  ["ד", "משלוח או איסוף", "שולח עד הבית בכל הארץ, או שאתם קופצים לאסוף."],
];

const ALEPH_BET = "אבגדהוזחטיכלמנסעפצקרשת".split("");

/** "a | b" lines → pairs */
const pairs = (text: string) =>
  lines(text).map((l) => {
    const [a, ...b] = l.split("|");
    return [a.trim(), b.join("|").trim()] as const;
  });

const CRAFT_ICONS = [
  // parchment roll
  <svg key="0" viewBox="0 0 48 48" className="h-12 w-12" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M12 8h24a4 4 0 0 1 0 8H12" /><path d="M12 8a4 4 0 0 0 0 8v20a4 4 0 0 0 4 4h20" /><path d="M36 16v20a4 4 0 0 1-8 0v-2H16" /><path d="M18 22h12M18 27h10" /></svg>,
  // quill
  <svg key="1" viewBox="0 0 48 48" className="h-12 w-12" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M40 6C26 8 16 18 12 34l-2 8 6-5c12-2 20-12 24-31Z" /><path d="M12 34c6-8 12-14 20-20" /><path d="M8 44h14" /></svg>,
  // magnifier with check
  <svg key="2" viewBox="0 0 48 48" className="h-12 w-12" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="21" cy="21" r="13" /><path d="m31 31 10 10" /><path d="m15 21 4 4 8-8" /></svg>,
];

export default async function Home() {
  const [products, articles, s, testimonials, cats, certs] = await Promise.all([
    getProducts(),
    getArticles(),
    getSettings(),
    getTestimonials(),
    getCategories(),
    getCertificates(),
  ]);
  const featured = products.filter((p) => p.featured).slice(0, 4);
  const homeCats = cats.filter((c) => c.showOnHome);
  const shopHref = cats[0] ? `/shop/${cats[0].slug}` : "/shop";
  const cert = certs[0];
  const stats = pairs(s.homeStats);
  const craft = pairs(s.craftItems).slice(0, 3);
  const homeArticles = [...articles.filter((a) => a.featured), ...articles.filter((a) => !a.featured)].slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: SITE.name,
    description: "מזוזות, תפילין, מגילות וספרי תורה בעבודת יד – מור לוי, סופר סת״ם מוסמך.",
    url: SITE.url,
    telephone: s.phoneDisplay,
    email: s.email,
    priceRange: "₪₪",
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* HERO */}
      <section className="paper relative overflow-hidden">
        <svg viewBox="1940 895 926 1123" className="pointer-events-none absolute -top-10 right-[-60px] hidden h-[620px] opacity-[0.045] lg:block" aria-hidden="true">
          <path d={MEM_PATH} fill="#1E1A16" />
        </svg>
        <div className="container-site grid items-center gap-10 py-10 md:grid-cols-2 md:gap-10 md:py-16 lg:gap-12 lg:py-16 md:py-24">
          <div className="relative flex flex-col gap-6">
            <Reveal>
              <span className="flex items-center gap-3 text-xs font-semibold tracking-[0.15em] text-gold sm:text-sm">
                <span className="h-px w-8 bg-gold sm:w-10" />
                {s.heroEyebrow}
              </span>
            </Reveal>
            <Reveal delay={120}>
              <h1 className="font-serif text-[42px] font-black leading-[1.08] sm:text-5xl lg:text-[64px] xl:text-[76px]">
                {lines(s.heroTitle).map((l, i) => (
                  <span key={i} className={`block ${i === lines(s.heroTitle).length - 1 && i > 0 ? "text-gold-gradient" : ""}`}>{l}</span>
                ))}
              </h1>
            </Reveal>
            <Reveal delay={240}>
              <p className="max-w-xl text-lg leading-8 text-muted lg:text-xl lg:leading-9">{s.heroText}</p>
            </Reveal>
            <Reveal delay={360} className="flex flex-wrap gap-4">
              <Button href={shopHref}>לחנות ←</Button>
              <Button href={waLink(s, "שלום מור, הגעתי מהאתר")} variant="outline" external>
                שיחה בוואטסאפ
              </Button>
            </Reveal>
            <Reveal delay={480} className="flex flex-wrap gap-x-6 gap-y-3">
              {lines(s.heroBadges).map((b) => (
                <Check key={b}>{b}</Check>
              ))}
            </Reveal>
          </div>
          <Reveal delay={200} className="relative">
            <div className="absolute -inset-3 rounded-[22px] border border-gold/40 lg:mr-10" aria-hidden="true" />
            <Picture src={s.heroImage} caption="תמונה: מור כותב על קלף (צילום תקריב)" className="relative aspect-[4/3] w-full rounded-2xl shadow-[0_40px_80px_-40px_rgba(30,26,22,.6)] md:aspect-[13/14] lg:mr-10" />
            {["ש", "ד", "י"].map((l, i) => (
              <span
                key={l}
                aria-hidden="true"
                className="font-stam animate-float pointer-events-none absolute hidden select-none text-gold/70 lg:block"
                style={{ top: `${[6, 42, 78][i]}%`, right: `${[-4, 96, -2][i]}%`, fontSize: `${[56, 42, 64][i]}px`, animationDelay: `${i * 1.4}s` }}
              >
                {l}
              </span>
            ))}
            {s.heroQuote && (
              <div className="absolute -bottom-6 left-2 max-w-[230px] rounded-xl bg-ink p-4 text-parchment shadow-2xl ring-1 ring-gold/30 sm:max-w-[290px] md:-bottom-8 md:left-0 md:p-6">
                <p className="font-serif text-base font-bold leading-snug sm:text-xl">{s.heroQuote}</p>
                {s.heroQuoteSource && <p className="mt-2 text-sm text-gold-light">{s.heroQuoteSource}</p>}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* ALEPH-BET BAND in Mor's STaM letters (pausable) */}
      <Marquee letters={ALEPH_BET} />

      {/* STATS */}
      {stats.length > 0 && (
        <section className="border-b border-line bg-page">
          <div className="container-site grid grid-cols-2 divide-line py-10 md:grid-cols-4 md:divide-x md:divide-x-reverse">
            {stats.map(([n, t], i) => (
              <Reveal key={t + i} delay={i * 100} className="flex flex-col items-center gap-1 px-4 py-4 text-center">
                <CountUp value={n} className="font-serif text-5xl font-black text-gold-gradient" />
                <span className="text-muted">{t}</span>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* CATEGORIES */}
      {homeCats.length > 0 && (
        <section className="paper bg-parchment py-16 md:py-24">
          <div className="container-site">
            <Reveal><SectionHeading eyebrow="החנות" title="מה תרצו להזמין?" intro="בוחרים גודל, סוג כתב ורמת הידור – והבקשה מגיעה ישירות אליי." /></Reveal>
            <div className="grid grid-cols-2 gap-4 md:gap-7 lg:grid-cols-4">
              {homeCats.map((c, i) => (
                <Reveal key={c.slug} delay={i * 90}>
                  <Link href={`/shop/${c.slug}`} className="group relative block overflow-hidden rounded-2xl">
                    <Picture src={c.imageUrl} caption={c.imageCaption} className="aspect-[3/4] w-full transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-5 text-parchment">
                      <h3 className="font-serif text-2xl font-bold md:text-3xl">{c.name}</h3>
                      <p className="hidden text-sm text-gold-light md:line-clamp-2">{c.intro}</p>
                      <span className="mt-1 flex items-center gap-2 text-sm font-bold text-gold-light">
                        לצפייה <span className="transition-transform group-hover:-translate-x-1">←</span>
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FEATURED */}
      {featured.length > 0 && (
        <section className="py-16 md:py-24">
          <div className="container-site">
            <Reveal><SectionHeading eyebrow="המבוקשים ביותר" title="מוצרים נבחרים" /></Reveal>
            <div className="grid grid-cols-2 gap-4 md:gap-7 lg:grid-cols-4">
              {featured.map((p, i) => (
                <Reveal key={p.slug} delay={i * 90} className="h-full">
                  <ProductCard p={p} />
                </Reveal>
              ))}
            </div>
            <div className="mt-12 flex justify-center">
              <Button href={shopHref} variant="outline">לכל המוצרים בחנות</Button>
            </div>
          </div>
        </section>
      )}

      {/* CRAFT – behind every letter */}
      {craft.length > 0 && (
        <section className="relative overflow-hidden bg-night py-16 md:py-24 text-parchment">
          <span aria-hidden="true" className="font-stam pointer-events-none absolute -bottom-24 -left-10 select-none text-[420px] leading-none text-gold/[0.06]">א</span>
          <div className="container-site relative">
            <Reveal><SectionHeading eyebrow="המלאכה" title={s.craftTitle || "מאחורי כל אות"} light /></Reveal>
            <div className="grid gap-6 md:grid-cols-3">
              {craft.map(([t, d], i) => (
                <Reveal key={t} delay={i * 140}>
                  <div className="gold-frame group h-full rounded-2xl border border-gold/25 bg-white/[0.03] p-8 transition-colors hover:bg-white/[0.06]">
                    <div className="mb-5 flex items-center justify-between">
                      <span className="text-gold">{CRAFT_ICONS[i]}</span>
                      <span aria-hidden="true" className="font-serif text-5xl font-black text-gold-light/60">0{i + 1}</span>
                    </div>
                    <h3 className="mb-3 font-serif text-2xl font-bold">{t}</h3>
                    <p className="leading-7 text-gold-light/90">{d}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* PROMO 1 (edited in admin → settings) */}
      <Promo s={s} n={1} dark />

      {/* ABOUT */}
      <section className="paper py-16 md:py-24">
        <div className="container-site grid items-center gap-12 md:grid-cols-2 lg:gap-14">
          <Reveal className="flex flex-col gap-5">
            <span className="flex items-center gap-3 text-sm font-semibold tracking-[0.15em] text-gold"><span className="h-px w-10 bg-gold" />נעים להכיר</span>
            <h2 className="font-serif text-[32px] font-bold leading-tight md:text-4xl lg:text-5xl">{s.homeAboutTitle}</h2>
            {lines(s.homeAboutText).map((t, i) => (
              <p key={i} className="text-xl leading-9 text-muted">{t}</p>
            ))}
            <div><Button href="/about">עוד עליי ועל ההסמכות</Button></div>
          </Reveal>
          <Reveal delay={150} className="relative">
            <Picture src={s.homeAboutImage || s.aboutImage} caption="תמונה: מור לוי" className="aspect-[4/5] max-h-[560px] w-full rounded-2xl lg:mr-32 lg:w-auto" />
            {cert && (
              <div className="absolute bottom-[-24px] left-0 w-[220px] -rotate-3 sm:w-[300px] rounded-md border-2 border-gold bg-parchment p-5 text-center shadow-xl transition-transform hover:rotate-0">
                <Picture src={cert.image_url} caption="סריקת תעודת ההסמכה" className="mb-3 aspect-[3/2] w-full" />
                <p className="font-serif text-lg font-bold">{cert.title}</p>
                {cert.subtitle && <p className="text-sm text-muted">{cert.subtitle}</p>}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* PROCESS */}
      <section className="paper bg-parchment py-16 md:py-24">
        <div className="container-site">
          <Reveal><SectionHeading eyebrow="פשוט ואישי" title="איך מזמינים?" intro="אין תשלום באתר – שולחים בקשה, ואני חוזר אליכם להמשך טיפול." /></Reveal>
          <ol className="relative grid gap-10 md:grid-cols-4">
            <span aria-hidden="true" className="absolute inset-x-[12%] top-9 hidden h-px bg-gradient-to-l from-transparent via-gold to-transparent md:block" />
            {STEPS.map(([l, t, d], i) => (
              <Reveal as="li" key={l} delay={i * 120} className="relative flex flex-col items-center gap-3 text-center">
                <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full border-[1.5px] border-gold bg-page font-stam text-4xl text-gold shadow-[0_0_0_6px_var(--color-parchment)]">
                  {l}
                </span>
                <h3 className="font-serif text-xl font-bold">{t}</h3>
                <p className="max-w-[260px] text-muted">{d}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* PROMO 2 */}
      <Promo s={s} n={2} />

      {/* TESTIMONIALS (only real ones entered in the admin) */}
      {testimonials.length > 0 && (
        <section className="paper bg-parchment py-16 md:py-24">
          <div className="container-site">
            <Reveal><SectionHeading eyebrow="מה אומרים עליי" title="לקוחות ממליצים" /></Reveal>
            <div className="grid gap-6 md:grid-cols-3">
              {testimonials.slice(0, 6).map((t, i) => (
                <Reveal key={t.id} delay={(i % 3) * 120}>
                  <figure className="flex h-full flex-col gap-4 rounded-2xl border border-line bg-white p-8 shadow-[0_20px_40px_-30px_rgba(30,26,22,.4)]">
                    <span className="font-serif text-6xl leading-[0.5] text-gold" aria-hidden="true">״</span>
                    <blockquote className="font-serif text-xl leading-9">{t.text}</blockquote>
                    <figcaption className="mt-auto flex items-center gap-3 border-t border-line pt-4 text-sm">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-scroll font-serif text-lg font-bold text-gold">{t.name.trim()[0]}</span>
                      <span>
                        <span className="block font-bold">{t.name}{t.city && <span className="font-normal text-muted"> · {t.city}</span>}</span>
                        {t.product && <span className="text-gold">{t.product}</span>}
                      </span>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ARTICLES */}
      {homeArticles.length > 0 && (
        <section className="py-16 md:py-24">
          <div className="container-site">
            <Reveal><SectionHeading eyebrow="לומדים יחד" title="מאמרים מעולם הסת״ם" /></Reveal>
            <div className="grid gap-10 md:grid-cols-3">
              {homeArticles.map((a, i) => (
                <Reveal key={a.slug} delay={i * 120}>
                  <ArticleCard a={a} />
                </Reveal>
              ))}
            </div>
            <div className="mt-12 flex justify-center">
              <Button href="/articles" variant="outline">לכל המאמרים</Button>
            </div>
          </div>
        </section>
      )}

      {/* CONTACT */}
      <section className="relative overflow-hidden bg-ink py-16 md:py-24 text-parchment">
        <span aria-hidden="true" className="font-stam pointer-events-none absolute -top-16 right-4 select-none text-[300px] leading-none text-gold/[0.07]">ל</span>
        <div className="container-site relative grid items-center gap-10 md:grid-cols-2 lg:gap-12">
          <Reveal className="flex flex-col gap-5">
            <span className="flex items-center gap-3 text-sm font-semibold tracking-[0.15em] text-gold-light"><span className="h-px w-10 bg-gold-light" />דברו איתי</span>
            <h2 className="font-serif text-[32px] font-bold leading-tight md:text-4xl lg:text-5xl">יש לכם שאלה? אשמח לעזור</h2>
            <p className="text-xl leading-9 text-gold-light">
              אפשר לכתוב לי בוואטסאפ, להתקשר או להשאיר פרטים בטופס – ואחזור אליכם באותו היום.
            </p>
            <Ornament className="!mx-0" />
            <div className="flex flex-wrap gap-4">
              <Button href={waLink(s)} variant="gold" external>וואטסאפ</Button>
              <Button href="/contact" variant="outline-light">כל דרכי ההתקשרות</Button>
            </div>
          </Reveal>
          <Reveal delay={150}>
            <div className="rounded-2xl bg-page p-8 text-ink shadow-2xl">
              <RequestForm kind="contact" submitLabel="שליחה – אחזור אליכם בהקדם" />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

/** Promo block on the home page – texts, button and picture come from the admin settings */
function Promo({ s, n, dark = false }: { s: SiteSettings; n: 1 | 2; dark?: boolean }) {
  const k = (f: "Eyebrow" | "Title" | "Text" | "Button" | "Link" | "Image") => s[`promo${n}${f}` as keyof SiteSettings];
  if (!k("Title")) return null;
  return (
    <section className={`relative overflow-hidden py-16 md:py-24 ${dark ? "bg-ink text-parchment" : "paper"}`}>
      <div className="container-site grid items-center gap-10 md:grid-cols-2 lg:gap-12">
        <Reveal className="flex flex-col gap-5">
          {k("Eyebrow") && (
            <span className={`flex items-center gap-3 text-sm font-semibold tracking-[0.15em] ${dark ? "text-gold-light" : "text-gold"}`}>
              <span className="h-px w-10 bg-current" />
              {k("Eyebrow")}
            </span>
          )}
          <h2 className="font-serif text-[32px] font-bold leading-tight md:text-4xl lg:text-5xl">{k("Title")}</h2>
          {k("Text") && <p className={`text-xl leading-9 ${dark ? "text-gold-light" : "text-muted"}`}>{k("Text")}</p>}
          <div className="flex flex-wrap gap-4">
            {k("Button") && k("Link") && (
              <Button href={k("Link")} variant={dark ? "gold" : "primary"}>{k("Button")}</Button>
            )}
            <Button href={waLink(s, `שלום מור, אשמח לשמוע על: ${k("Title")}`)} variant={dark ? "outline-light" : "outline"} external>
              שאלה בוואטסאפ
            </Button>
          </div>
        </Reveal>
        <Reveal delay={150} className="relative">
          <div className={`absolute -inset-3 rounded-[22px] border ${dark ? "border-gold/30" : "border-gold/40"}`} aria-hidden="true" />
          <Picture src={k("Image")} caption={`תמונה: ${k("Title")}`} className="relative aspect-[3/2] w-full rounded-2xl" />
        </Reveal>
      </div>
    </section>
  );
}
