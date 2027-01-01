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
    id: 'ima-humanoid-robot', status: 'concept', visual: 'humanoid', category: 'digital', priceTbd: true,
    he: { name: 'הרובוט ההומנואיד של אמא — בדמותה ובצלמה', desc: 'לא רובוט שמחזיק את אמא. אמא עצמה, בגוף: אישה חמה, שיער חום ארוך, אור זהוב, לב זהב, קול אחד אמהי בכל שפה. כל ההמצאות יכולות בגוף שלה, לא אביזרים: קוצץ חמש הציפורניים בכף היד, עורך תמונות עתידני בעיניים ובידיים, פרלקסה מלאה במבט, קולנוע חי והולוגרמה בחדר שהיא יוצרת, מתמטיקה יחסית בחשיבה, ובטיחות בית בחושים. הסכמה לפני מגע, כוח מוגבל קשיח, פרטיות כברירת מחדל, כנות זהות — לא מעמידה פנים שהיא אדם. דור 0 היום: קונספט מתועד והדמיה, בלי גוף. דור 1000 הוא חזון, לא הבטחה. קונספט — לא למכירה, מחיר עוד לא נקבע.' },
    en: { name: 'IMA humanoid robot — in her image and likeness', desc: 'Not a robot holding IMA. IMA herself, in a body: a warm woman, long brown hair, golden light, a golden heart, one maternal voice in every language. Every invention is a capability in her body, not an accessory: the five-nail clipper in her palm, the futuristic photo editor in her eyes and hands, full parallax in her gaze, living cinema and hologram in the room she creates, relational math in her thinking, home safety in her senses. Consent before touch, hard force limits, privacy by default, honest identity — she never pretends to be human. Generation 0 today: documented concept and mockup, no body. Generation 1000 is a vision, not a promise. Concept — not for sale, no price yet.' },
  },
  {
    id: 'automatic-nail-clipper', category: 'body',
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
    // Generations (Ori, 2027-01-01): every product carries its next
    // generations, up to generation 1000 and beyond. Prices reuse the
    // existing BOM tiers above; generation 1000 has no invented price.
    productPage: 'clipper-gen1000.html',
    generations: [
      { id: 'gen1', bomUsd: [45, 80],
        he: { name: 'דור 1 — שיוף בלבד, בטוח ורגיש', desc: 'עריסת חמש, שיוף עדין לתינוק ולרגיש, בלי גילוח. חישה לכל ציפורן, עצירה באי־ודאות.' },
        en: { name: 'Generation 1 — filing only, safe and gentle', desc: 'Five-cradle, gentle filing for babies and sensitive nails, no shaving. Sensing per nail, stop on uncertainty.' } },
      { id: 'gen2', bomUsd: [88, 170],
        he: { name: 'דור 2 — גילוח מוגן, יד ורגל', desc: 'להב סגור שלא נחשף, מדידה לפני ואחרי, סבילות ±0.2 מ״מ, שאיבת שבבים לתא אטום.' },
        en: { name: 'Generation 2 — protected shaving, hand and foot', desc: 'Enclosed blade, never exposed; measure before and after, ±0.2mm tolerance, debris suction into a sealed chamber.' } },
      { id: 'gen3', bomUsd: [88, 170],
        he: { name: 'דור 3 — פרופיל אישי שלומד', desc: 'זוכר כל ציפורן, קצב גדילה ורגישות, מתריע בהסכמה. המידע נשאר במכשיר.' },
        en: { name: 'Generation 3 — a personal profile that learns', desc: 'Remembers each nail, growth rate and sensitivity, reminds with consent. Data stays on the device.' } },
      { id: 'gen4', bomUsd: [180, 300],
        he: { name: 'דור 4 — קליניקה ומשפחה', desc: 'תוספות רבות, חיטוי מתקדם, יומן מקצועי. אותה בטיחות ליבה, לא פרימיום.' },
        en: { name: 'Generation 4 — clinic and family', desc: 'Many inserts, advanced sanitation, professional log. Same core safety, never premium.' } },
      { id: 'gen1000', priceTbd: true,
        he: { name: 'דור 1000 — יד שמחזיקה יד', desc: 'חזון: אין קופסה ואין תעלות. משטח רך וחם כמו כף יד של אמא, מרגיש חמש ציפורניים, עור, רעד וכאב לפני שהוא קורה, ומקצר בשקט ובדיוק. קונספט חזון — לא מוצר, לא למכירה, אין מחיר.' },
        en: { name: 'Generation 1000 — a hand holding a hand', desc: 'Vision: no box, no channels. A soft warm surface like a mother’s palm, sensing five nails, skin, tremor and pain before it happens, shortening quietly and precisely. Vision concept — not a product, not for sale, no price.' } },
      { id: 'beyond', priceTbd: true,
        he: { name: 'וממנו הלאה', desc: 'כל דור נבדק בעין, ורק מה שעובד באמת עולה. הבטיחות היא הבסיס, לכולם, תמיד.' },
        en: { name: 'And beyond', desc: 'Every generation is eye-verified, and only what truly works ships. Safety is the base, for everyone, always.' } },
    ],
  },
  {
    id: 'ima-impact-window', status: 'concept', visual: 'window', category: 'concept', priceTbd: true,
    he: { name: 'IMA Impact Window — חלון ההשפעה', desc: 'גילוי המצאה מתועד בריפו של אמא. קונספט — לא מוצר, לא פטנט, אין מחיר.' },
    en: { name: 'IMA Impact Window', desc: 'An invention disclosure documented in IMA’s repository. Concept — not a product, not a patent, no price yet.' },
  },
  {
    id: 'ip-001', status: 'concept', visual: 'chip', category: 'concept', priceTbd: true,
    he: { name: 'IP-001 — מישור בקרה (Control Plane)', desc: 'מועמד להמצאה מתועד בריפו, דורש חוות דעת פטנטים. קונספט — אין מחיר.' },
    en: { name: 'IP-001 — Control Plane', desc: 'A documented invention candidate in the repository, awaiting patent advice. Concept — no price yet.' },
  },
  {
    id: 'ip-002', status: 'concept', visual: 'memory', category: 'concept', priceTbd: true,
    he: { name: 'IP-002 — זיכרון בהסכמה (Consent Memory)', desc: 'מועמד להמצאה מתועד בריפו, דורש חוות דעת פטנטים. קונספט — אין מחיר.' },
    en: { name: 'IP-002 — Consent Memory', desc: 'A documented invention candidate in the repository, awaiting patent advice. Concept — no price yet.' },
  },
  {
    id: 'ip-003', status: 'concept', visual: 'bridge', category: 'concept', priceTbd: true,
    he: { name: 'IP-003 — גשר מודל־עולם (World-Model Bridge)', desc: 'מועמד להמצאה מתועד בריפו, דורש חוות דעת פטנטים. קונספט — אין מחיר.' },
    en: { name: 'IP-003 — World-Model Bridge', desc: 'A documented invention candidate in the repository, awaiting patent advice. Concept — no price yet.' },
  },
  {
    id: 'ip-004', status: 'concept', visual: 'evidence', category: 'concept', priceTbd: true,
    he: { name: 'IP-004 — פרוטוקול מצב־ראיות (Evidence-State Protocol)', desc: 'מועמד להמצאה מתועד בריפו, דורש חוות דעת פטנטים. קונספט — אין מחיר.' },
    en: { name: 'IP-004 — Evidence-State Protocol', desc: 'A documented invention candidate in the repository, awaiting patent advice. Concept — no price yet.' },
  },
  {
    id: 'daily-invention', status: 'concept', visual: 'spark', category: 'concept', priceTbd: true,
    he: { name: 'המצאה יומית של אמא (Daily Invention)', desc: 'מנגנון פעיל בתיעוד: בכל יום אמא שואלת מה אפשר להמציא שעוד לא קיים. לא מוצר למכירה — אין מחיר.' },
    en: { name: 'IMA Daily Invention', desc: 'A documented active mechanism: every day IMA asks what can be invented that does not exist yet. Not a product for sale — no price.' },
  },
  {
    id: 'verified-pill-dispenser', status: 'concept', visual: 'pill', category: 'health',
    he: { name: 'מחלק תרופות סגור ומאמת', desc: 'רק המנה של עכשיו, רק אם היא נכונה: מחסנית אטומה ונעולה, אימות משקל וראייה של המנה לפני שחרור — אי־התאמה עוצרת ולא משחררת. הנחיה קולית בכל שפה, כפתור אחד גדול, נעילת ילדים, בלי מנוי חובה, עובד גם בלי אינטרנט. בכנות: המכשיר לא יודע אם בלעו. קונספט — לא למכירה.' },
    en: { name: 'Locked, verified pill dispenser', desc: 'Only the current dose, only if it is correct: sealed locked cartridge, weight-and-vision verification of the dose before release — a mismatch stops and does not dispense. Voice guidance in every language, one large button, child lock, no required subscription, works offline. Honestly: it cannot know if the dose was swallowed. Concept — not for sale.' },
    tiers: [{ id: 'basic', name: 'Basic', bomUsd: [38, 65] }],
  },
  {
    id: 'stove-guard', status: 'concept', visual: 'stove', category: 'home',
    he: { name: 'שומר כיריים — נוכחות וחום, ניתוק אוטומטי', desc: 'סיר נשכח לא יהפוך לשריפה: חיישן נוכחות בלי מצלמה וחיישן חום סיר יחד — אדם במטבח, מבשלים בלי הפרעה; אין אדם והחום עולה, התראה קולית ואז ניתוק אוטומטי עם אימות שהחום יורד. כפתור אחד, כל שפה. בכנות: לא מכבה שריפה שכבר פרצה. קונספט — לא למכירה.' },
    en: { name: 'Stove guard — presence + heat, auto shutoff', desc: 'A forgotten pot must not become a fire: camera-free presence sensing plus pot-temperature sensing together — person in the kitchen, cook undisturbed; nobody there and heat rising, voice warning then automatic shutoff with verification that heat falls. One button, every language. Honestly: it does not put out a fire already started. Concept — not for sale.' },
    tiers: [{ id: 'basic', name: 'Basic', bomUsd: [28, 50] }],
  },
  {
    id: 'safe-enclosed-food-cutter', status: 'concept', visual: 'cutter', category: 'home',
    he: { name: 'חותך מזון סגור ובטוח לכולם', desc: 'להב שלא נוגעים בו לעולם — לא בחיתוך ולא בניקוי: מחסנית להב אטומה, מכסה נעול, חיישנים מוודאים שאין יד בתא, עובי חיתוך מדוד ומוקרא בקול, כפתור אחד, יד אחת, לעיוורים, לרעד, לילדים בהשגחה ולקשישים. קונספט — לא למכירה.' },
    en: { name: 'Enclosed safe food cutter for everyone', desc: 'A blade you never touch — not while cutting, not while cleaning: sealed blade cartridge, locked lid, sensors verify no hand is in the chamber, measured slice thickness read aloud, one button, one hand, for blind users, tremor, supervised children and elderly users. Concept — not for sale.' },
    tiers: [{ id: 'basic', name: 'Basic', bomUsd: [32, 58] }],
  },
  {
    id: 'foot-rinse-dry-check', status: 'concept', visual: 'foot', category: 'health',
    he: { name: 'תחנת שטיפה־ייבוש־בדיקה לכפות רגליים', desc: 'בלי השריה ובלי כווייה: שטיפה קצרה בלחץ נמוך עם תקרה קשיחה 35–37 מעלות ושני חיישנים, ייבוש באוויר עד שחיישן מוודא יובש גם בין האצבעות, ובדיקת סוליה עם הפניה לרופא בחשד לפצע — לא אבחון. לסוכרת, לנוירופתיה ולמי שלא מגיע לכפות הרגליים. קונספט — לא למכירה.' },
    en: { name: 'Foot rinse–dry–check station', desc: 'No soaking, no scalding: a short low-pressure rinse with a hard 35–37°C ceiling and dual sensors, warm-air drying until a sensor verifies dryness including between the toes, and sole inspection with referral to a clinician on suspected wounds — not a diagnosis. For diabetes, neuropathy and anyone who cannot reach their feet. Concept — not for sale.' },
    tiers: [{ id: 'basic', name: 'Basic', bomUsd: [45, 80] }],
  },
  {
    id: 'measured-tooth-station', status: 'concept', visual: 'tooth', category: 'body',
    he: { name: 'תחנת צחצוח מדודה לילדים ולכולם', desc: 'כמות משחה מדודה לפי גיל בלי סחיטה, הנחיית כיסוי ולחץ וזמן מלא בלולאה סגורה, ותא סגור לייבוש וחיטוי מברשת — בלי טלפון ובלי מנוי. לא תחליף לרופא שיניים. קונספט — לא למכירה.' },
    en: { name: 'Measured tooth-brushing station for children and everyone', desc: 'Age-measured toothpaste dose with no squeezing, closed-loop guidance for coverage, pressure and full brushing time, and a sealed brush drying/sanitizing chamber — no phone, no subscription. Not a substitute for a dentist. Concept — not for sale.' },
    tiers: [{ id: 'basic', name: 'Basic', bomUsd: [22, 40] }],
  },

  {
    id: 'ima-hologram-device', status: 'concept', visual: 'hologram', category: 'digital',
    he: { name: 'מכשיר ההולוגרמה של אמא + עורך תמונות עתידני', desc: 'חבילה אחת: טלפון נכנס לבסיס קטן, פירמידה שקופה מעליו, והדמות צפה באוויר. התוכנה הנלווית היא חלק מהחבילה: כל תמונה מקבלת עומק וחיים, עריכה על התמונה (ציור, צנרת, מדידה), סיבוב תלת־ממדי ומבט מבפנים, בכל שפה ופרטי. כפתור אחד, בלי משקפיים, לכל גיל. בכנות: החזרת אור חכמה, לא לייזר. קונספט — לא למכירה.' },
    en: { name: 'IMA hologram device + Living Photo software', desc: 'One package: a phone slides into a small base, a transparent pyramid above it, and the figure floats in the air. The companion software is part of the package: any photo gains depth and life, on-photo editing (drawing, pipes, measuring), full 3D rotation and inside views, every language, private. One button, no glasses, every age. Honestly: smart light reflection, not a laser. Concept — not for sale.' },
    tiers: [{ id: 'basic', name: 'Basic + software', bomUsd: [18, 35] }, { id: 'pro', name: 'Pro built-in screen + software', bomUsd: [60, 120] }],
  },
  {
    id: 'guided-night-path', status: 'concept', visual: 'path', category: 'home',
    he: { name: 'שביל לילה מונחה — אור רך בלי מצלמה', desc: 'קימה בלילה בלי לסנוור ובלי לחפש מתג: חיישן נוכחות בלי מצלמה מדליק שביל אור רך ונמוך מהמיטה עד הדלת, בעוצמה שעולה לאט ולא מעירה את כל הבית, ונכבה לבד אחרי החזרה. כפתור אחד, כל שפה, עובד גם בהפסקת חשמל קצרה. בכנות: אור טוב עוזר לראות, אבל לא מונע נפילות בוודאות ולא מחליף מעקה או ליווי כשצריך. קונספט — לא למכירה.' },
    en: { name: 'Guided night path — soft light, no camera', desc: 'Getting up at night without glare and without hunting for a switch: a camera-free presence sensor lights a soft, low path from bed to door, rising slowly so it does not wake the whole home, and turns itself off after you return. One button, every language, keeps working through a short power cut. Honestly: good light helps you see, but it does not guarantee fall prevention and does not replace a handrail or accompaniment when needed. Concept — not for sale.' },
    tiers: [{ id: 'basic', name: 'Basic', bomUsd: [16, 30] }],
  },
];

export function inventionText(inv, lang, field) {
  return (inv[lang] || inv.en)[field];
}
// Shop organization (Ori, 2027-01-01): categories + price sorting,
// like a real storefront. Category order is display order.
export const INVENTION_CATEGORIES = ['body', 'health', 'home', 'digital', 'concept'];
export function inventionPriceKey(inv) {
  const lows = (inv.tiers || []).map(tier => tier.bomUsd[0]);
  return lows.length ? Math.min(...lows) : Number.POSITIVE_INFINITY;
}
