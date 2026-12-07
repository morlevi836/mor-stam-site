import type { Metadata } from "next";
import { PageTitle } from "@/components/ui";
import { getFaqs } from "@/lib/data";

export const metadata: Metadata = { title: "שאלות נפוצות" };

export default async function FaqPage() {
  const rows = await getFaqs();
  const FAQ: [string, [string, string][]][] = [];
  for (const r of rows) {
    let g = FAQ.find(([name]) => name === r.grp);
    if (!g) FAQ.push((g = [r.grp, []]));
    g[1].push([r.question, r.answer]);
  }
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.flatMap(([, qs]) => qs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } }))),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageTitle crumbs={[{ href: "/", label: "דף הבית" }, { label: "שאלות נפוצות" }]} title="שאלות נפוצות" />
      <section className="mx-auto flex max-w-3xl flex-col gap-10 px-6 py-14">
        {FAQ.length === 0 && <p className="text-center text-muted">השאלות הנפוצות יעלו בקרוב. בינתיים אפשר לשאול אותי ישירות בעמוד צור קשר.</p>}
        {FAQ.map(([group, qs]) => (
          <div key={group}>
            <h2 className="mb-4 font-serif text-3xl font-bold">{group}</h2>
            <div className="divide-y divide-line rounded-xl border border-line bg-white">
              {qs.map(([q, a]) => (
                <details key={q} className="group p-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
                    {q}
                    <span className="text-2xl text-gold transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 leading-7 text-muted">{a}</p>
                </details>
              ))}
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
