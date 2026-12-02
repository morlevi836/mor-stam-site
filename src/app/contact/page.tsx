import type { Metadata } from "next";
import RequestForm from "@/components/RequestForm";
import { PageTitle } from "@/components/ui";
import { SITE, whatsappLink } from "@/lib/site";

export const metadata: Metadata = { title: "צור קשר" };

export default function Contact() {
  const ways = [
    { t: "וואטסאפ", v: `${SITE.phoneDisplay} – הכי מהיר`, href: whatsappLink("שלום מור, הגעתי מהאתר"), cta: "כתבו לי" },
    { t: "טלפון", v: `${SITE.phoneDisplay} · א׳–ה׳ 9:00–20:00`, href: SITE.phoneHref, cta: "התקשרו" },
    { t: "מייל", v: SITE.email, href: `mailto:${SITE.email}`, cta: "שלחו מייל" },
    { t: "איסוף עצמי", v: "בתיאום מראש – הכתובת תישלח בוואטסאפ", href: whatsappLink("שלום מור, אשמח לתאם איסוף"), cta: "תיאום" },
  ];
  return (
    <>
      <PageTitle crumbs={[{ href: "/", label: "דף הבית" }, { label: "צור קשר" }]} title="צור קשר" intro="דברו איתי איך שנוח לכם – אני זמין בוואטסאפ, בטלפון ובמייל." />
      <section className="container-site grid gap-12 py-16 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <h2 className="font-serif text-3xl font-bold">בואו נדבר</h2>
          {ways.map((w) => (
            <div key={w.t} className="flex items-center justify-between gap-4 rounded-xl border border-line bg-white p-5">
              <div>
                <h3 className="font-serif text-xl font-bold">{w.t}</h3>
                <p className="text-muted">{w.v}</p>
              </div>
              <a href={w.href} className="rounded-md border-[1.5px] border-ink px-5 py-2.5 font-bold hover:bg-ink hover:text-parchment">
                {w.cta}
              </a>
            </div>
          ))}
        </div>
        <div className="rounded-xl bg-parchment p-8">
          <h2 className="mb-5 font-serif text-3xl font-bold">השאירו פרטים</h2>
          <RequestForm kind="contact" />
        </div>
      </section>
    </>
  );
}
