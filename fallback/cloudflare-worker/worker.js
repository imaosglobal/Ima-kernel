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
//   GET  /health              -> { ok: true, service: 'ima-fallback' }
//   GET  /ima-api/session     -> { token } (opaque, not stored)
//   POST /ima-api/chat        -> { response } in her voice, honest limits
//   GET  /ima-api/auth/config -> Google sign-in config (public client id)
//   POST /ima-api/auth/google -> verify a Google ID token, return the user
//
// Google sign-in moved here 2026-12-30 (Ori approved): it was tied to the
// suspended Render service, so the button could never complete. The ID
// token is verified properly: RS256 signature against Google's published
// JWKS, issuer, audience, expiry, nonce and verified email. No secret is
// needed or stored: the returned session token is the short-lived Google
// credential itself, which this Worker can re-verify at any time; it
// expires with the credential (about an hour), never a forged session.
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

// Public OAuth client id — not a secret. It already ships in this repo
// (Main.js) and in every browser that renders the Google button.
export const GOOGLE_CLIENT_ID = '1093623573018-6s23clvor9u80r08135aelfatuib3a55.apps.googleusercontent.com';
const GOOGLE_JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
const GOOGLE_ISSUERS = new Set(['accounts.google.com', 'https://accounts.google.com']);
let jwksCache = { keys: null, expiresAt: 0 };

function b64urlToBytes(text) {
  const b64 = String(text).replace(/-/g, '+').replace(/_/g, '/');
  const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
  const raw = atob(padded);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

function b64urlToJson(text) {
  return JSON.parse(new TextDecoder().decode(b64urlToBytes(text)));
}

async function googleJwks(fetchImpl) {
  const now = Date.now();
  if (jwksCache.keys && jwksCache.expiresAt > now) return jwksCache.keys;
  const response = await fetchImpl(GOOGLE_JWKS_URL);
  if (!response.ok) throw new Error('google_keys_unavailable');
  const data = await response.json();
  const maxAge = /max-age=(\d+)/.exec(response.headers.get('Cache-Control') || '');
  const ttlMs = Math.min(Math.max((maxAge ? Number(maxAge[1]) : 3600) * 1000, 60000), 86400000);
  jwksCache = { keys: Array.isArray(data.keys) ? data.keys : [], expiresAt: now + ttlMs };
  return jwksCache.keys;
}

// Verify a Google ID token. Returns { ok:true, claims } or
// { ok:false, error } — never throws for a bad token, so a bogus
// credential is a clean 401, not a 500. Options exist for tests:
// { clientId, nonce, nowSeconds, jwks, fetchImpl }.
export async function verifyGoogleIdToken(credential, options = {}) {
  const clientId = options.clientId || GOOGLE_CLIENT_ID;
  const now = options.nowSeconds || Math.floor(Date.now() / 1000);
  const parts = String(credential || '').split('.');
  if (parts.length !== 3) return { ok: false, error: 'malformed_credential' };
  let header; let claims;
  try { header = b64urlToJson(parts[0]); claims = b64urlToJson(parts[1]); }
  catch { return { ok: false, error: 'malformed_credential' }; }
  if (header.alg !== 'RS256' || !header.kid) return { ok: false, error: 'unsupported_credential' };
  let keys;
  try { keys = options.jwks || await googleJwks(options.fetchImpl || fetch); }
  catch { return { ok: false, error: 'google_keys_unavailable' }; }
  const jwk = keys.find((k) => k.kid === header.kid && k.kty === 'RSA');
  if (!jwk) return { ok: false, error: 'unknown_signing_key' };
  let verified = false;
  try {
    const key = await crypto.subtle.importKey(
      'jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true },
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    verified = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5', key,
      b64urlToBytes(parts[2]),
      new TextEncoder().encode(parts[0] + '.' + parts[1]));
  } catch { verified = false; }
  if (!verified) return { ok: false, error: 'bad_signature' };
  if (!GOOGLE_ISSUERS.has(claims.iss)) return { ok: false, error: 'bad_issuer' };
  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!audiences.includes(clientId)) return { ok: false, error: 'bad_audience' };
  if (!Number.isFinite(claims.exp) || claims.exp <= now) return { ok: false, error: 'expired' };
  if (Number.isFinite(claims.iat) && claims.iat > now + 300) return { ok: false, error: 'not_yet_valid' };
  if (options.nonce && claims.nonce !== options.nonce) return { ok: false, error: 'bad_nonce' };
  if (!claims.sub) return { ok: false, error: 'missing_subject' };
  if (claims.email && claims.email_verified !== true && claims.email_verified !== 'true') {
    return { ok: false, error: 'email_not_verified' };
  }
  return { ok: true, claims };
}

async function googleAuth(request, origin) {
  if (origin && !ALLOWED_ORIGINS.has(origin)) return json({ error: 'origin_not_allowed' }, 403, origin);
  const raw = await request.text();
  if (raw.length > 16384) return json({ error: 'too_large' }, 413, origin);
  let body = {};
  try { body = JSON.parse(raw || '{}'); } catch { return json({ error: 'bad_json' }, 400, origin); }
  const credential = String(body.credential || '').trim();
  if (!credential) return json({ error: 'missing_credential' }, 400, origin);
  const result = await verifyGoogleIdToken(credential, { nonce: String(body.nonce || '') });
  if (!result.ok) {
    const status = result.error === 'google_keys_unavailable' ? 502 : 401;
    return json({ error: 'Google credential could not be verified', reason: result.error }, status, origin);
  }
  const claims = result.claims;
  const now = Math.floor(Date.now() / 1000);
  return json({
    // The session token is the verified, short-lived Google credential
    // itself: no secret exists to leak, and it dies when Google's token
    // expires. The site keeps the user profile for the editor gate.
    token: credential,
    scope: 'google-user',
    expires_in: Math.max(0, claims.exp - now),
    user: {
      id: 'google:' + claims.sub,
      name: claims.name || null,
      email: claims.email || null,
      picture: claims.picture || null,
      email_verified: claims.email_verified === true || claims.email_verified === 'true',
    },
  }, 200, origin);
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
    if (url.pathname === '/ima-api/auth/config' && request.method === 'GET') {
      return json({ google: { enabled: true, client_id: GOOGLE_CLIENT_ID }, memory: 'consent-based' }, 200, origin);
    }
    if (url.pathname === '/ima-api/auth/google' && request.method === 'POST') {
      return googleAuth(request, origin);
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
