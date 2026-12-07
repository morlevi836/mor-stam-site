import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/ui";
import { getSettings } from "@/lib/data";
import { SITE, lines, telHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "הצהרת נגישות",
  description: `הצהרת הנגישות של ${SITE.name} – התאמות הנגישות באתר ודרכי פנייה לרכז/ת הנגישות.`,
};

export default async function Accessibility() {
  const s = await getSettings();
  const phone = s.a11yPhone || s.phoneDisplay;
  const email = s.a11yEmail || s.email;
  const limits = lines(s.a11yLimits);

  return (
    <>
      <PageTitle crumbs={[{ href: "/", label: "דף הבית" }, { label: "הצהרת נגישות" }]} title="הצהרת נגישות" intro={`עודכנה: ${s.a11yUpdated}`} />
      <article className="prose-he mx-auto max-w-3xl px-6 py-14">
        <p className="lead">
          אנחנו ב{SITE.name} רואים חשיבות רבה במתן שירות שוויוני לכל הלקוחות, ומשקיעים מאמצים כדי שהאתר יהיה נוח ונגיש לכל אדם,
          כולל אנשים עם מוגבלות.
        </p>

        <h2>רמת הנגישות באתר</h2>
        <p>
          האתר הותאם לדרישות תקנות שוויון זכויות לאנשים עם מוגבלות (התאמות נגישות לשירות), התשע״ג–2013, ולתקן הישראלי ת״י 5568
          המבוסס על הנחיות WCAG 2.0 של ארגון W3C, ברמה AA.
        </p>

        <h2>מה עשינו כדי שהאתר יהיה נגיש</h2>
        <ul>
          <li>ניווט מלא באמצעות המקלדת (Tab, Shift+Tab, Enter, Esc), כולל סימון ברור של הרכיב שבפוקוס.</li>
          <li>קישור &quot;דילוג לתוכן&quot; בראש כל עמוד.</li>
          <li>מבנה כותרות היררכי, תגיות סמנטיות ותיוג בעברית לכפתורים, קישורים ושדות טפסים – לתמיכה בקוראי מסך.</li>
          <li>ניגודיות צבעים בין טקסט לרקע לפי דרישות הרמה AA.</li>
          <li>טקסט חלופי לתמונות, ותמונות קישוטיות מוסתרות מקוראי מסך.</li>
          <li>חלונות קופצים שמחזיקים את הפוקוס בתוכם ונסגרים במקש Esc.</li>
          <li>הודעות על שליחת טפסים ושגיאות מוקראות לקוראי מסך.</li>
          <li>כל תנועה באתר ניתנת לעצירה, והאתר מכבד את הגדרת &quot;הפחתת תנועה&quot; של מערכת ההפעלה.</li>
          <li>תצוגה מותאמת לטלפונים ולטאבלטים, ואפשרות להגדיל את התצוגה עד 200% בלי לאבד תוכן.</li>
          <li>שפת האתר וכיוון הכתיבה (מימין לשמאל) מוגדרים, כך שקוראי מסך מקריאים בעברית.</li>
        </ul>

        <h2>תפריט הנגישות</h2>
        <p>
          בפינת המסך יש כפתור נגישות (ניתן לפתוח גם בקיצור Alt+A). דרכו אפשר: להגדיל ולהקטין טקסט, להפעיל ניגודיות גבוהה, רקע כהה
          או גווני אפור, להדגיש קישורים וכותרות, להחליף לגופן קריא, להגדיל ריווח בין שורות ואותיות, לעצור אנימציות, להגדיל את סמן
          העכבר ולהדגיש את הפוקוס במקלדת. ההגדרות נשמרות בדפדפן שלכם לביקורים הבאים.
        </p>

        <h2>דפדפנים וטכנולוגיות מסייעות</h2>
        <p>
          האתר נבנה לעבודה בגרסאות העדכניות של הדפדפנים Chrome, Edge, Firefox ו־Safari, במחשב ובטלפון, ולשימוש עם קוראי מסך
          נפוצים (כגון NVDA ו־VoiceOver). האתר נבדק בכלי בדיקה אוטומטיים לנגישות ובניווט מקלדת.
        </p>

        {limits.length > 0 && (
          <>
            <h2>חלקים שעדיין אינם נגישים במלואם</h2>
            <p>למרות מאמצינו, ייתכן שיימצאו באתר חלקים שאינם נגישים במלואם. ידוע לנו על:</p>
            <ul>
              {limits.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
            <p>אנחנו ממשיכים לשפר את הנגישות באופן שוטף.</p>
          </>
        )}

        {s.a11yPlace && (
          <>
            <h2>נגישות השירות הפיזי</h2>
            <p>{s.a11yPlace}</p>
          </>
        )}

        <h2>נתקלתם בבעיה? דברו איתנו</h2>
        <p>
          אם נתקלתם בקושי בגלישה באתר או בקבלת השירות, נשמח לשמוע ולעזור. כדי שנוכל לטפל בפנייה, כדאי לציין את העמוד, את הבעיה
          ואת הדפדפן או הטכנולוגיה המסייעת שבהם השתמשתם.
        </p>
        <div className="not-prose my-6 rounded-2xl border-[1.5px] border-gold bg-parchment p-6">
          <p className="mb-2 font-serif text-xl font-bold">רכז/ת הנגישות</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
            {s.a11yName && (
              <>
                <dt className="text-muted">שם</dt>
                <dd className="font-semibold">{s.a11yName}</dd>
              </>
            )}
            {phone && (
              <>
                <dt className="text-muted">טלפון</dt>
                <dd><a href={telHref({ ...s, phoneDisplay: phone })} className="font-semibold text-gold underline" dir="ltr">{phone}</a></dd>
              </>
            )}
            {email && (
              <>
                <dt className="text-muted">אימייל</dt>
                <dd><a href={`mailto:${email}`} className="font-semibold text-gold underline" dir="ltr">{email}</a></dd>
              </>
            )}
          </dl>
        </div>
        <p>
          אפשר גם לפנות דרך <Link href="/contact" className="font-semibold text-gold underline">עמוד צור קשר</Link>. נשתדל לחזור אליכם
          תוך זמן קצר.
        </p>
        <p className="text-sm text-muted">הצהרת הנגישות עודכנה לאחרונה: {s.a11yUpdated}.</p>
      </article>
    </>
  );
}
