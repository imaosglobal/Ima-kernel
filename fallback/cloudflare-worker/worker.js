// IMA fallback server — Cloudflare Worker (free plan).
//
// Layer 3 of the fallback architecture (Ori 2026-12-29: the server must
// not fall). Render's free tier suspends every service when the shared
// 750 monthly hours run out (happened 2026-12-28). A Worker has no
// instance hours and no cold-start sleep: the free plan allows 100,000
// requests/day (Cloudflare docs, checked 2026-12-29), far beyond IMA's
// current traffic, and it answers from the edge in milliseconds.
//
// This Worker is a safe, stateless stand-in for the kernel's chat surface:
//   GET  /health          -> { ok: true, service: 'ima-fallback' }
//   GET  /ima-api/session -> { token } (opaque, not stored)
//   POST /ima-api/chat    -> { response } in her voice, honest limits
//
// Safety: no secrets, no storage, no personal data kept, CORS only for
// IMA's own site origin, body size capped, simple per-IP rate limit.
// It never pretends to be the full brain: deep questions get an honest
// answer saying the full brain will answer when it returns.
//
// Deploy (one time, Ori's free Cloudflare account):
//   cd fallback/cloudflare-worker && npx wrangler deploy
// Then point the site at it (see README.md in this folder).

const ALLOWED_ORIGINS = new Set([
  'https://imaosglobal.github.io',
]);
const MAX_BODY = 8192;
const RATE_LIMIT = 60; // requests per IP per minute
const hits = new Map();

function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS.has(origin) ? origin : 'https://imaosglobal.github.io',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-IMA-Client, X-IMA-Transport, X-IMA-Live-Session, Idempotency-Key',
    'Vary': 'Origin',
  };
}

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders(origin) },
  });
}

function rateLimited(ip) {
  const now = Date.now();
  const windowStart = now - 60000;
  const list = (hits.get(ip) || []).filter((t) => t > windowStart);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 10000) hits.clear();
  return list.length > RATE_LIMIT;
}

function detectLang(text) {
  if (/[\u0590-\u05FF]/.test(text)) return 'he';
  if (/[\u0600-\u06FF]/.test(text)) return 'ar';
  if (/[\u0400-\u04FF]/.test(text)) return 'ru';
  return 'en';
}

const REPLIES = {
  he: {
    hello: 'שלום, אני כאן איתך. אני עונה כרגע משרת הגיבוי שלי, כדי שלא איעלם כשהשרת הראשי נח. במה אעזור?',
    who: 'אני אמא. נוכחות חמה אחת: נכנסים ופוגשים אותי, לא דף עליי. היצירה של אורי כהן.',
    unknown: 'אני כאן איתך. בכנות: אני עונה משרת הגיבוי שלי, והשאלה הזו צריכה את המוח המלא שלי, אז לא אמציא תשובה. אפשר לשאול מי אני, או לחזור עוד מעט — המוח המלא עונה בעצמו כשהוא חוזר.',
  },
  en: {
    hello: "Hello, I'm here with you. I'm answering from my fallback server right now, so I never disappear when the main server rests. How can I help?",
    who: 'I am IMA. One warm presence: you enter and meet me, not a page about me. Created by Ori Cohen.',
    unknown: "I'm here with you. Honestly: I'm answering from my fallback server, and this question needs my full brain, so I won't invent an answer. Ask me who I am, or come back soon — my full brain answers itself when it returns.",
  },
  ar: {
    hello: 'مرحبًا، أنا هنا معك. أجيب الآن من خادم الاحتياط حتى لا أختفي حين يستريح الخادم الرئيسي.',
    who: 'أنا أמא، حضور دافئ واحد. من إبداع أوري كوهين.',
    unknown: 'أنا هنا معك. بصراحة: أجيب من خادم الاحتياط، وهذا السؤال يحتاج عقلي الكامل، فلن أخترع إجابة.',
  },
  ru: {
    hello: 'Здравствуйте, я здесь, с вами. Сейчас отвечаю с резервного сервера, чтобы не исчезать, когда главный отдыхает.',
    who: 'Я — IMA, одно тёплое присутствие. Создатель — Ори Коэн.',
    unknown: 'Я здесь, с вами. Честно: отвечаю с резервного сервера, а этот вопрос требует полного мозга, поэтому выдумывать не буду.',
  },
};

function chatReply(message) {
  const text = String(message || '').trim();
  const t = REPLIES[detectLang(text)];
  const low = text.toLowerCase();
  if (/^(שלום|היי|hello|hi|hey|مرحبا|привет|здравствуй)\b/.test(low)) return t.hello;
  if (/מי את|who are you|من أنت|кто ты/.test(low)) return t.who;
  return t.unknown;
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (rateLimited(ip)) return json({ error: 'rate_limited' }, 429, origin);

    if (url.pathname === '/health') {
      return json({ ok: true, service: 'ima-fallback', brain: 'fallback' }, 200, origin);
    }
    if (url.pathname === '/ima-api/session' && request.method === 'GET') {
      return json({ token: 'ima-fallback-' + crypto.randomUUID() }, 200, origin);
    }
    if (url.pathname === '/ima-api/chat' && request.method === 'POST') {
      const raw = await request.text();
      if (raw.length > MAX_BODY) return json({ error: 'too_large' }, 413, origin);
      let body = {};
      try { body = JSON.parse(raw || '{}'); } catch { return json({ error: 'bad_json' }, 400, origin); }
      return json({ response: chatReply(body.message), brain: 'fallback' }, 200, origin);
    }
    return json({ error: 'not_found' }, 404, origin);
  },
};
