// Catalog types + helpers.
// The live shop reads categories and products from the database (edited in the admin).
// The CATEGORIES / PRODUCTS below are only starter content that the admin can import once.
// Price of a product = basePrice + the sum of the "delta" of every selected option.

export type StockStatus = "in" | "low" | "mto" | "inquiry";

export type OptionValue = { id: string; label: string; delta?: number; /** short explanation shown when chosen */ hint?: string };
export type OptionGroup = {
  id: string;
  label: string;
  values: OptionValue[];
  defaultId?: string;
  /** a line of help under the option title */
  help?: string;
};

export type Product = {
  slug: string;
  category: CategorySlug;
  title: string;
  short: string;
  description: string;
  /** null = price on inquiry only (no order button, inquiry form instead) */
  basePrice: number | null;
  priceSuffix?: string;
  stock: StockStatus;
  stockNote?: string;
  options: OptionGroup[];
  checklist?: { title: string; items: string[] };
  includes: string[];
  faq: [string, string][];
  imageCaption: string;
  imageUrl?: string | null;
  featured?: boolean;
  /** tracked combinations from the admin (no cost here – public data only) */
  variants?: PublicVariant[];
};

export type PublicVariant = {
  selection: Record<string, string>;
  price: number | null;
  stock_state: "in" | "low" | "mto" | "out";
};

export type CategorySlug = string;

export type Category = {
  slug: CategorySlug;
  name: string;
  intro: string;
  /** option-group ids that appear as filters in the shop */
  filters: string[];
  imageCaption: string;
  imageUrl?: string | null;
  showOnHome?: boolean;
};

// ---------- shared option groups
const SCRIPT: OptionGroup = {
  id: "script",
  label: "סוג כתב",
  help: "בוחרים לפי מנהג המשפחה. לא בטוחים? סמנו בטופס שתרצו ייעוץ.",
  values: [
    { id: "sefaradi", label: "ספרדי (וועליש)", hint: "הכתב הנהוג בקהילות ספרד ועדות המזרח" },
    { id: "beit-yosef", label: "בית יוסף", hint: "כתב אשכנזי לפי פסקי הבית יוסף – נפוץ אצל אשכנזים" },
    { id: "ari", label: "האר״י", hint: "כתב אשכנזי לפי האר״י – נהוג אצל חסידים" },
    { id: "chabad", label: "חב״ד", hint: "כתב האר״י בנוסח חב״ד" },
  ],
};

const MEZUZAH_CASE: OptionGroup = {
  id: "case",
  label: "בית מזוזה",
  help: "אפשר לקבל את המזוזה מוכנה לקביעה, עם בית מתאים לגודל.",
  defaultId: "none",
  values: [
    { id: "none", label: "בלי בית", delta: 0 },
    { id: "plastic", label: "בית אטום פשוט", delta: 20, hint: "שומר מפני רטיבות – מתאים גם לחוץ" },
    { id: "wood", label: "בית עץ", delta: 90 },
    { id: "metal", label: "בית מתכת מעוצב", delta: 160 },
    { id: "silver", label: "בית כסף", delta: 480 },
  ],
};

const TEFILLIN_STRAPS: OptionGroup = {
  id: "straps",
  label: "רצועות",
  defaultId: "regular",
  values: [
    { id: "regular", label: "רצועות מהודרות", delta: 0 },
    { id: "double", label: "שחורות משני הצדדים", delta: 250, hint: "הידור – רצועות צבועות שחור גם בצד הפנימי" },
  ],
};

const TEFILLIN_COVER: OptionGroup = {
  id: "cover",
  label: "נרתיק לתפילין",
  defaultId: "basic",
  values: [
    { id: "basic", label: "נרתיק מגן פשוט", delta: 0 },
    { id: "velvet", label: "תיק קטיפה רקום", delta: 160 },
    { id: "leather", label: "תיק עור", delta: 290 },
    { id: "name", label: "תיק קטיפה + רקמת שם", delta: 240, hint: "את השם לרקמה כותבים בהערות בטופס" },
  ],
};

const MEGILLAH_HANDLE: OptionGroup = {
  id: "handle",
  label: "עץ חיים / ידית",
  defaultId: "wood",
  values: [
    { id: "none", label: "ללא", delta: 0 },
    { id: "wood", label: "עץ חיים מעץ", delta: 150 },
    { id: "olive", label: "עץ זית", delta: 250 },
    { id: "silver", label: "ידית כסף", delta: 1200 },
  ],
};

const MEZUZAH_SIZES: OptionGroup = {
  id: "size",
  label: "גודל",
  help: "12 ס״מ מתאים לרוב הדלתות בבית. לדלת כניסה ולפתחים רחבים – 15 ס״מ ומעלה.",
  defaultId: "12",
  values: [
    { id: "10", label: "10 ס״מ", delta: 0 },
    { id: "12", label: "12 ס״מ", delta: 70 },
    { id: "15", label: "15 ס״מ", delta: 270 },
    { id: "20", label: "20 ס״מ", delta: 400 },
    { id: "25", label: "25 ס״מ", delta: 480 },
    { id: "30", label: "30 ס״מ", delta: 570 },
  ],
};

const MINHAG: OptionGroup = {
  id: "minhag",
  label: "מנהג קשירה",
  help: "הקשר של תפילין של ראש ואופן הכריכה – לפי מנהג המשפחה.",
  values: [
    { id: "sefaradi", label: "ספרדי" },
    { id: "ashkenazi", label: "אשכנזי" },
    { id: "chabad", label: "חב״ד" },
  ],
};

const BATIM_SIZE: OptionGroup = {
  id: "batimSize",
  label: "גודל בתים",
  help: "3.6–3.8 ס״מ הם הגדלים הנפוצים לבר מצווה ולמבוגרים.",
  defaultId: "3.6",
  values: [
    { id: "3.3", label: "3.3 ס״מ", delta: 0 },
    { id: "3.6", label: "3.6 ס״מ", delta: 200 },
    { id: "3.8", label: "3.8 ס״מ", delta: 400 },
    { id: "4.0", label: "4.0 ס״מ", delta: 600 },
  ],
};

const MEGILLAH_SIZES: OptionGroup = {
  id: "megillahSize",
  label: "מספר שורות וגובה",
  help: "ככל שיש יותר שורות בעמוד – המגילה גבוהה יותר והכתב גדול ונוח לקריאה בציבור.",
  defaultId: "28",
  values: [
    { id: "18", label: "11 שורות · 18 ס״מ", delta: 0, hint: "קטנה ונוחה – לקריאה אישית ולמתנה" },
    { id: "28", label: "21 שורות · 28 ס״מ", delta: 700, hint: "הגודל הנפוץ לבית" },
    { id: "37", label: "28 שורות · 37 ס״מ", delta: 1500, hint: "מגילה גדולה – מתאימה לקריאה בבית הכנסת" },
    { id: "42", label: "42 שורות · חב״ד", delta: 2300, hint: "בנוסח חב״ד" },
  ],
};

const MEGILLAH_CHECKLIST = {
  title: "מגילה בארבעה גדלים",
  items: [
    "18 ס״מ גובה – 11 שורות (רוחב שורה 16 ס״מ)",
    "28 ס״מ גובה – 21 שורות",
    "37 ס״מ גובה – 28 שורות",
    "42 ס״מ גובה – חב״ד",
    "1 ס״מ גובה שורה, שרטוט כפול",
  ],
};

// ---------- categories
export const CATEGORIES: Category[] = [
  {
    slug: "mezuzot",
    name: "מזוזות",
    intro: "מזוזות בכל הגדלים ובכל סוגי הכתב. בוחרים גודל, כתב ורמת הידור – והמחיר מתעדכן.",
    filters: ["size", "script", "hidur"],
    imageCaption: "תמונה: מזוזה פתוחה",
  },
  {
    slug: "tefillin",
    name: "תפילין",
    intro: "תפילין לפי מנהג – בוחרים סוג, בתים, גודל וכתב.",
    filters: ["type", "batim", "batimSize", "script", "minhag"],
    imageCaption: "תמונה: תפילין",
  },
  {
    slug: "megillot",
    name: "מגילות",
    intro: "מגילות אסתר בכתב יד – בגדלים ובסוגי כתב שונים, כולל מגילת \"המלך\".",
    filters: ["megillahSize", "megillahType", "script"],
    imageCaption: "תמונה: מגילת אסתר",
  },
  {
    slug: "torah",
    name: "ספרי תורה",
    intro: "כתיבת ספר תורה, ספרים מוכנים, תיקון והגהה – השאירו פרטים ואחזור אליכם לבירורים והצעת מחיר.",
    filters: ["height", "script", "torahType"],
    imageCaption: "תמונה: ספר תורה",
  },
  {
    slug: "packages",
    name: "חבילות",
    intro: "חבילות מוכנות – לבר מצווה ולבית חדש.",
    filters: ["script"],
    imageCaption: "תמונה: חבילת בר מצווה",
  },
];


// ---------- products (example prices – replace with real ones)
export const PRODUCTS: Product[] = [
  {
    slug: "mezuzah",
    category: "mezuzot",
    title: "מזוזה",
    short: "6 גדלים · 4 סוגי כתב · 3 רמות הידור",
    description: "מזוזה על קלף עבודת יד, נכתבת בדיו כשר ובהקפדה על כל אות. בוחרים גודל, סוג כתב ורמת הידור.",
    basePrice: 380,
    stock: "in",
    featured: true,
    options: [
      MEZUZAH_SIZES,
      SCRIPT,
      {
        id: "hidur",
        label: "רמת הידור",
        help: "כל המזוזות כשרות לכתחילה ועוברות הגהת מחשב. ההבדל הוא ביופי ובדיוק של האותיות.",
        defaultId: "mehudar",
        values: [
          { id: "kosher", label: "כשר", delta: -150, hint: "כשר לכתחילה, כתב פשוט יותר" },
          { id: "mehudar", label: "מהודר", delta: 0, hint: "אותיות מדויקות ויפות, תגים מלאים" },
          { id: "mehudar-min", label: "מהודר מן המהודר", delta: 300, hint: "כתיבה איטית במיוחד והקפדה על כל חומרה" },
        ],
      },
      MEZUZAH_CASE,
    ],
    includes: ["מזוזה כתובה על קלף, מגולגלת ועטופה", "הגהת מחשב ובדיקה ידנית", "תעודת בדיקה חתומה"],
    faq: [
      ["איזה גודל לבחור?", "12 ס״מ מתאים לרוב הדלתות. 15 ס״מ ומעלה – לדלת כניסה ולפתחים רחבים."],
      ["איזה כתב?", "לפי המנהג שלכם – ספרדי (וועליש), בית יוסף, האר״י או חב״ד. לא בטוחים? כתבו לי."],
    ],
    imageCaption: "תמונה: המזוזה על הקלף",
  },
  {
    slug: "mezuzah-small",
    category: "mezuzot",
    title: "מזוזה קטנה לחדרים",
    short: "7–10 ס״מ · 4 סוגי כתב",
    description: "מזוזה קטנה לפתחי חדרים, מחסנים ומרפסות.",
    basePrice: 180,
    stock: "in",
    options: [
      { id: "size", label: "גודל", defaultId: "10", values: [{ id: "7", label: "7 ס״מ", delta: 0 }, { id: "10", label: "10 ס״מ", delta: 60 }] },
      SCRIPT,
      { id: "hidur", label: "רמת הידור", defaultId: "kosher", values: [{ id: "kosher", label: "כשר", delta: 0 }, { id: "mehudar", label: "מהודר", delta: 120 }] },
      { ...MEZUZAH_CASE, values: MEZUZAH_CASE.values.filter((v) => v.id !== "silver") },
    ],
    includes: ["מזוזה מגולגלת ועטופה", "הגהת מחשב"],
    faq: [["צריך מזוזה בכל חדר?", "כל פתח שעומד בתנאי חיוב מזוזה – כן. אשמח לעזור לכם לעבור על הבית."]],
    imageCaption: "תמונה: מזוזה קטנה",
  },
  {
    slug: "tefillin",
    category: "tefillin",
    title: "תפילין",
    short: "רש״י / ר״ת · פשוטות, דקות או גסות",
    description: "תפילין בעבודת יד – פרשיות כתובות ומוגהות, בתים ורצועות. בוחרים סוג, בתים, גודל, כתב ומנהג.",
    basePrice: 3200,
    stock: "in",
    featured: true,
    options: [
      {
        id: "type",
        label: "סוג תפילין",
        help: "ההבדל הוא בסדר הפרשיות בתוך הבתים.",
        defaultId: "rashi",
        values: [
          { id: "rashi", label: "רש״י", delta: 0, hint: "התפילין שכולם מניחים" },
          { id: "rt", label: "רבינו תם", delta: 200, hint: "למי שנוהג להניח גם תפילין דרבינו תם" },
          { id: "pair", label: "זוג רש״י + ר״ת", delta: 3000 },
          { id: "shimusha", label: "שימושא רבה", delta: 400 },
        ],
      },
      {
        id: "batim",
        label: "סוג הבתים",
        defaultId: "gasot",
        values: [
          { id: "pshutot", label: "פשוטות", delta: -1900, hint: "עשויות מכמה חתיכות עור – הזולות ביותר, פחות עמידות" },
          { id: "dakot", label: "דקות", delta: -1100, hint: "עור אחד דק – כשרות לכתחילה, פחות עמידות לאורך שנים" },
          { id: "gasot", label: "גסות", delta: 0, hint: "מעור אחד עבה – ההידור המקובל, עמידות לשנים רבות" },
        ],
      },
      BATIM_SIZE,
      SCRIPT,
      MINHAG,
      { id: "hand", label: "יד הנחה", values: [{ id: "left", label: "יד שמאל (רגיל)" }, { id: "right", label: "יד ימין (איטר)", hint: "למי שכותב ביד שמאל" }] },
      TEFILLIN_STRAPS,
      TEFILLIN_COVER,
    ],
    includes: ["פרשיות כתובות ומוגהות", "בתים ורצועות", "נרתיק לפי הבחירה"],
    faq: [
      ["מה ההבדל בין גסות לדקות?", "בתים גסות עשויים מעור אחד עבה ועמידים לשנים רבות."],
      ["איזה גודל?", "3.6–3.8 ס״מ הם הגדלים הנפוצים לבר מצווה ולמבוגרים."],
    ],
    imageCaption: "תמונה: זוג תפילין",
  },
  {
    slug: "megillah",
    category: "megillot",
    title: "מגילת אסתר",
    short: "4 גדלים · \"המלך\" או רגילה · 4 סוגי כתב",
    description: "מגילת אסתר בכתב יד על קלף מעובד בשרטוט כפול. נכתבת בהזמנה אישית.",
    basePrice: 1500,
    stock: "mto",
    stockNote: "נכתבת בהזמנה אישית · כ־6–8 שבועות",
    featured: true,
    checklist: MEGILLAH_CHECKLIST,
    options: [
      MEGILLAH_SIZES,
      { id: "megillahType", label: "סוג מגילה", defaultId: "hamelech", values: [{ id: "hamelech", label: "\"המלך\"", delta: 300, hint: "כל עמוד (כמעט) פותח במילה \"המלך\"" }, { id: "regular", label: "רגילה", delta: 0 }] },
      SCRIPT,
      { id: "hidur", label: "רמת הידור", defaultId: "mehudar", values: [{ id: "mehudar", label: "מהודר", delta: 0 }, { id: "mehudar-min", label: "מהודר מן המהודר", delta: 600 }] },
      MEGILLAH_HANDLE,
      { id: "megCase", label: "בית למגילה", defaultId: "none", values: [{ id: "none", label: "בלי בית", delta: 0 }, { id: "wood", label: "בית עץ", delta: 250 }, { id: "silver", label: "בית כסף", delta: 1200 }] },
    ],
    includes: ["מגילה כתובה ומוגהת", "עצי מגילה", "אפשרות לבית למגילה"],
    faq: [
      ["מה זו מגילת \"המלך\"?", "מגילה שבה כל עמוד פותח במילה \"המלך\"."],
      ["כמה זמן לוקחת הכתיבה?", "בדרך כלל 6–8 שבועות."],
    ],
    imageCaption: "תמונה: מגילה פתוחה",
  },
  {
    slug: "megillah-case",
    category: "megillot",
    title: "בית למגילה",
    short: "עץ או כסף · לפי גודל המגילה",
    description: "בית מעוצב לשמירה על המגילה.",
    basePrice: 250,
    stock: "in",
    options: [
      { ...MEGILLAH_SIZES, values: MEGILLAH_SIZES.values.map((v) => ({ ...v, delta: 0 })) },
      { id: "material", label: "חומר", values: [{ id: "wood", label: "עץ", delta: 0 }, { id: "silver", label: "כסף", delta: 950 }] },
    ],
    includes: ["בית למגילה"],
    faq: [],
    imageCaption: "תמונה: בית למגילה",
  },
  {
    slug: "torah-new",
    category: "torah",
    title: "ספר תורה – כתיבה בהזמנה",
    short: "6 גבהים · 4 סוגי כתב",
    description: "כתיבת ספר תורה מלא, בליווי אישי מההתחלה ועד יום ההכנסה. המחיר נקבע לפי גובה היריעה, סוג הכתב ורמת ההידור.",
    basePrice: null,
    stock: "inquiry",
    options: [
      { id: "height", label: "גובה יריעה", help: "45–48 ס״מ הם הגבהים הנפוצים לבית כנסת.", defaultId: "45", values: ["36", "42", "45", "48", "52", "56"].map((h) => ({ id: h, label: `${h} ס״מ` })) },
      SCRIPT,
      { id: "torahType", label: "סוג", values: [{ id: "new", label: "כתיבה בהזמנה" }, { id: "ready", label: "ספר מוכן" }, { id: "partner", label: "שותפות בכתיבה", hint: "כמה משפחות משתתפות יחד בספר אחד" }] },
      { id: "torahCover", label: "לבוש הספר", values: [{ id: "mantle", label: "מעיל (נוסח אשכנז)" }, { id: "tik", label: "תיק (נוסח ספרד)" }, { id: "later", label: "נחליט בהמשך" }] },
      { id: "dedication", label: "מטרה", values: [{ id: "iluy", label: "לעילוי נשמה" }, { id: "zchut", label: "לזכות המשפחה" }, { id: "shul", label: "לבית כנסת" }] },
    ],
    includes: ["שיחת היכרות ובחירת קלף וכתב", "כתיבה, הגהה ותפירה", "ליווי עד יום ההכנסה"],
    faq: [["כמה זמן לוקחת כתיבת ספר תורה?", "בדרך כלל בין 9 ל־12 חודשים."]],
    imageCaption: "תמונה: ספר תורה פתוח",
    featured: true,
  },
  {
    slug: "torah-letter",
    category: "torah",
    title: "אות בספר תורה",
    short: "לזכות / לעילוי נשמה",
    description: "רכישת אות בספר תורה – לזכות ילד, לבר מצווה או לעילוי נשמה.",
    basePrice: 100,
    priceSuffix: "לאות",
    stock: "in",
    options: [{ id: "torahType", label: "סוג", values: [{ id: "letter", label: "אות בספר תורה" }] }],
    includes: ["תעודת השתתפות"],
    faq: [],
    imageCaption: "תמונה: כתיבת אות",
  },
  {
    slug: "torah-repair",
    category: "torah",
    title: "תיקון והגהת ספר תורה",
    short: "בדיקת מחשב + תיקון ידני",
    description: "בדיקה מלאה של ספר תורה קיים, תיקון אותיות והגהה.",
    basePrice: null,
    stock: "inquiry",
    options: [{ id: "torahType", label: "סוג", values: [{ id: "repair", label: "תיקון והגהה" }] }, SCRIPT],
    includes: ["בדיקת מחשב", "תיקון ידני", "דו״ח בדיקה"],
    faq: [],
    imageCaption: "תמונה: תיקון יריעה",
  },
  {
    slug: "bar-mitzvah",
    category: "packages",
    title: "חבילת בר מצווה",
    short: "תפילין, טלית, נרתיק ותיק",
    description: "תפילין מהודרות, טלית, נרתיק מעוצב ותיק – הכול מוכן ליום הגדול.",
    basePrice: 4200,
    stock: "in",
    featured: true,
    options: [BATIM_SIZE, SCRIPT, MINHAG],
    includes: ["תפילין רש״י גסות", "טלית", "נרתיק ותיק"],
    faq: [["מתי כדאי להזמין?", "כדאי להזמין 2–3 חודשים לפני בר המצווה."]],
    imageCaption: "תמונה: סט תפילין וטלית",
  },
  {
    slug: "mezuzah-set",
    category: "packages",
    title: "סט מזוזות לבית חדש",
    short: "מתאימים יחד גדלים וכמות",
    description: "נעבור יחד על הפתחים בבית ונרכיב סט מזוזות מתאים.",
    basePrice: null,
    stock: "inquiry",
    options: [SCRIPT],
    includes: ["ייעוץ אישי", "מזוזות לפי הצורך"],
    faq: [],
    imageCaption: "תמונה: סט מזוזות",
  },
];

/** The variant whose selection matches the chosen options (every key it defines must match) */
export function matchVariant(p: Product, sel: Record<string, string>) {
  return p.variants?.find((v) => Object.entries(v.selection).every(([k, val]) => sel[k] === val));
}

export function stockFor(p: Product, sel: Record<string, string>): StockStatus | "out" {
  const v = matchVariant(p, sel);
  return v ? v.stock_state : p.stock;
}

export function priceRange(p: Product): [number, number] | null {
  if (p.basePrice === null) return null;
  let min = p.basePrice;
  let max = p.basePrice;
  for (const g of p.options) {
    const deltas = g.values.map((v) => v.delta ?? 0);
    min += Math.min(...deltas);
    max += Math.max(...deltas);
  }
  return [min, max];
}

export function defaultSelection(p: Product): Record<string, string> {
  const sel: Record<string, string> = {};
  for (const g of p.options) sel[g.id] = g.defaultId ?? g.values[0].id;
  return sel;
}

export function priceFor(p: Product, sel: Record<string, string>): number | null {
  if (p.basePrice === null) return null;
  const v = matchVariant(p, sel);
  if (v && v.price !== null) return v.price;
  let price = p.basePrice;
  for (const g of p.options) {
    const v = g.values.find((x) => x.id === sel[g.id]);
    price += v?.delta ?? 0;
  }
  return price;
}

/** All filter groups for a category, merged from its products' options */
export function filterGroups(category: Category, products: Product[]): OptionGroup[] {
  const items = products.filter((p) => p.category === category.slug);
  return category.filters
    .map((id) => {
      const values = new Map<string, OptionValue>();
      let label = "";
      for (const p of items) {
        const g = p.options.find((o) => o.id === id);
        if (!g) continue;
        label = g.label;
        for (const v of g.values) if (!values.has(v.id)) values.set(v.id, v);
      }
      return { id, label, values: [...values.values()] };
    })
    .filter((g) => g.values.length > 0);
}

export const STOCK_LABEL: Record<StockStatus | "out", string> = {
  out: "אזל מהמלאי",
  in: "במלאי",
  low: "נותרו יחידות אחרונות",
  mto: "נכתב בהזמנה אישית",
  inquiry: "לבירורים ולהצעת מחיר",
};
