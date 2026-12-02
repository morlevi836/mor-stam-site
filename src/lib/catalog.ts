// Product catalog (example data).
// In the next phase this moves to the database and is edited from the admin.
// Price of a product = basePrice + the sum of the "delta" of every selected option.

export type StockStatus = "in" | "low" | "mto" | "inquiry";

export type OptionValue = { id: string; label: string; delta?: number };
export type OptionGroup = {
  id: string;
  label: string;
  values: OptionValue[];
  defaultId?: string;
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
  featured?: boolean;
};

export type CategorySlug = "mezuzot" | "tefillin" | "megillot" | "torah" | "klafim" | "packages";

export type Category = {
  slug: CategorySlug;
  name: string;
  intro: string;
  /** option-group ids that appear as filters in the shop */
  filters: string[];
  imageCaption: string;
};

// ---------- shared option groups
const SCRIPT: OptionGroup = {
  id: "script",
  label: "סוג כתב",
  values: [
    { id: "sefaradi", label: "ספרדי (וועליש)" },
    { id: "beit-yosef", label: "בית יוסף" },
    { id: "ari", label: "האר״י" },
    { id: "chabad", label: "חב״ד" },
  ],
};

const MEZUZAH_SIZES: OptionGroup = {
  id: "size",
  label: "גודל",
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
  values: [
    { id: "sefaradi", label: "ספרדי" },
    { id: "ashkenazi", label: "אשכנזי" },
    { id: "chabad", label: "חב״ד" },
  ],
};

const BATIM_SIZE: OptionGroup = {
  id: "batimSize",
  label: "גודל בתים",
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
  label: "גודל",
  defaultId: "28",
  values: [
    { id: "18", label: "18 ס״מ · 11 שורות", delta: 0 },
    { id: "28", label: "28 ס״מ · 21 שורות", delta: 700 },
    { id: "37", label: "37 ס״מ · 28 שורות", delta: 1500 },
    { id: "42", label: "42 ס״מ · חב״ד", delta: 2300 },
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
    slug: "klafim",
    name: "קלפים",
    intro: "קלפים מעובדים לסופרים ולמי שכותב – בגדלים שונים.",
    filters: ["klafType", "size"],
    imageCaption: "תמונה: קלף",
  },
  {
    slug: "packages",
    name: "חבילות",
    intro: "חבילות מוכנות – לבר מצווה ולבית חדש.",
    filters: ["script"],
    imageCaption: "תמונה: חבילת בר מצווה",
  },
];

export function getCategory(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug);
}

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
        defaultId: "mehudar",
        values: [
          { id: "kosher", label: "כשר", delta: -150 },
          { id: "mehudar", label: "מהודר", delta: 0 },
          { id: "mehudar-min", label: "מהודר מן המהודר", delta: 300 },
        ],
      },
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
        label: "סוג",
        defaultId: "rashi",
        values: [
          { id: "rashi", label: "רש״י", delta: 0 },
          { id: "rt", label: "רבינו תם", delta: 200 },
          { id: "pair", label: "זוג רש״י + ר״ת", delta: 3000 },
          { id: "shimusha", label: "שימושא רבה", delta: 400 },
        ],
      },
      {
        id: "batim",
        label: "בתים",
        defaultId: "gasot",
        values: [
          { id: "pshutot", label: "פשוטות", delta: -1900 },
          { id: "dakot", label: "דקות", delta: -1100 },
          { id: "gasot", label: "גסות", delta: 0 },
        ],
      },
      BATIM_SIZE,
      SCRIPT,
      MINHAG,
      { id: "hand", label: "יד הנחה", values: [{ id: "left", label: "יד שמאל (רגיל)" }, { id: "right", label: "יד ימין (איטר)" }] },
    ],
    includes: ["פרשיות כתובות ומוגהות", "בתים ורצועות", "נרתיק מגן"],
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
      { id: "megillahType", label: "סוג מגילה", defaultId: "hamelech", values: [{ id: "hamelech", label: "\"המלך\"", delta: 300 }, { id: "regular", label: "רגילה", delta: 0 }] },
      SCRIPT,
      { id: "hidur", label: "רמת הידור", defaultId: "mehudar", values: [{ id: "mehudar", label: "מהודר", delta: 0 }, { id: "mehudar-min", label: "מהודר מן המהודר", delta: 600 }] },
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
      { id: "height", label: "גובה יריעה", defaultId: "45", values: ["36", "42", "45", "48", "52", "56"].map((h) => ({ id: h, label: `${h} ס״מ` })) },
      SCRIPT,
      { id: "torahType", label: "סוג", values: [{ id: "new", label: "כתיבה בהזמנה" }, { id: "ready", label: "ספר מוכן" }, { id: "partner", label: "שותפות בכתיבה" }] },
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
    slug: "klaf-mezuzah",
    category: "klafim",
    title: "קלף למזוזה",
    short: "גדלים שונים לבחירה",
    description: "קלף מעובד למזוזה.",
    basePrice: 10,
    stock: "in",
    options: [
      { id: "klafType", label: "סוג", values: [{ id: "mezuzah", label: "קלף למזוזה" }] },
      { ...MEZUZAH_SIZES, defaultId: "10", values: MEZUZAH_SIZES.values.map((v, i) => ({ ...v, delta: i * 10 })) },
    ],
    includes: ["קלף מעובד"],
    faq: [],
    imageCaption: "תמונה: קלף למזוזה",
  },
  {
    slug: "klaf-megillah",
    category: "klafim",
    title: "קלף למגילה",
    short: "18 / 28 / 37 ס״מ · שרטוט כפול",
    description: "קלף למגילה בשלושה גדלים, שרטוט כפול.",
    basePrice: 650,
    stock: "in",
    checklist: {
      title: "קלף למגילה בשלושה גדלים",
      items: ["18 ס״מ גובה – 11 שורות (רוחב שורה 16 ס״מ)", "28 ס״מ גובה – 21 שורות", "37 ס״מ גובה – 28 שורות", "1 ס״מ גובה שורה, שרטוט כפול"],
    },
    options: [
      { id: "klafType", label: "סוג", values: [{ id: "megillah", label: "קלף למגילה" }] },
      { ...MEGILLAH_SIZES, values: MEGILLAH_SIZES.values.map((v) => ({ ...v, delta: 0 })) },
    ],
    includes: ["קלף מעובד ומשורטט"],
    faq: [],
    imageCaption: "תמונה: קלף למגילה",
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

export function getProduct(slug: string) {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function productsIn(category: CategorySlug) {
  return PRODUCTS.filter((p) => p.category === category);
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
  let price = p.basePrice;
  for (const g of p.options) {
    const v = g.values.find((x) => x.id === sel[g.id]);
    price += v?.delta ?? 0;
  }
  return price;
}

/** All filter groups for a category, merged from its products' options */
export function filterGroups(category: Category): OptionGroup[] {
  const items = productsIn(category.slug);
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

export const STOCK_LABEL: Record<StockStatus, string> = {
  in: "במלאי",
  low: "נותרו יחידות אחרונות",
  mto: "נכתב בהזמנה אישית",
  inquiry: "לבירורים ולהצעת מחיר",
};
