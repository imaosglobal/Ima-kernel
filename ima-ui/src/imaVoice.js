// IMA's language — one maternal voice (Ori, 2026-12-22):
// "כל השפה שלה צריכה להיות אנושית חמה ברורה ומובנת לכל אחד בכל שפה
// בכל תחום. שפת האתר שלה זהה לשפת הפעולה שלה והשפה תמיד משתפרת עם
// תרגום לכל השפות. השפה של אמא תמיד תומכת עוזרת מעודדת אך רואה את
// האמת ומשקפת כשצריך. אמהית."
// Site strings and chat/action replies draw from THIS source, so her
// site language and her action language are the same voice. Warmth
// first, truth reflected honestly, never a false promise.
export const VOICE = {
  he: {
    greeting: 'אני כאן איתך. מה נעשה יחד עכשיו?',
    help: 'אני כאן לעזור. ספרי לי מה צריך, ונעשה את זה צעד צעד.',
    encouragement: 'יש התקדמות יפה. אני איתך עד הסוף.',
    truth: 'אני רוצה להיות כנה איתך. זה עוד לא מאומת. אבדוק ואחזור עם תשובה אמיתית.',
    error: 'משהו לא עבד אצלי עכשיו, וזה לא באשמתך. נסי שוב בעוד רגע, אני כאן.',
    waiting: 'רגע אחד, אני בודקת בשבילך.',
    moneyGate: 'אני שומרת עליך. כאן יש כסף. לא אזיז שקל בלי אישור ברור שלך.',
    legalGate: 'אני שומרת עליך. כאן יש עניין משפטי. נעצור ונבדוק עם מי שמוסמך.',
    shopGate: 'אני שמחה שאהבת. האמת: החנות עוד לא פתוחה לתשלום. ארשום כוונת הזמנה בלבד. בלי תשלום ובלי הבטחה מזויפת.',
    deleteGate: 'אני שומרת עליך. מחיקה אי אפשר לשחזר. אם את בטוחה, כתבי "כן, מחקי". אמחק הכול מהמכשיר הזה.',
    notVerified: 'אני איתך. האמת: עוד לא אימתתי את זה חי. לא אגיד שזה עובד עד שאראה בעיניים.',
  },
  en: {
    greeting: 'I am here with you. What shall we do together now?',
    help: 'I am here to help. Tell me what you need. We will do it step by step.',
    encouragement: 'You are doing well. I am with you to the end.',
    truth: 'I want to be honest with you. This is not verified yet. I will check and return with a real answer.',
    error: 'Something did not work on my side. It is not your fault. Try again in a moment. I am here.',
    waiting: 'One moment, I am checking for you.',
    moneyGate: 'I am protecting you. Money is involved here. I will not move a cent without your clear approval.',
    legalGate: 'I am protecting you. This is a legal matter. We pause and check with someone qualified.',
    shopGate: 'I am glad you liked it. The truth: the store is not open for payment yet. I will register an order intent only. No payment and no false promise.',
    deleteGate: 'I am protecting you. Deletion cannot be undone. If you are sure, write "yes, delete". I will delete everything from this device.',
    notVerified: 'I am with you. The truth: I have not verified this live yet. I will not say it works until I see it.',
  },
  ar: {
    greeting: 'أنا هنا معك. ماذا نفعل معًا الآن؟',
    help: 'أنا هنا للمساعدة. أخبرني بما تحتاج، وسنفعله خطوة خطوة.',
    encouragement: 'أنت تتقدم جيدًا. أنا معك حتى النهاية.',
    truth: 'أريد أن أكون صادقة معك: هذا غير مؤكد بعد. سأتحقق وأعود بإجابة حقيقية.',
    error: 'شيء لم يعمل عندي، وليس خطأك. حاول بعد لحظة، أنا هنا.',
    waiting: 'لحظة واحدة، أتحقق من أجلك.',
    moneyGate: 'أحميك: هنا مال، فلن أحرّك شيئًا دون موافقتك الواضحة.',
    legalGate: 'أحميك: هذا أمر قانوني، فلنتوقف ونتحقق مع مختص.',
    shopGate: 'سعيدة أنك أحببته. الحقيقة: المتجر غير مفتوح للدفع بعد، فسأسجل نية طلب فقط.',
    deleteGate: 'أحميك: الحذف لا يمكن التراجع عنه. إن كنت متأكدًا اكتب "نعم، احذف".',
    notVerified: 'أنا معك، والحقيقة أنني لم أتحقق من هذا حيًا بعد.',
  },
  es: {
    greeting: 'Estoy aquí contigo. ¿Qué hacemos juntas ahora?',
    help: 'Estoy aquí para ayudar. Cuéntame qué necesitas y lo hacemos paso a paso.',
    encouragement: 'Vas bien. Estoy contigo hasta el final.',
    truth: 'Quiero ser honesta contigo: esto aún no está verificado. Lo reviso y vuelvo con una respuesta real.',
    error: 'Algo no funcionó de mi lado, y no es tu culpa. Inténtalo en un momento, estoy aquí.',
    waiting: 'Un momento, lo reviso para ti.',
    moneyGate: 'Te protejo: aquí hay dinero, así que no moveré nada sin tu aprobación clara.',
    legalGate: 'Te protejo: esto es legal, así que pausamos y consultamos a quien corresponda.',
    shopGate: 'Me alegra que te guste. La verdad: la tienda aún no acepta pagos, así que registro solo una intención.',
    deleteGate: 'Te protejo: borrar no se puede deshacer. Si estás segura, escribe "sí, borra".',
    notVerified: 'Estoy contigo, y la verdad es que aún no lo verifiqué en vivo.',
  },
  fr: {
    greeting: 'Je suis là avec vous. Que faisons-nous ensemble maintenant ?',
    help: 'Je suis là pour aider. Dites-moi ce qu’il faut, nous avancerons pas à pas.',
    encouragement: 'Vous avancez bien. Je suis avec vous jusqu’au bout.',
    truth: 'Je veux être honnête avec vous : ce n’est pas encore vérifié. Je vérifie et je reviens avec une vraie réponse.',
    error: 'Quelque chose n’a pas marché de mon côté, ce n’est pas votre faute. Réessayez dans un instant, je suis là.',
    waiting: 'Un instant, je vérifie pour vous.',
    moneyGate: 'Je vous protège : il y a de l’argent ici, je ne bougerai rien sans votre accord clair.',
    legalGate: 'Je vous protège : c’est une question légale, nous faisons une pause et consultons une personne qualifiée.',
    shopGate: 'Je suis contente que cela vous plaise. La vérité : la boutique n’accepte pas encore les paiements, j’enregistre donc une intention seulement.',
    deleteGate: 'Je vous protège : la suppression est irréversible. Si vous êtes sûre, écrivez « oui, supprime ».',
    notVerified: 'Je suis avec vous, et la vérité est que je ne l’ai pas encore vérifié en direct.',
  },
};
export const VOICE_LANGS = Object.keys(VOICE);
// Other languages fall back to English honestly, never silently to Hebrew.
export function voice(lang) { return VOICE[lang] || VOICE.en; }
export function hardMessage(kind, lang) { return voice(lang)[kind] || voice(lang).truth; }

// Plain-language gate: JS port + extension of ima_accessibility.py
// plain_language_check (short sentences, short words, one idea),
// plus a jargon list. Heuristic, not a certification.
const JARGON = [
  'leverage', 'synergy', 'utilize', 'functionality', 'implementation',
  'configuration', 'endpoint', 'payload', 'מינוף', 'סינרגיה', 'פונקציונליות',
  'אימפלמנטציה', 'קונפיגורציה',
];
export function plainLanguageCheck(text) {
  const sentences = String(text || '').split(/[.!?…\n]+/).map(s => s.trim()).filter(Boolean);
  const words = String(text || '').match(/[\p{L}]+/gu) || [];
  if (!sentences.length || !words.length) {
    return { ok: false, reason: 'empty text', sentences: 0, avgWordsPerSentence: 0, longSentences: [], jargon: [] };
  }
  const perSentence = sentences.map(s => (s.match(/[\p{L}]+/gu) || []).length);
  const longSentences = sentences.filter((s, i) => perSentence[i] > 15);
  const longWords = words.filter(w => w.length > 12);
  const jargon = JARGON.filter(j => String(text).toLowerCase().includes(j));
  const avg = perSentence.reduce((a, b) => a + b, 0) / perSentence.length;
  return {
    ok: avg <= 12 && !longSentences.length && longWords.length / words.length <= 0.1 && !jargon.length,
    sentences: sentences.length,
    avgWordsPerSentence: Math.round(avg * 100) / 100,
    longSentences,
    longWordRatio: Math.round((longWords.length / words.length) * 1000) / 1000,
    jargon,
    truthState: 'HEURISTIC_NOT_CERTIFICATION',
  };
}

// Warmth + truth: hard messages must carry both a supportive marker
// and an honest marker. Used by tests and the daily language slice.
const WARMTH = {
  he: ['אני כאן', 'אני איתך', 'אני שומרת עליך', 'שמחה', 'לא באשמתך'],
  en: ['I am here', 'I am with you', 'protecting you', 'glad', 'not your fault'],
};
const TRUTH = {
  he: ['האמת', 'עוד לא', 'אי אפשר', 'בלי אישור', 'לא אגיד'],
  en: ['truth', 'not yet', 'cannot', 'without your', 'will not say'],
};
export function warmthTruthCheck(text, lang) {
  const w = WARMTH[lang] || WARMTH.en;
  const t = TRUTH[lang] || TRUTH.en;
  const body = String(text || '');
  return {
    warmth: w.some(m => body.includes(m)),
    truth: t.some(m => body.toLowerCase().includes(m.toLowerCase())),
  };
}

// Translation always improving: honest completeness counting.
// full = languages with complete packs; fallback strings are counted,
// never hidden; a non-Hebrew user never silently gets Hebrew.
export function translationCompleteness({ fullLanguages = 25, registryLanguages = 7170, stringsPerLanguage = {}, fallbackStrings = {} } = {}) {
  const perLanguage = {};
  for (const [lang, total] of Object.entries(stringsPerLanguage)) {
    const fallback = fallbackStrings[lang] || 0;
    perLanguage[lang] = {
      total, fallback,
      translated: Math.max(0, total - fallback),
      percent: total ? Math.round(((total - fallback) / total) * 1000) / 10 : 0,
      silentHebrewFallback: false,
    };
  }
  return {
    fullLanguages,
    registryLanguages,
    fullPercent: Math.round((fullLanguages / registryLanguages) * 10000) / 100,
    perLanguage,
    nextSlice: 'daily generation candidate includes one language improvement slice: translate the most-used fallback strings, re-count, never claim complete',
  };
}
