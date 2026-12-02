import type { Metadata } from "next";
import { ImagePlaceholder, PageTitle, SectionHeading, Button } from "@/components/ui";

export const metadata: Metadata = { title: "אודות", description: "מור לוי, סופר סת״ם מוסמך ממכון עליה." };

const VALUES = [
  ["הלכה", "כתיבה בהקפדה על כל דין והלכה, בכל סוגי הכתב."],
  ["הידור", "קלף ודיו מובחרים, ותשומת לב לכל קוץ ותג."],
  ["בדיקה", "הגהת מחשב ובדיקה ידנית לכל פריט שיוצא."],
  ["יחס אישי", "זמין בוואטסאפ ובטלפון, מלווה אתכם עד הסוף."],
];

export default function About() {
  return (
    <>
      <PageTitle crumbs={[{ href: "/", label: "דף הבית" }, { label: "אודות" }]} title="אודות" intro="נעים להכיר – מור לוי, סופר סת״ם מוסמך ממכון עליה." />
      <section className="container-site grid items-center gap-14 py-20 lg:grid-cols-2">
        <div className="flex flex-col gap-5">
          <span className="text-sm font-semibold text-gold">הסיפור שלי</span>
          <h2 className="font-serif text-4xl font-bold md:text-5xl">כתיבה מתוך שליחות</h2>
          <p className="text-xl leading-8 text-muted">
            הדרך שלי לכתיבת סת״ם התחילה מאהבה לאותיות ולקדושה שבהן. למדתי את המלאכה לעומק – את ההלכות ואת צורות האותיות –
            וקיבלתי הסמכה ממכון עליה.
          </p>
          <p className="text-xl leading-8 text-muted">
            אני כותב לאט ובכוונה, ומקפיד שכל לקוח יקבל יחס אישי – מהשיחה הראשונה ועד שהמזוזה על הדלת או שהתפילין על היד.
          </p>
          <div><Button href="/contact">דברו איתי</Button></div>
        </div>
        <ImagePlaceholder caption="תמונה: מור לוי בשולחן הכתיבה" className="aspect-[6/7] rounded-xl" />
      </section>
      <section className="bg-parchment py-20">
        <div className="container-site">
          <SectionHeading eyebrow="אמינות" title="תעודות והסכמות" />
          <div className="grid gap-8 md:grid-cols-3">
            {[
              ["תעודת הסמכה לסופר סת״ם", "מכון עליה"],
              ["הסכמה", "מכתב המלצה מרב"],
              ["הסכמה", "מכתב המלצה נוסף"],
            ].map(([t, s], i) => (
              <figure key={i} className="rounded-md border-[1.5px] border-gold bg-white p-6 text-center">
                <ImagePlaceholder caption="סריקת המסמך" className="mb-4 aspect-[3/2]" />
                <figcaption>
                  <p className="font-serif text-xl font-bold">{t}</p>
                  <p className="text-sm text-muted">{s}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
      <section className="py-20">
        <div className="container-site">
          <SectionHeading eyebrow="על מה אני מקפיד" title="העקרונות שלי" />
          <div className="grid gap-6 md:grid-cols-4">
            {VALUES.map(([t, d]) => (
              <div key={t} className="rounded-xl border border-line bg-parchment p-7">
                <h3 className="mb-2 font-serif text-2xl font-bold">{t}</h3>
                <p className="text-muted">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
