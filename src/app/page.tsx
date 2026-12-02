import Link from "next/link";
import { ARTICLES } from "@/lib/articles";
import { CATEGORIES, PRODUCTS } from "@/lib/catalog";
import { whatsappLink } from "@/lib/site";
import ProductCard from "@/components/ProductCard";
import RequestForm from "@/components/RequestForm";
import { Button, ImagePlaceholder, SectionHeading } from "@/components/ui";
import { MEM_PATH } from "@/lib/wordmark";
import ArticleCard from "@/components/ArticleCard";

function Check({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-2 text-sm">
      <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-gold text-[11px] text-white">✓</span>
      {children}
    </span>
  );
}

const STEPS = [
  ["א", "בוחרים מוצר", "מעיינים בחנות ושולחים בקשת הזמנה – או פשוט כותבים לי."],
  ["ב", "מדברים וסוגרים", "נדבר בטלפון או בוואטסאפ, נבחר יחד את ההידור, הגודל וסוג הכתב."],
  ["ג", "משלמים בקלות", "שולח לכם קישור אישי לתשלום באשראי או בביט, או תשלום במזומן."],
  ["ד", "משלוח או איסוף", "שולח עד הבית בכל הארץ, או שאתם קופצים לאסוף."],
];

export default function Home() {
  const featured = PRODUCTS.filter((p) => p.featured).slice(0, 4);
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <svg viewBox="1940 895 926 1123" className="pointer-events-none absolute -top-10 right-[-60px] hidden h-[620px] opacity-[0.045] lg:block" aria-hidden="true">
          <path d={MEM_PATH} fill="#1E1A16" />
        </svg>
        <div className="container-site grid items-center gap-12 py-14 lg:grid-cols-2 lg:py-20">
          <div className="relative flex flex-col gap-6">
            <span className="text-sm font-semibold tracking-wide text-gold">מור לוי · סופר סת״ם מוסמך</span>
            <h1 className="font-serif text-5xl font-black leading-[1.1] md:text-[68px]">
              סת״ם מהודר,
              <br />
              נכתב ביד ובלב
            </h1>
            <p className="max-w-xl text-xl leading-8 text-muted">
              מזוזות, תפילין, מגילות וספרי תורה שאני כותב בעבודת יד על קלף כשר ובהידור מלא, בכל סוגי הכתב. כל פריט עובר הגהת
              מחשב ובדיקה ידנית לפני שהוא מגיע אליכם.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button href="/shop/mezuzot">לחנות</Button>
              <Button href={whatsappLink("שלום מור, הגעתי מהאתר")} variant="outline" external>
                שיחה בוואטסאפ
              </Button>
            </div>
            <div className="flex flex-wrap gap-6">
              <Check>תעודת הסמכה ממכון עליה</Check>
              <Check>הגהת מחשב לכל פריט</Check>
              <Check>משלוח או איסוף עצמי</Check>
            </div>
          </div>
          <div className="relative">
            <ImagePlaceholder caption="תמונה: מור כותב על קלף (צילום תקריב)" className="aspect-[13/14] rounded-xl lg:mr-10" />
            <div className="absolute -bottom-6 left-0 max-w-[280px] rounded-xl bg-ink p-6 text-parchment shadow-xl">
              <p className="font-serif text-xl font-bold">״וּכְתַבְתָּם עַל מְזֻזוֹת בֵּיתֶךָ וּבִשְׁעָרֶיךָ״</p>
              <p className="mt-1 text-sm text-gold-light">דברים ו, ט</p>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="bg-parchment py-20">
        <div className="container-site">
          <SectionHeading eyebrow="החנות" title="מה תרצו להזמין?" />
          <div className="grid grid-cols-2 gap-4 md:gap-7 lg:grid-cols-4">
            {CATEGORIES.filter((c) => ["mezuzot", "tefillin", "megillot", "torah"].includes(c.slug)).map((c) => (
              <Link key={c.slug} href={`/shop/${c.slug}`} className="group overflow-hidden rounded-xl border border-line bg-white">
                <ImagePlaceholder caption={c.imageCaption} className="aspect-[4/3]" />
                <div className="p-5">
                  <h3 className="font-serif text-2xl font-bold">{c.name}</h3>
                  <p className="mt-1 hidden text-sm text-muted md:block">{c.intro}</p>
                  <span className="mt-2 block font-bold text-gold">לצפייה ←</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED */}
      <section className="py-20">
        <div className="container-site">
          <SectionHeading eyebrow="המבוקשים ביותר" title="מוצרים נבחרים" />
          <div className="grid grid-cols-2 gap-4 md:gap-7 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.slug} p={p} />
            ))}
          </div>
          <div className="mt-10 flex justify-center">
            <Button href="/shop/mezuzot" variant="outline">לכל המוצרים בחנות</Button>
          </div>
        </div>
      </section>

      {/* BAR MITZVAH */}
      <section className="bg-ink py-20 text-parchment">
        <div className="container-site grid items-center gap-12 lg:grid-cols-2">
          <div className="flex flex-col gap-5">
            <span className="text-sm font-semibold text-gold-light">לקראת בר המצווה</span>
            <h2 className="font-serif text-4xl font-bold md:text-5xl">חבילת בר מצווה – הכול במקום אחד</h2>
            <p className="text-xl leading-8 text-gold-light">
              תפילין מהודרות, טלית, נרתיק מעוצב ותיק. נשב יחד, נבחר את מה שמתאים לכם, ואדאג שהכול יהיה מוכן בזמן.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button href="/product/bar-mitzvah" variant="gold">לפרטים על החבילה</Button>
              <Button href={whatsappLink("שלום מור, אשמח לשמוע על חבילת בר מצווה")} variant="outline-light" external>
                שאלה בוואטסאפ
              </Button>
            </div>
          </div>
          <ImagePlaceholder caption="תמונה: סט תפילין וטלית" className="aspect-[3/2] rounded-xl" />
        </div>
      </section>

      {/* ABOUT */}
      <section className="py-24">
        <div className="container-site grid items-center gap-14 lg:grid-cols-2">
          <div className="flex flex-col gap-5">
            <span className="text-sm font-semibold text-gold">נעים להכיר</span>
            <h2 className="font-serif text-4xl font-bold md:text-5xl">אני מור לוי, סופר סת״ם</h2>
            <p className="text-xl leading-8 text-muted">
              כתיבת סת״ם היא בשבילי שליחות. אני כותב לאט ובכוונה, מתוך יראת שמיים והקפדה על כל אות. קיבלתי הסמכה ממכון
              עליה, ואני מלווה כל לקוח באופן אישי – מהבחירה ועד שהמזוזה על הדלת.
            </p>
            <div><Button href="/about">עוד עליי ועל ההסמכות</Button></div>
          </div>
          <div className="relative">
            <ImagePlaceholder caption="תמונה: מור לוי" className="aspect-[4/5] rounded-xl lg:mr-32" />
            <div className="absolute bottom-[-24px] left-0 w-[300px] -rotate-3 rounded-md border-2 border-gold bg-parchment p-5 text-center shadow-lg">
              <ImagePlaceholder caption="סריקת תעודת ההסמכה" className="mb-3 aspect-[3/2]" />
              <p className="font-serif text-lg font-bold">תעודת הסמכה לסופר סת״ם</p>
              <p className="text-sm text-muted">מכון עליה</p>
            </div>
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section className="bg-parchment py-20">
        <div className="container-site">
          <SectionHeading eyebrow="פשוט ואישי" title="איך מזמינים?" />
          <ol className="grid gap-10 md:grid-cols-4">
            {STEPS.map(([l, t, d]) => (
              <li key={l} className="flex flex-col items-center gap-3 text-center">
                <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full border-[1.5px] border-gold bg-page font-serif text-3xl font-bold text-gold">
                  {l}
                </span>
                <h3 className="font-serif text-xl font-bold">{t}</h3>
                <p className="max-w-[260px] text-muted">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* TORAH */}
      <section className="py-20">
        <div className="container-site grid items-center gap-12 lg:grid-cols-2">
          <div className="flex flex-col gap-5">
            <span className="text-sm font-semibold text-gold">הכנסת ספר תורה · הנצחה</span>
            <h2 className="font-serif text-4xl font-bold md:text-5xl">ספר תורה לעילוי נשמה או לזכות המשפחה</h2>
            <p className="text-xl leading-8 text-muted">
              אפשר להזמין ספר שלם, להשתתף בכתיבה, או לרכוש אות בספר תורה – ואני אלווה אתכם עד יום ההכנסה.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button href="/shop/torah">ספרי תורה בחנות – לבירורים</Button>
              <Button href="/product/torah-letter" variant="outline">קניית אות בספר תורה</Button>
            </div>
          </div>
          <ImagePlaceholder caption="תמונה: ספר תורה פתוח על הבימה" className="aspect-[7/5] rounded-xl" />
        </div>
      </section>

      {/* ARTICLES */}
      <section className="bg-parchment py-20">
        <div className="container-site">
          <SectionHeading eyebrow="לומדים יחד" title="מאמרים מעולם הסת״ם" />
          <div className="grid gap-10 md:grid-cols-3">
            {ARTICLES.slice(0, 3).map((a) => (
              <ArticleCard key={a.slug} a={a} />
            ))}
          </div>
          <div className="mt-10 flex justify-center">
            <Button href="/articles" variant="outline">לכל המאמרים</Button>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section className="py-20">
        <div className="container-site grid items-center gap-12 lg:grid-cols-2">
          <div className="flex flex-col gap-5">
            <span className="text-sm font-semibold text-gold">דברו איתי</span>
            <h2 className="font-serif text-4xl font-bold md:text-5xl">יש לכם שאלה? אשמח לעזור</h2>
            <p className="text-xl leading-8 text-muted">
              אפשר לכתוב לי בוואטסאפ, להתקשר או להשאיר פרטים בטופס – ואחזור אליכם באותו היום.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button href={whatsappLink()} variant="gold" external>וואטסאפ</Button>
              <Button href="/contact" variant="outline">כל דרכי ההתקשרות</Button>
            </div>
          </div>
          <div className="rounded-xl bg-parchment p-8">
            <RequestForm kind="contact" submitLabel="שליחה – אחזור אליכם בהקדם" />
          </div>
        </div>
      </section>
    </>
  );
}
