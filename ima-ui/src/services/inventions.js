// Creator inventions (Ori Cohen) — shop data, concept stage only.
// Source of truth: creator/inventions/README.md + SHOP_TAB_SPEC.md.
// Nothing here is for sale: no checkout, no order, interest only, until
// a manufactured + safety-verified product, a signed Israeli fiscal
// body, real price/shipping, patent advice and Ori's approval exist.
//
// Pricing honesty: only the nail clipper has a BOM-based estimate.
// Retail estimate = BOM(USD) x 2.2 (assembly, QC, packaging,
// distribution, margin) x 1.18 (estimated Israeli VAT). It is an
// estimate, not a final price. Display conversion uses the site FX
// table in localization.js (ILS 3.3641, dated) — the planning rate
// ~₪3.6/$ would give slightly higher shekel ranges; both are shown
// in the package manifest. Every other invention: price TBD, no
// invented numbers.
export const ESTIMATE_FACTOR = 2.2 * 1.18; // manufacturing margin + VAT est.
export function retailEstimateUsd(bomUsd) {
  return Math.round(bomUsd * ESTIMATE_FACTOR);
}

export const INVENTIONS = [
  {
    id: 'automatic-nail-clipper',
    status: 'concept',
    visual: 'clipper',
    he: {
      name: 'קוצץ ציפורניים אוטומטי לחמש ציפורניים',
      desc: 'ידיים ורגליים, ימין ושמאל, כל גיל. כל חמש האצבעות נכנסות פנימה: תעלות אצבע עצמאיות ומתכווננות נעות אל כל אצבע (מתפרשות או מתקרבות לפי הרווחים הטבעיים), מפרידים רכים מתרחבים ביניהן, תעלה צדדית לאגודל, תוספות מידה, וסריקת תלת־ממד של היד או הרגל לפני המיקום. הנחיה קולית וחזותית, וחיישנים מוודאים שכל אצבע יושבת נכון — אצבע חסרה או לא במקומה עוצרת את הפעולה ומבקשת תיקון. להב סגור ולא חשוף, מדידה פנימית ±0.2 מ״מ, מניעת ציפורן חודרנית והפניה מוקדמת כשצריך. ולאן הציפורניים הגזוזות מתרוקנות? שאיבה מכל תעלה מובילה את הגזירים לתא פסולת אטום וניתן להסרה, עם מסנן — חיישן מודיע כשהתא מלא, מרוקנים אותו בהיגיינה בלי לגעת בגזירים, המסנן ניתן לשטיפה או להחלפה, ויש הפרדת היגיינה בין ידיים לרגליים. חשמל: נטען ב־USB-C וגם עובד מהחשמל בבית, עם בטיחות חשמלית מלאה — בידוד, הגנה מפני חימום יתר ועצירת חירום. הפעלה ברורה ופשוטה לכולם: כפתור אחד, הנחיה קולית וחזותית בכל שפה, נגישות מלאה, מצבי בטיחות וגבולות ברורים — המכשיר לא יפעל אם משהו לא במקומו.',
    },
    en: {
      name: 'Automatic five-nail clipper',
      desc: 'Hands and feet, right and left, every age. All five fingers go fully inside: independent adjustable finger channels move to each finger (spreading or closing with the natural gaps), soft expanding separators sit between them, a side channel takes the thumb, size inserts fit different hands, and a 3D scan of the hand or foot precedes placement. Voice and visual guidance, and sensors confirm every finger is seated — a missing or misplaced finger stops the action and asks for adjustment. Enclosed blade, never exposed; internal measurement ±0.2mm; ingrown-nail prevention with early referral when needed. And where do the clipped nails go? Suction from each channel carries the clippings into a sealed, removable debris chamber with a filter — a sensor says when it is full, you empty it hygienically without touching the clippings, the filter is washable or replaceable, and hand/foot hygiene is kept separate. Power: USB-C rechargeable and mains-powered at home, with full electrical safety — insulation, overheating protection and an emergency stop. Clear and simple for everyone: one button, voice and visual guidance in every language, full accessibility, safe modes and clear limits — the device will not run if anything is out of place.',
    },
    tiers: [
      { id: 'basic', name: 'Basic', bomUsd: [45, 80] },
      { id: 'pro', name: 'Pro', bomUsd: [88, 170] },
      { id: 'clinic', name: 'Clinic', bomUsd: [180, 300] },
    ],
    // Full nail-design module (Ori, 2026-12-28): shape + polish/gel art.
    // Honest limits are part of the product text, not fine print.
    designModule: {
      bomUsd: [35, 70],
      he: {
        name: 'מודול עיצוב ציפורניים מלא (תוספת)',
        desc: 'עיצוב מלא במכשיר: בחירת צורה, לק וג׳ל, הדפסת אמנות מדויקת על הציפורן, תבניות מוכנות ועיצובים אישיים שלכם. בכנות: דיוק ההדפסה והצביעה מוגבל בגודל הציפורן ובתנועה; ייבוש ויישוב ג׳ל ב־UV רק במינון בטוח ומבוקר; הסרה בטוחה בלי לפגוע בציפורן; היגיינה בין שימושים ובדיקת אלרגיה לחומרים לפני שימוש ראשון. המטרה שלנו: טוב יותר מאמנות אנושית — דיוק, חזרתיות, פירוט והתאמה אישית מעבר ליד אנושית: הדפסת מיקרו, מרקם תלת־ממדי, מיפוי בד־ציור לכל ציפורן בנפרד, ואמנות אישית בבינה מלאכותית. בכנות: זו מטרה, עוד לא הוכח — לא נטען לעליונות מוכחת עד שנמדוד איכות מול מדדי מעצבים אנושיים בבדיקות אמיתיות. מעצבות ומעצבי ציפורניים אנושיים הם שותפים ויוצרים בשוק עיצובים עם תמלוגים: העיצובים שלהם נכנסים לספרייה ומזכים אותם על כל שימוש.',
      },
      en: {
        name: 'Full nail-design module (add-on)',
        desc: 'Full design in the device: shape choice, polish and gel, precise art printing on the nail, ready templates and your own custom designs. Honestly: printing and painting precision is limited by nail size and movement; gel drying/curing uses UV only at a safe, controlled dose; safe removal without harming the nail; hygiene between uses and an allergy check for materials before first use. Our aim: better than human nail art — precision, repeatability, detail and personalization beyond a human hand: micro-printing, 3D texture, per-nail canvas mapping, and AI custom art. Honestly: that is the aim, not yet proven — we claim no proven superiority until quality is measured against human-designer benchmarks in real tests. Human nail designers are partners and creators in a royalty marketplace: their designs enter the library and earn them on every use.',
      },
    },
    // Animals (Ori, 2026-12-28): a SEPARATE pet variant/head only.
    // The human device is never used on animals.
    petVariant: {
      bomUsd: [30, 60],
      he: {
        name: 'גרסת חיות נפרדת — כלבים וחתולים (ראש נפרד)',
        desc: 'לבעלי חיים יש גרסה וראש נפרדים לגמרי — לעולם לא משתמשים במכשיר האנושי על חיות. הראש לחיות מתוכנן לציפורני כלבים וחתולים, עם חיישן שמזהה את כלי הדם (ה״קוויק״) כדי לא לחתוך לתוכו, פעולה שקטה ומהירה להפחתת לחץ, בלי ריסון כואב, והפניה לווטרינר כשיש ספק, פציעה או ציפורן חודרנית. קונספט בלבד — לא למכירה.',
      },
      en: {
        name: 'Separate pet variant — dogs and cats (separate head)',
        desc: 'Animals get a completely separate variant and head — the human device is never used on animals. The pet head is designed for dog and cat claws, with a sensor that detects the blood vessel (the “quick”) so it never cuts into it, quiet fast action to reduce stress, no painful restraint, and referral to a veterinarian whenever there is doubt, injury or an ingrown claw. Concept only — not for sale.',
      },
    },
  },
  {
    id: 'ima-impact-window', status: 'concept', visual: 'window', priceTbd: true,
    he: { name: 'IMA Impact Window — חלון ההשפעה', desc: 'גילוי המצאה מתועד בריפו של אמא. קונספט — לא מוצר, לא פטנט, אין מחיר.' },
    en: { name: 'IMA Impact Window', desc: 'An invention disclosure documented in IMA’s repository. Concept — not a product, not a patent, no price yet.' },
  },
  {
    id: 'ip-001', status: 'concept', visual: 'chip', priceTbd: true,
    he: { name: 'IP-001 — מישור בקרה (Control Plane)', desc: 'מועמד להמצאה מתועד בריפו, דורש חוות דעת פטנטים. קונספט — אין מחיר.' },
    en: { name: 'IP-001 — Control Plane', desc: 'A documented invention candidate in the repository, awaiting patent advice. Concept — no price yet.' },
  },
  {
    id: 'ip-002', status: 'concept', visual: 'memory', priceTbd: true,
    he: { name: 'IP-002 — זיכרון בהסכמה (Consent Memory)', desc: 'מועמד להמצאה מתועד בריפו, דורש חוות דעת פטנטים. קונספט — אין מחיר.' },
    en: { name: 'IP-002 — Consent Memory', desc: 'A documented invention candidate in the repository, awaiting patent advice. Concept — no price yet.' },
  },
  {
    id: 'ip-003', status: 'concept', visual: 'bridge', priceTbd: true,
    he: { name: 'IP-003 — גשר מודל־עולם (World-Model Bridge)', desc: 'מועמד להמצאה מתועד בריפו, דורש חוות דעת פטנטים. קונספט — אין מחיר.' },
    en: { name: 'IP-003 — World-Model Bridge', desc: 'A documented invention candidate in the repository, awaiting patent advice. Concept — no price yet.' },
  },
  {
    id: 'ip-004', status: 'concept', visual: 'evidence', priceTbd: true,
    he: { name: 'IP-004 — פרוטוקול מצב־ראיות (Evidence-State Protocol)', desc: 'מועמד להמצאה מתועד בריפו, דורש חוות דעת פטנטים. קונספט — אין מחיר.' },
    en: { name: 'IP-004 — Evidence-State Protocol', desc: 'A documented invention candidate in the repository, awaiting patent advice. Concept — no price yet.' },
  },
  {
    id: 'daily-invention', status: 'concept', visual: 'spark', priceTbd: true,
    he: { name: 'המצאה יומית של אמא (Daily Invention)', desc: 'מנגנון פעיל בתיעוד: בכל יום אמא שואלת מה אפשר להמציא שעוד לא קיים. לא מוצר למכירה — אין מחיר.' },
    en: { name: 'IMA Daily Invention', desc: 'A documented active mechanism: every day IMA asks what can be invented that does not exist yet. Not a product for sale — no price.' },
  },
];

export function inventionText(inv, lang, field) {
  return (inv[lang] || inv.en)[field];
}
