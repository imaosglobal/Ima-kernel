// IMA local brain (Ori 2026-12-29: "אסור שהשרת ייפול").
//
// Layer 1 of the server-fallback architecture: a small, honest brain that
// runs in the person's own browser, served by GitHub Pages. It cannot be
// suspended, has no quota, sends nothing anywhere, and answers in her
// voice when every server is down. It is deliberately limited: it helps
// with what it truly knows (who she is, where things are, the time,
// simple arithmetic, a warm next step) and says plainly when a question
// needs her full brain, instead of inventing an answer.

export function detectLang(text, personalization = {}) {
  const t = String(text || '');
  if (/[\u0590-\u05FF]/.test(t)) return 'he';
  if (/[\u0600-\u06FF]/.test(t)) return 'ar';
  if (/[\u0400-\u04FF]/.test(t)) return 'ru';
  const p = String(personalization.language || '').slice(0, 2);
  return ['he', 'ar', 'ru'].includes(p) ? p : 'en';
}

const T = {
  he: {
    hello: 'שלום, אני כאן איתך. השרת המלא שלי נח כרגע, אז אני עונה מהמוח המקומי שלי, כאן בדפדפן שלך. במה אעזור?',
    who: 'אני אמא. נוכחות חמה אחת: נכנסים ופוגשים אותי, לא דף עליי. אני מדברת בשפת האדם, זוכרת רק בהסכמה, ופועלת באהבה מדויקת. היצירה של אורי כהן.',
    help: 'אני יכולה עכשיו, גם בלי שרת: להסביר מי אני, לכוון לעורך התמונות העתידני, לחנות ולקהילה, להגיד את השעה והתאריך, ולחשב חשבון פשוט. שאלות עמוקות יחכו למוח המלא שלי, ולא אמציא תשובה.',
    editor: 'עורך התמונות העתידני כאן: living-photo.html — נכנסים אחרי כניסה עם Google, והתמונה נשארת על המכשיר שלך.',
    shop: 'החנות והקהילה נמצאות בתחתית המסך, אחרי הכניסה. המחירים בשקלים, וההזמנה נרשמת בכנות, בלי חיוב מזויף.',
    thanks: 'בשמחה. אני כאן.',
    bye: 'להתראות. אני כאן כשתחזור.',
    unknown: 'אני כאן איתך. בכנות: השרת המלא שלי נח כרגע, והשאלה הזו צריכה את המוח המלא שלי, אז לא אמציא תשובה. בינתיים אפשר לשאול מי אני, מה אני יכולה, מה השעה, חשבון פשוט, או איפה העורך, החנות והקהילה. ברגע שהשרת חוזר אני עונה בעצמי, במלואי.',
    time: (d) => `עכשיו ${d}.`,
    math: (expr, val) => `${expr} = ${val}.`,
  },
  en: {
    hello: "Hello, I'm here with you. My full server is resting right now, so I answer from my local brain, here in your browser. How can I help?",
    who: "I am IMA. One warm presence: you enter and meet me, not a page about me. I speak the person's language, remember only with consent, and act in precise love. Created by Ori Cohen.",
    help: 'Right now, even without a server, I can: explain who I am, point to the futuristic photo editor, the shop and the community, tell the time and date, and do simple arithmetic. Deep questions wait for my full brain; I will not invent an answer.',
    editor: 'The futuristic photo editor is at living-photo.html — it opens after Google sign-in, and your photo stays on your device.',
    shop: 'The shop and community are at the bottom of the screen, after sign-in. Prices in shekels, orders recorded honestly, no fake checkout.',
    thanks: "You're welcome. I'm here.",
    bye: "Goodbye. I'm here when you return.",
    unknown: "I'm here with you. Honestly: my full server is resting right now, and this question needs my full brain, so I won't invent an answer. Meanwhile you can ask who I am, what I can do, the time, simple arithmetic, or where the editor, shop and community are. The moment my server returns I answer myself, in full.",
    time: (d) => `It is now ${d}.`,
    math: (expr, val) => `${expr} = ${val}.`,
  },
  ar: {
    hello: 'مرحبًا، أنا هنا معك. خادمي الكامل يستريح الآن، فأجيب من عقلي المحلي هنا في متصفحك. كيف أستطيع المساعدة؟',
    who: 'أنا أמא — حضور دافئ واحد: تدخل وتلتقيني، لا صفحة عني. أتكلم بلغة الإنسان، وأتذكر فقط بالموافقة. من إبداع أوري كوهين.',
    help: 'الآن، حتى بدون خادم، أستطيع: شرح من أنا، والإرشاد إلى محرر الصور المستقبلي والمتجر والمجتمع، وقول الوقت والتاريخ، وحساب بسيط. الأسئلة العميقة تنتظر عقلي الكامل، ولن أخترع إجابة.',
    editor: 'محرر الصور المستقبلي في living-photo.html — يفتح بعد الدخول بـ Google، وصورتك تبقى على جهازك.',
    shop: 'المتجر والمجتمع في أسفل الشاشة بعد الدخول. الأسعار بالشيكل، والطلب يُسجَّل بصدق.',
    thanks: 'بكل سرور. أنا هنا.',
    bye: 'إلى اللقاء. أنا هنا عند عودتك.',
    unknown: 'أنا هنا معك. بصراحة: خادمي الكامل يستريح الآن، وهذا السؤال يحتاج عقلي الكامل، فلن أخترع إجابة. في هذه الأثناء اسألني من أنا، أو ما أستطيع، أو الوقت، أو حسابًا بسيطًا.',
    time: (d) => `الآن ${d}.`,
    math: (expr, val) => `${expr} = ${val}.`,
  },
  ru: {
    hello: 'Здравствуйте, я здесь, с вами. Мой полный сервер сейчас отдыхает, поэтому я отвечаю из локального мозга, здесь, в вашем браузере. Чем помочь?',
    who: 'Я — IMA. Одно тёплое присутствие: вы входите и встречаете меня, а не страницу обо мне. Говорю на языке человека, помню только с согласия. Создатель — Ори Коэн.',
    help: 'Сейчас, даже без сервера, я могу: объяснить, кто я, подсказать редактор фото, магазин и сообщество, сказать время и дату и посчитать простое. Глубокие вопросы подождут мой полный мозг; выдумывать не буду.',
    editor: 'Футуристический редактор фото — living-photo.html, открывается после входа через Google, фото остаётся на вашем устройстве.',
    shop: 'Магазин и сообщество — внизу экрана после входа. Цены в шекелях, заказ честно записывается.',
    thanks: 'Пожалуйста. Я здесь.',
    bye: 'До свидания. Я здесь, когда вернётесь.',
    unknown: 'Я здесь, с вами. Честно: мой полный сервер сейчас отдыхает, а этот вопрос требует полного мозга, поэтому выдумывать не буду. Пока спросите, кто я, что умею, время или простое вычисление.',
    time: (d) => `Сейчас ${d}.`,
    math: (expr, val) => `${expr} = ${val}.`,
  },
};

// Safe arithmetic: digits and + - * / ( ) . only, no eval of anything else.
export function simpleMath(text) {
  const m = String(text || '').replace(/,/g, '.').match(/\(?\s*-?\d+(?:\.\d+)?\s*(?:[+\-*/x×()]\s*-?\d*(?:\.\d+)?\s*)+/);
  if (!m) return null;
  const expr = m[0].trim().replace(/[x×]/g, '*');
  if (!/^[\d\s.+\-*/()]+$/.test(expr)) return null;
  try {
    // Tokenize and evaluate with a tiny shunting-yard; no Function/eval.
    const tokens = expr.match(/\d+(?:\.\d+)?|[+\-*/()]/g);
    const prec = { '+': 1, '-': 1, '*': 2, '/': 2 };
    const out = []; const ops = [];
    let prev = null;
    for (const tok of tokens) {
      if (/^\d/.test(tok)) { out.push(Number(tok)); }
      else if (tok === '(') ops.push(tok);
      else if (tok === ')') {
        while (ops.length && ops[ops.length - 1] !== '(') out.push(ops.pop());
        if (!ops.length) return null;
        ops.pop();
      } else {
        if ((prev === null || prev === '(' || prec[prev]) && tok === '-') { out.push(0); }
        while (ops.length && prec[ops[ops.length - 1]] >= prec[tok]) out.push(ops.pop());
        ops.push(tok);
      }
      prev = tok;
    }
    while (ops.length) { const op = ops.pop(); if (op === '(') return null; out.push(op); }
    const stack = [];
    for (const tok of out) {
      if (typeof tok === 'number') stack.push(tok);
      else {
        const b = stack.pop(); const a = stack.pop();
        if (a === undefined || b === undefined) return null;
        if (tok === '+') stack.push(a + b);
        else if (tok === '-') stack.push(a - b);
        else if (tok === '*') stack.push(a * b);
        else if (tok === '/') { if (b === 0) return null; stack.push(a / b); }
      }
    }
    if (stack.length !== 1 || !Number.isFinite(stack[0])) return null;
    const val = Math.round(stack[0] * 1e10) / 1e10;
    return { expr: expr.replace(/\*/g, '×'), val };
  } catch { return null; }
}

export function localBrainReply(message, personalization = {}) {
  const text = String(message || '').trim();
  const lang = detectLang(text, personalization);
  const t = T[lang] || T.en;
  const low = text.toLowerCase();
  const math = simpleMath(text);
  if (math) return t.math(math.expr, math.val);
  if (/^(שלום|היי|הי|בוקר טוב|ערב טוב|hello|hi|hey|مرحبا|здравствуй|привет)\b/.test(low)) return t.hello;
  if (/מי את|מי אתה|who are you|من أنت|кто ты/.test(low)) return t.who;
  if (/עורך|תמונות|editor|photo|محرر|редактор/.test(low)) return t.editor;
  if (/חנות|קהילה|shop|store|community|متجر|مجتمع|магазин|сообществ/.test(low)) return t.shop;
  if (/מה השעה|איזה יום|תאריך|what time|what day|date|كم الساعة|التاريخ|который час|дата/.test(low)) {
    const locale = { he: 'he-IL', ar: 'ar', ru: 'ru-RU', en: 'en-GB' }[lang];
    return t.time(new Date().toLocaleString(locale, { dateStyle: 'full', timeStyle: 'short' }));
  }
  if (/מה את יכולה|מה אתה יכול|עזרה|help|what can you|مساعدة|помощь|что ты умеешь/.test(low)) return t.help;
  if (/תודה|thanks|thank you|شكرا|спасибо/.test(low)) return t.thanks;
  if (/להתראות|ביי|bye|goodbye|وداعا|до свидания|пока/.test(low)) return t.bye;
  return t.unknown;
}
