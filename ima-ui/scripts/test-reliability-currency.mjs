#!/usr/bin/env node
// Reliability + currency + embed-language tests (2026-12-22 slice).
// Offline: fetch/sleep/random injected; embed loaded as CommonJS;
// locale packs read for drift against embed's reused keys.
// Run: node scripts/test-reliability-currency.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import {
  reliableFetch, warmUp, backoffDelay, isRetryableStatus, isRetryableError, retryAfterMs,
} from '../src/services/reliableFetch.js';
import {
  formatPrice, resolveCurrency, fxIsFresh, FX_AS_OF, CURRENCY_GLYPHS, MESSAGES, LOCALES,
} from '../src/localization.js';

const require = createRequire(import.meta.url);
const embed = require('../public/embed/ima-embed.js');
let passed = 0;
const ok = (name, fn) => Promise.resolve().then(fn).then(() => { passed += 1; console.log('ok -', name); });
const resp = (status, headers = {}) => ({
  status, ok: status >= 200 && status < 300,
  headers: { get: (k) => headers[k.toLowerCase()] ?? null },
});
const noSleep = async () => {};

// --- reliableFetch ---
await ok('retryable status set', () => {
  for (const s of [408, 425, 429, 500, 502, 503, 504]) assert.equal(isRetryableStatus(s), true, s);
  for (const s of [200, 400, 401, 403, 404]) assert.equal(isRetryableStatus(s), false, s);
});
await ok('network drop then success (2026-12-22 disconnect shape)', async () => {
  let calls = 0;
  const r = await reliableFetch('https://x/session', {
    sleep: noSleep, random: () => 0,
    fetchImpl: async () => { calls += 1; if (calls < 3) throw new TypeError('fetch failed'); return resp(200); },
  });
  assert.equal(r.status, 200); assert.equal(calls, 3);
});
await ok('503 then success; 400 not retried', async () => {
  let calls = 0;
  const r = await reliableFetch('https://x', { sleep: noSleep, fetchImpl: async () => resp(++calls === 1 ? 503 : 200) });
  assert.equal(r.status, 200); assert.equal(calls, 2);
  calls = 0;
  const r2 = await reliableFetch('https://x', { sleep: noSleep, fetchImpl: async () => { calls += 1; return resp(400); } });
  assert.equal(r2.status, 400); assert.equal(calls, 1);
});
await ok('429 honours Retry-After (capped wait passed to sleep)', async () => {
  const waits = []; let calls = 0;
  await reliableFetch('https://x', {
    sleep: async (ms) => waits.push(ms),
    fetchImpl: async () => (++calls === 1 ? resp(429, { 'retry-after': '2' }) : resp(200)),
  });
  assert.deepEqual(waits, [2000]);
  assert.equal(retryAfterMs(resp(429, { 'retry-after': '3' })), 3000);
});
await ok('POST without idempotency key is not retried; with key it is, same key', async () => {
  let calls = 0;
  await assert.rejects(reliableFetch('https://x/chat', {
    method: 'POST', sleep: noSleep,
    fetchImpl: async () => { calls += 1; throw new TypeError('drop'); },
  }));
  assert.equal(calls, 1);
  const keys = []; calls = 0;
  const r = await reliableFetch('https://x/chat', {
    method: 'POST', idempotencyKey: 'k-1', sleep: noSleep,
    fetchImpl: async (url, opts) => { keys.push(opts.headers['Idempotency-Key']); return ++calls === 1 ? resp(502) : resp(200); },
  });
  assert.equal(r.status, 200); assert.deepEqual(keys, ['k-1', 'k-1']);
});
await ok('retrySafe:false never retries (Google credential exchange)', async () => {
  let calls = 0;
  await assert.rejects(reliableFetch('https://x/auth', {
    method: 'POST', retrySafe: false, sleep: noSleep,
    fetchImpl: async () => { calls += 1; throw new TypeError('drop'); },
  }));
  assert.equal(calls, 1);
});
await ok('attempts exhausted throws last network error', async () => {
  let calls = 0;
  await assert.rejects(reliableFetch('https://x', {
    attempts: 3, sleep: noSleep,
    fetchImpl: async () => { calls += 1; throw new TypeError('drop'); },
  }), /drop/);
  assert.equal(calls, 3);
});
await ok('backoff grows and is capped; caller abort not retryable', () => {
  assert.ok(backoffDelay(3, { random: () => 1 }) > backoffDelay(0, { random: () => 1 }));
  assert.ok(backoffDelay(20, { random: () => 1 }) <= 8000);
  assert.equal(isRetryableError(Object.assign(new Error('a'), { name: 'AbortError' })), false);
  assert.equal(isRetryableError(Object.assign(new Error('t'), { name: 'ImaTimeoutError' })), true);
});
await ok('warmUp dedupes concurrent calls, hits /health once', async () => {
  let calls = 0;
  const fetchImpl = async (url) => { calls += 1; assert.ok(url.endsWith('/health')); return resp(200); };
  const [a, b] = await Promise.all([warmUp('https://x/', { fetchImpl }), warmUp('https://x/', { fetchImpl })]);
  assert.equal(a, true); assert.equal(b, true); assert.equal(calls, 1);
});

// --- currency / ILS ---
const NOW = new Date('2026-12-22T13:00:00Z');
await ok('he-IL resolves ILS and price shows ₪ with USD base', () => {
  assert.equal(resolveCurrency({ language: 'he', languages: ['he-IL'] }), 'ILS');
  const p = formatPrice(28, { language: 'he', locale: 'he-IL', currency: 'ILS', now: NOW });
  assert.equal(p.converted, true); assert.equal(p.currency, 'ILS');
  assert.ok(p.text.includes('₪'), p.text); assert.ok(p.text.includes('$28'), p.text);
  assert.equal(p.fxAsOf, FX_AS_OF); assert.equal(p.checkoutCurrency, 'USD'); assert.equal(p.fxStale, false);
});
await ok('₪ glyph is a literal in the module (bundle-visible)', () => {
  assert.equal(CURRENCY_GLYPHS.ILS, '₪');
});
await ok('stale FX (>14d) still shows ₪ estimate, flagged — no silent USD drop', () => {
  const stale = new Date('2027-01-20T00:00:00Z');
  assert.equal(fxIsFresh(stale), false);
  const p = formatPrice(28, { language: 'he', locale: 'he-IL', currency: 'ILS', now: stale });
  assert.equal(p.converted, true); assert.ok(p.text.includes('₪')); assert.equal(p.fxStale, true);
});
await ok('ancient FX (>180d) refuses conversion, flagged, USD truth', () => {
  const p = formatPrice(28, { language: 'he', locale: 'he-IL', currency: 'ILS', now: new Date('2027-09-01T00:00:00Z') });
  assert.equal(p.converted, false); assert.equal(p.currency, 'USD'); assert.equal(p.fxStale, true);
});
await ok('every locale priceNote carries the rate date (FX honesty)', () => {
  for (const { code } of LOCALES) assert.ok(MESSAGES[code].priceNote.includes('{date}'), code);
});

// --- embed languages ---
await ok('embed speaks the same 25 languages as the site', () => {
  assert.deepEqual([...embed.supportedLanguages()].sort(), LOCALES.map((l) => l.code).sort());
});
await ok('embed strings complete in all 25, no English leak for send', () => {
  const keys = Object.keys(embed.stringsFor('en')).sort();
  for (const code of embed.supportedLanguages()) {
    const s = embed.stringsFor(code);
    assert.deepEqual(Object.keys(s).sort(), keys, code);
    for (const [k, v] of Object.entries(s)) assert.ok(typeof v === 'string' && v.trim(), `${code}.${k}`);
    if (code !== 'en') assert.notEqual(s.send, embed.stringsFor('en').send, `${code}.send leaked English`);
  }
});
await ok('embed reuses site locale keys (drift guard, new 22)', () => {
  for (const code of embed.supportedLanguages()) {
    if (['he', 'en', 'ar'].includes(code)) continue; // original embed wording kept
    const s = embed.stringsFor(code); const m = MESSAGES[code];
    assert.equal(s.open, m.chatTitle, code); assert.equal(s.close, m.close, code);
    assert.equal(s.title, m.name, code); assert.equal(s.placeholder, m.placeholder, code);
    assert.equal(s.send, m.send, code); assert.equal(s.thinking, m.thinking, code);
  }
});
await ok('unsupported language falls back explicitly, never silently', () => {
  const r = embed.resolveLanguage('xx-YY');
  assert.equal(r.fallback, true); assert.equal(r.used, 'en');
  assert.ok(r.notice.includes('xx'), r.notice);
  assert.equal(embed.resolveLanguage('es-MX').fallback, false);
  assert.equal(embed.resolveLanguage('iw-IL').used, 'he');
  const cfg = embed.parseConfig({ lang: 'xx' }, 'en');
  assert.equal(cfg.languageFallback, true); assert.equal(cfg.requestedLang, 'xx');
});
await ok('embed RTL for he/ar/fa/ur, LTR elsewhere in the 25', () => {
  for (const c of ['he', 'ar', 'fa', 'ur']) assert.equal(embed.dirFor(c), 'rtl', c);
  for (const c of ['es', 'ru', 'hi', 'sw', 'th']) assert.equal(embed.dirFor(c), 'ltr', c);
});

console.log(`\n${passed} passed`);
