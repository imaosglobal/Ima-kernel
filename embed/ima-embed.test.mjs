// Node tests for ima-embed.js pure logic — no network, no DOM.
// Run: node --test ima-embed.test.mjs   (or: node ima-embed.test.mjs)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const IMA = createRequire(import.meta.url)('./ima-embed.js');

test('config defaults: auto lang from navigator, auto theme, bottom-end', () => {
  const c = IMA.parseConfig({}, 'he-IL');
  assert.equal(c.lang, 'he'); assert.equal(c.dir, 'rtl');
  assert.equal(c.theme, 'auto'); assert.equal(c.position, 'bottom-end');
  assert.equal(c.apiBase, 'https://ima-915m.onrender.com');
  assert.equal(c.siteUrl, 'https://imaosglobal.github.io/Ima-kernel');
});

test('config parsing: explicit values win, invalid values fall back safely', () => {
  const c = IMA.parseConfig({ lang: 'ar_EG', theme: 'DARK', position: 'top-start', accent: '#112233' }, 'en');
  assert.deepEqual([c.lang, c.dir, c.theme, c.position, c.accent], ['ar', 'rtl', 'dark', 'top-start', '#112233']);
  const bad = IMA.parseConfig({ lang: '!!', theme: 'neon', position: 'middle', accent: 'red;}', apiBase: 'javascript:alert(1)', siteUrl: 'not a url' }, 'en-US');
  assert.deepEqual([bad.lang, bad.theme, bad.position, bad.accent], ['en', 'auto', 'bottom-end', '#7c3aed']);
  assert.equal(bad.apiBase, IMA.DEFAULT_API_BASE);
  assert.equal(bad.siteUrl, IMA.DEFAULT_SITE_URL.replace(/\/$/, ''));
});

test('locale/RTL: he/ar/fa/ur rtl, en/fr ltr, legacy iw -> he', () => {
  for (const l of ['he', 'ar', 'fa', 'ur', 'he-IL', 'ar-EG']) assert.equal(IMA.dirFor(l), 'rtl', l);
  for (const l of ['en', 'fr', 'ru', 'es']) assert.equal(IMA.dirFor(l), 'ltr', l);
  assert.equal(IMA.normalizeLang('iw-IL'), 'he');
  assert.equal(IMA.stringsFor('he').title, 'אמא');
  assert.equal(IMA.stringsFor('ar').send, 'إرسال');
  assert.equal(IMA.stringsFor('fr').send, 'Send'); // unknown UI lang -> English strings, chat still in fr
});

test('position: logical end/start flip with direction, physical stays', () => {
  assert.deepEqual(IMA.resolveCorner('bottom-end', 'ltr'), { vertical: 'bottom', horizontal: 'right' });
  assert.deepEqual(IMA.resolveCorner('bottom-end', 'rtl'), { vertical: 'bottom', horizontal: 'left' });
  assert.deepEqual(IMA.resolveCorner('bottom-start', 'rtl'), { vertical: 'bottom', horizontal: 'right' });
  assert.deepEqual(IMA.resolveCorner('top-left', 'rtl'), { vertical: 'top', horizontal: 'left' });
});

test('reply extraction matches /ima-api/chat shapes, rejects empty', () => {
  assert.equal(IMA.extractReply({ response: 'שלום' }), 'שלום');
  assert.equal(IMA.extractReply({ answer: { response: 'hi' } }), 'hi');
  assert.equal(IMA.extractReply({ response: '  ' }), null);
  assert.equal(IMA.extractReply(null), null);
  assert.equal(IMA.extractReply({ error: 'x' }), null);
});

test('fallback is honest + localized + links to IMA site, never a fake reply', () => {
  const he = IMA.buildFallback('he');
  assert.match(he.message, /לא הצלחתי להתחבר/);
  assert.equal(he.href, 'https://imaosglobal.github.io/Ima-kernel');
  assert.match(IMA.buildFallback('ar').message, /تعذّر/);
  assert.equal(IMA.buildFallback('en', 'javascript:x').href, he.href);
});

test('error classification: cors/network vs timeout vs auth vs http', () => {
  assert.equal(IMA.classifyError(new TypeError('Failed to fetch')), 'network-or-cors');
  assert.equal(IMA.classifyError({ name: 'AbortError' }), 'timeout');
  assert.equal(IMA.classifyError(null, 401), 'auth');
  assert.equal(IMA.classifyError(null, 503), 'http-503');
});
