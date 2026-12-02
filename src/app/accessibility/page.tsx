import type { Metadata } from "next";
import { PageTitle } from "@/components/ui";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "הצהרת נגישות" };

// Draft – update the details (date, contact person) before launch.
export default function Accessibility() {
  return (
    <>
      <PageTitle crumbs={[{ href: "/", label: "דף הבית" }, { label: "הצהרת נגישות" }]} title="הצהרת נגישות" />
      <section className="prose-he mx-auto max-w-3xl px-6 py-14">
        <p>
          האתר נבנה מתוך מטרה לאפשר שימוש נוח לכל אדם, ובהתאם לתקן הישראלי ת״י 5568 ברמה AA. האתר תומך בניווט מקלדת, כולל
          קישור לדילוג לתוכן, ניגודיות צבעים מספקת, טקסט חלופי לתמונות ותמיכה בקוראי מסך.
        </p>
        <p>נתקלתם בבעיה? כתבו לנו ל־{SITE.email} או התקשרו {SITE.phoneDisplay}, ונטפל בה בהקדם.</p>
      </section>
    </>
  );
}
