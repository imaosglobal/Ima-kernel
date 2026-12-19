#!/usr/bin/env node
// Localization tests: translation completeness, device-language detection,
// currency resolution/formatting. Run: npm run test:localization
import assert from 'node:assert/strict';
import {
  LOCALES, MESSAGES, detectLocale, formatPrice, fxIsFresh,
  resolveCurrency, roundForCurrency, translate,
} from '../src/localization.js';

const REQUIRED = ['he','en','ar','es','fr','de','pt','it','ru','zh','ja','ko','hi','nl','pl','uk','tr','fa','ur','bn','ta','th','vi','id','sw'];
assert.equal(LOCALES.length, 25, 'IMA is global: 25 UI languages');
for (const code of REQUIRED) assert.ok(MESSAGES[code], `missing locale pack ${code}`);

// Completeness: every pack has exactly the English key set, non-empty.
const enKeys = Object.keys(MESSAGES.en).sort();
for (const { code } of LOCALES) {
  assert.deepEqual(Object.keys(MESSAGES[code]).sort(), enKeys, `${code} key set differs from en`);
  for (const [key, value] of Object.entries(MESSAGES[code])) {
    assert.ok(typeof value === 'string' && value.trim().length > 0, `${code}.${key} empty`);
  }
  assert.ok(MESSAGES[code].priceNote.includes('{date}'), `${code}.priceNote missing {date}`);
}
// No English leaks for core tab labels in Hebrew/Arabic/Russian.
assert.equal(translate('he', 'tabStore'), 'חנות');
assert.equal(translate('he', 'tabCommunity'), 'קהילה');
assert.notEqual(translate('ar', 'tabStore'), MESSAGES.en.tabStore);
assert.notEqual(translate('ru', 'tabStore'), MESSAGES.en.tabStore);

// Detection precedence: query > stored > profile > device order > en.
assert.equal(detectLocale({ search: '?lang=ar', stored: 'he', languages: ['ru-RU'] }).language, 'ar');
assert.equal(detectLocale({ stored: 'fr', languages: ['he-IL'] }).language, 'fr');
assert.equal(detectLocale({ profileLanguage: 'es', languages: ['he-IL'] }).language, 'es');
assert.equal(detectLocale({ languages: ['fr-FR', 'he-IL'] }).language, 'fr');
assert.equal(detectLocale({ languages: ['he-IL', 'en-US'] }).language, 'he');
assert.equal(detectLocale({ languages: ['iw-IL'] }).language, 'he');
assert.equal(detectLocale({ languages: ['xx-XX'] }).language, 'en');
assert.equal(detectLocale({ languages: ['fa-IR'] }).language, 'fa');
assert.equal(detectLocale({ languages: ['ur-PK'] }).language, 'ur');
assert.equal(detectLocale({ languages: ['bn-BD'] }).language, 'bn');
assert.equal(detectLocale({ languages: ['sw-KE'] }).language, 'sw');
assert.equal(detectLocale({ languages: ['uk-UA'] }).language, 'uk');
assert.equal(LOCALES.find(l => l.code === 'fa').dir, 'rtl');
assert.equal(LOCALES.find(l => l.code === 'ur').dir, 'rtl');
assert.equal(LOCALES.find(l => l.code === 'th').dir, 'ltr');
assert.equal(detectLocale({ stored: 'auto', languages: ['de-DE'] }).language, 'de');
assert.equal(detectLocale({ stored: 'ar', languages: ['he-IL'] }).explicit, true);
assert.equal(detectLocale({ languages: ['he-IL'] }).explicit, false);

// Currency resolution.
assert.equal(resolveCurrency({ language: 'he', languages: ['he-IL'] }), 'ILS');
assert.equal(resolveCurrency({ language: 'he', languages: ['he'] }), 'ILS');
assert.equal(resolveCurrency({ language: 'he', languages: ['en-US'] }), 'ILS');
assert.equal(resolveCurrency({ language: 'en', languages: ['en-US'] }), 'USD');
assert.equal(resolveCurrency({ language: 'en', languages: ['en-GB'] }), 'GBP');
assert.equal(resolveCurrency({ language: 'en', languages: ['en'], timeZone: 'Asia/Jerusalem' }), 'ILS');
assert.equal(resolveCurrency({ language: 'ar', languages: ['ar'] }), 'USD'); // ambiguous bare
assert.equal(resolveCurrency({ language: 'ar', languages: ['ar-EG'] }), 'EGP');
assert.equal(resolveCurrency({ language: 'ar', languages: ['ar-AE'] }), 'AED');
assert.equal(resolveCurrency({ language: 'ar', languages: ['ar-IL'] }), 'ILS');
assert.equal(resolveCurrency({ language: 'de', languages: ['de-DE'] }), 'EUR');
assert.equal(resolveCurrency({ language: 'pt', languages: ['pt-PT'] }), 'EUR');
assert.equal(resolveCurrency({ language: 'pt', languages: ['pt-BR'] }), 'BRL');
assert.equal(resolveCurrency({ language: 'zh', languages: ['zh-CN'] }), 'CNY');
assert.equal(resolveCurrency({ language: 'hi', languages: ['hi-IN'] }), 'INR');
assert.equal(resolveCurrency({ language: 'ru', languages: ['ru-RU'] }), 'RUB');
assert.equal(resolveCurrency({ language: 'nl', languages: ['nl-NL'] }), 'EUR');
assert.equal(resolveCurrency({ language: 'pl', languages: ['pl-PL'] }), 'PLN');
assert.equal(resolveCurrency({ language: 'tr', languages: ['tr-TR'] }), 'TRY');
assert.equal(resolveCurrency({ language: 'ta', languages: ['ta-IN'] }), 'INR');
assert.equal(resolveCurrency({ override: 'EUR', language: 'he', languages: ['he-IL'] }), 'EUR');
assert.equal(resolveCurrency({ language: 'zh', languages: ['zh-TW'] }), 'CNY'); // unknown region -> dominant

// Rounding tiers.
assert.equal(roundForCurrency(94.19, 'ILS'), 94);
assert.equal(roundForCurrency(26.141, 'EUR'), 26.14);
assert.equal(roundForCurrency(1516.4, 'EGP'), 1520);
assert.equal(roundForCurrency(37649, 'KRW'), 37600);

// Formatting: he-IL shows ₪ with USD base; en-US $; de-DE €; ar-EG EGP.
const fresh = new Date('2026-12-18T12:00:00Z');
assert.ok(fxIsFresh(fresh));
const ils = formatPrice(28, { language: 'he', locale: 'he-IL', currency: 'ILS', now: fresh });
assert.ok(ils.converted && ils.text.includes('₪') && ils.text.includes('94') && ils.text.includes('$28'), ils.text);
const usd = formatPrice(28, { language: 'en', locale: 'en-US', currency: 'USD', now: fresh });
assert.ok(!usd.converted && usd.text.includes('$28'), usd.text);
const eur = formatPrice(28, { language: 'de', locale: 'de-DE', currency: 'EUR', now: fresh });
assert.ok(eur.converted && eur.text.includes('€'), eur.text);
const egp = formatPrice(28, { language: 'ar', locale: 'ar-EG', currency: 'EGP', now: fresh });
assert.ok(egp.converted && egp.text.includes('$28'), egp.text);
// Stale FX table drops converted display rather than showing a stale estimate.
const stale = formatPrice(28, { language: 'he', locale: 'he-IL', currency: 'ILS', now: new Date('2027-02-01T00:00:00Z') });
assert.ok(!stale.converted && stale.text.includes('$28'), stale.text);

console.log(JSON.stringify({
  check: 'ima-localization-tests', locales: LOCALES.map(l => l.code),
  keys_per_locale: enKeys.length, ils_example: ils.text, eur_example: eur.text, ok: true,
}, null, 2));
