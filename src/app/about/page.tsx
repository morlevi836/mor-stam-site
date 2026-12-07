import type { Metadata } from "next";
import { Picture, PageTitle, SectionHeading, Button } from "@/components/ui";
import { getCertificates, getSettings } from "@/lib/data";
import { lines } from "@/lib/site";

export const metadata: Metadata = { title: "אודות", description: "מור לוי, סופר סת״ם מוסמך ממכון עליה." };

export default async function About() {
  const [s, certs] = await Promise.all([getSettings(), getCertificates()]);
  const values = lines(s.aboutValues).map((l) => {
    const [t, ...d] = l.split("|");
    return [t.trim(), d.join("|").trim()] as const;
  });
  return (
    <>
      <PageTitle crumbs={[{ href: "/", label: "דף הבית" }, { label: "אודות" }]} title="אודות" intro={s.aboutIntro} />
      <section className="container-site grid items-center gap-10 py-14 md:grid-cols-2 md:py-20 lg:gap-14">
        <div className="flex flex-col gap-5">
          <span className="text-sm font-semibold text-gold">הסיפור שלי</span>
          <h2 className="font-serif text-4xl font-bold md:text-5xl">{s.aboutTitle}</h2>
          {lines(s.aboutText).map((t, i) => (
            <p key={i} className="text-xl leading-8 text-muted">{t}</p>
          ))}
          <div><Button href="/contact">דברו איתי</Button></div>
        </div>
        <Picture src={s.aboutImage} caption="תמונה: מור לוי בשולחן הכתיבה" className="aspect-[6/7] w-full rounded-xl" />
      </section>
      {certs.length > 0 && (
        <section className="bg-parchment py-20">
          <div className="container-site">
            <SectionHeading eyebrow="אמינות" title="תעודות והסכמות" />
            <div className="grid gap-8 md:grid-cols-3">
              {certs.map((c, i) => (
                <figure key={i} className="rounded-md border-[1.5px] border-gold bg-white p-6 text-center">
                  {c.image_url ? (
                    <a href={c.image_url} target="_blank" rel="noopener noreferrer" className="mb-4 block">
                      <Picture src={c.image_url} caption={c.title} className="aspect-[3/2] w-full object-contain" />
                    </a>
                  ) : (
                    <Picture caption="סריקת המסמך" className="mb-4 aspect-[3/2]" />
                  )}
                  <figcaption>
                    <p className="font-serif text-xl font-bold">{c.title}</p>
                    {c.subtitle && <p className="text-sm text-muted">{c.subtitle}</p>}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}
      {values.length > 0 && (
        <section className="py-20">
          <div className="container-site">
            <SectionHeading eyebrow="על מה אני מקפיד" title="העקרונות שלי" />
            <div className="grid gap-6 md:grid-cols-4">
              {values.map(([t, d]) => (
                <div key={t} className="rounded-xl border border-line bg-parchment p-7">
                  <h3 className="mb-2 font-serif text-2xl font-bold">{t}</h3>
                  <p className="text-muted">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
