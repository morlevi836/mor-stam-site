// Fixed brand details
export const SITE = {
  name: "מכון מור לסת״ם",
  owner: "מור לוי",
  tagline: "מור לוי · סופר סת״ם מוסמך",
  certifiedBy: "מכון עליה",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://mor-stam.co.il",
};

// Business details that Mor edits in the admin (הגדרות). These are the defaults
// until the settings are saved in the database.
export type SiteSettings = {
  phoneDisplay: string;
  /** international format without "+", e.g. 972501234567 */
  whatsapp: string;
  email: string;
  hours: string;
  pickupArea: string;
  announcement: string;
  instagram: string;
  facebook: string;
  // ---- texts and pictures on the site (multi-line fields: one item per line)
  heroEyebrow: string;
  heroTitle: string;
  heroText: string;
  heroBadges: string;
  heroImage: string;
  heroQuote: string;
  heroQuoteSource: string;
  /** one per line: "מספר | תיאור" */
  homeStats: string;
  craftTitle: string;
  /** one per line: "כותרת | תיאור" */
  craftItems: string;
  homeAboutTitle: string;
  homeAboutText: string;
  homeAboutImage: string;
  // two promo blocks on the home page (empty title = hidden)
  promo1Eyebrow: string;
  promo1Title: string;
  promo1Text: string;
  promo1Button: string;
  promo1Link: string;
  promo1Image: string;
  promo2Eyebrow: string;
  promo2Title: string;
  promo2Text: string;
  promo2Button: string;
  promo2Link: string;
  promo2Image: string;
  footerText: string;
  // ---- accessibility statement
  a11yName: string;
  a11yPhone: string;
  a11yEmail: string;
  a11yUpdated: string;
  /** one per line – parts of the site that are not fully accessible yet */
  a11yLimits: string;
  /** physical accessibility of the pickup place */
  a11yPlace: string;
  /** percent discount for registered customers ("" = none) */
  memberDiscount: string;
  /** one benefit per line, shown on the registration page */
  memberPerks: string;
  aboutIntro: string;
  aboutTitle: string;
  aboutText: string;
  aboutImage: string;
  /** one per line: "כותרת | תיאור" */
  aboutValues: string;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  phoneDisplay: process.env.NEXT_PUBLIC_PHONE_DISPLAY ?? "05X-XXXXXXX",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP ?? "972500000000",
  email: process.env.NEXT_PUBLIC_EMAIL ?? "mor@example.co.il",
  hours: "א׳–ה׳ 9:00–20:00",
  pickupArea: "איסוף עצמי בתיאום מראש",
  announcement: "משלוחים לכל הארץ או איסוף עצמי",
  instagram: "",
  facebook: "",
  heroEyebrow: "מור לוי · סופר סת״ם מוסמך",
  heroTitle: "סת״ם מהודר,\nנכתב ביד ובלב",
  heroText:
    "מזוזות, תפילין, מגילות וספרי תורה שאני כותב בעבודת יד על קלף כשר ובהידור מלא, בכל סוגי הכתב. כל פריט עובר הגהת מחשב ובדיקה ידנית לפני שהוא מגיע אליכם.",
  heroBadges: "תעודת הסמכה ממכון עליה\nהגהת מחשב לכל פריט\nמשלוח או איסוף עצמי",
  heroImage: "",
  heroQuote: "״וּכְתַבְתָּם עַל מְזֻזוֹת בֵּיתֶךָ וּבִשְׁעָרֶיךָ״",
  heroQuoteSource: "דברים ו, ט",
  homeStats: "4 | סוגי כתב לבחירה\n6 | גדלי מזוזה\n2 | בדיקות לכל פריט – מחשב וידנית\n1:1 | ליווי אישי עד הקביעה",
  craftTitle: "מאחורי כל אות",
  craftItems:
    "קלף מעובד לשמה | כל פריט נכתב על קלף מעור בהמה טהורה, שעובד במיוחד לכתיבת סת״ם ושורטט לפי ההלכה.\nדיו וקולמוס | כתיבה איטית, אות אחרי אות, בדיו שחור ועמיד – מתוך כוונה ובהקפדה על כל קוץ ותג.\nבדיקה כפולה | הגהת מחשב לאיתור טעויות, ובדיקה ידנית של צורת כל אות לפני שהפריט יוצא אליכם.",
  homeAboutTitle: "אני מור לוי, סופר סת״ם",
  homeAboutText:
    "כתיבת סת״ם היא בשבילי שליחות. אני כותב לאט ובכוונה, מתוך יראת שמיים והקפדה על כל אות. קיבלתי הסמכה ממכון עליה, ואני מלווה כל לקוח באופן אישי – מהבחירה ועד שהמזוזה על הדלת.",
  homeAboutImage: "",
  promo1Eyebrow: "לקראת בר המצווה",
  promo1Title: "חבילת בר מצווה – הכול במקום אחד",
  promo1Text: "תפילין מהודרות, טלית, נרתיק מעוצב ותיק. נשב יחד, נבחר את מה שמתאים לכם, ואדאג שהכול יהיה מוכן בזמן.",
  promo1Button: "לפרטים על החבילה",
  promo1Link: "/product/bar-mitzvah",
  promo1Image: "",
  promo2Eyebrow: "הכנסת ספר תורה · הנצחה",
  promo2Title: "ספר תורה לעילוי נשמה או לזכות המשפחה",
  promo2Text: "אפשר להזמין ספר שלם, להשתתף בכתיבה, או לרכוש אות בספר תורה – ואני אלווה אתכם עד יום ההכנסה.",
  promo2Button: "ספרי תורה בחנות – לבירורים",
  promo2Link: "/shop/torah",
  promo2Image: "",
  memberDiscount: "",
  a11yName: "מור לוי",
  a11yPhone: "",
  a11yEmail: "",
  a11yUpdated: "דצמבר 2026",
  a11yLimits: "ייתכן שלחלק מהתמונות שהועלו לאתר עדיין אין תיאור מלא\nקישורים לשירותים חיצוניים (כמו וואטסאפ) אינם בשליטתנו ונגישותם תלויה בספק השירות",
  a11yPlace: "השירות ניתן בעיקר מרחוק (טלפון, וואטסאפ ומשלוח עד הבית). איסוף עצמי נעשה בתיאום מראש – ספרו לנו אם נדרשת התאמה, ונדאג לפתרון מתאים (למשל מסירה ליד הרכב או משלוח ללא עלות נוספת).",
  memberPerks:
    "כל ההזמנות והפניות שלכם במקום אחד, עם סטטוס מעודכן\nשמירת מוצרים במועדפים – לחזור אליהם מתי שנוח\nהמזוזות והתפילין שלי – רשימה של מה שיש בבית ותזכורת מתי הגיע זמן לבדיקה\nמילוי אוטומטי של הפרטים בכל הזמנה",
  footerText: "כתיבת סת״ם מהודרת, באהבה ובקדושה. כל מזוזה, תפילין ומגילה נכתבות בעבודת יד ועוברות הגהה.",
  aboutIntro: "נעים להכיר – מור לוי, סופר סת״ם מוסמך ממכון עליה.",
  aboutTitle: "כתיבה מתוך שליחות",
  aboutText:
    "הדרך שלי לכתיבת סת״ם התחילה מאהבה לאותיות ולקדושה שבהן. למדתי את המלאכה לעומק – את ההלכות ואת צורות האותיות – וקיבלתי הסמכה ממכון עליה.\nאני כותב לאט ובכוונה, ומקפיד שכל לקוח יקבל יחס אישי – מהשיחה הראשונה ועד שהמזוזה על הדלת או שהתפילין על היד.",
  aboutImage: "",
  aboutValues:
    "הלכה | כתיבה בהקפדה על כל דין והלכה, בכל סוגי הכתב.\nהידור | קלף ודיו מובחרים, ותשומת לב לכל קוץ ותג.\nבדיקה | הגהת מחשב ובדיקה ידנית לכל פריט שיוצא.\nיחס אישי | זמין בוואטסאפ ובטלפון, מלווה אתכם עד הסוף.",
};

/** Split a multi-line setting into non-empty lines */
export function lines(s: string) {
  return s.split(/\n+/).map((l) => l.trim()).filter(Boolean);
}

export function waLink(s: Pick<SiteSettings, "whatsapp">, text?: string) {
  const base = `https://wa.me/${s.whatsapp}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function telHref(s: Pick<SiteSettings, "phoneDisplay">) {
  const d = s.phoneDisplay.replace(/\D/g, "");
  return d ? `tel:${d.startsWith("0") ? "+972" + d.slice(1) : "+" + d}` : "#";
}

export const NAV = [
  { href: "/", label: "דף הבית" },
  { href: "/shop", label: "חנות" },
  { href: "/gallery", label: "גלריה" },
  { href: "/articles", label: "מאמרים" },
  { href: "/about", label: "אודות" },
  { href: "/contact", label: "צור קשר" },
];

export function formatPrice(n: number) {
  return "₪" + n.toLocaleString("he-IL");
}
