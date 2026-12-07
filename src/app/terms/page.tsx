import type { Metadata } from "next";
import { PageTitle } from "@/components/ui";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "תקנון ומדיניות פרטיות" };

// Draft only – should be reviewed by a professional before launch.
export default async function Terms() {
  const s = await getSettings();
  return (
    <>
      <PageTitle crumbs={[{ href: "/", label: "דף הבית" }, { label: "תקנון" }]} title="תקנון ומדיניות פרטיות" intro="טיוטה – יעודכן לפני העלייה לאוויר." />
      <section className="prose-he mx-auto max-w-3xl px-6 py-14">
        <h2>הזמנות</h2>
        <p>שליחת בקשת הזמנה באתר אינה מחייבת. לאחר השליחה ניצור קשר לסגירת הפרטים, והתשלום יתבצע בקישור אישי מאובטח, בביט או במזומן.</p>
        <h2>משלוחים ואיסוף</h2>
        <p>ניתן לקבל את ההזמנה במשלוח עד הבית או באיסוף עצמי בתיאום מראש. זמני האספקה יימסרו בעת סגירת ההזמנה.</p>
        <h2>ביטולים והחזרות</h2>
        <p>מוצרים שנכתבים בהזמנה אישית אינם ניתנים להחזרה לאחר תחילת הכתיבה. בשאר המקרים יחולו הוראות חוק הגנת הצרכן.</p>
        <h2>פרטיות</h2>
        <p>הפרטים שתמסרו (שם, טלפון, כתובת) משמשים רק לטיפול בפנייה ובהזמנה, ואינם מועברים לצד שלישי מלבד חברת המשלוחים וחברת הסליקה. לשאלות: {s.email}</p>
      </section>
    </>
  );
}
