// IMA localization layer — one source of truth for language, direction
// and display currency across every surface (entry, tabs, store,
// community, campaign links, accessibility labels).
//
// Mandate (Ori, 2026-12-18; global correction 2026-12-19): IMA is
// global, not Hebrew-first. Hebrew is her origin, not her limit.
// 25 UI languages today, extensible pack by pack; brain answers in
// the person's language (ima_languages.py). The site
// itself detects the device language and translates all components, before
// and after Google sign-in; prices show in the correct currency for the
// user's locale (he-IL -> ILS ₪), with an honest note that final checkout
// is charged in USD by the store.
//
// Adding a language: add src/locales/<code>.js with every key from en.js,
// register it in LOCALES + MESSAGES below. The completeness test
// (scripts/test-localization.mjs) fails on any missing key.
import en from './locales/en.js';
import he from './locales/he.js';
import ar from './locales/ar.js';
import es from './locales/es.js';
import fr from './locales/fr.js';
import de from './locales/de.js';
import it from './locales/it.js';
import pt from './locales/pt.js';
import ru from './locales/ru.js';
import zh from './locales/zh.js';
import ja from './locales/ja.js';
import ko from './locales/ko.js';
import hi from './locales/hi.js';
import nl from './locales/nl.js';
import pl from './locales/pl.js';
import uk from './locales/uk.js';
import tr from './locales/tr.js';
import fa from './locales/fa.js';
import ur from './locales/ur.js';
import bn from './locales/bn.js';
import ta from './locales/ta.js';
import th from './locales/th.js';
import vi from './locales/vi.js';
import id from './locales/id.js';
import sw from './locales/sw.js';

export const LOCALES = [
  { code: 'he', name: 'עברית', dir: 'rtl', speech: 'he-IL' },
  { code: 'en', name: 'English', dir: 'ltr', speech: 'en-US' },
  { code: 'ar', name: 'العربية', dir: 'rtl', speech: 'ar-EG' },
  { code: 'ru', name: 'Русский', dir: 'ltr', speech: 'ru-RU' },
  { code: 'es', name: 'Español', dir: 'ltr', speech: 'es-ES' },
  { code: 'fr', name: 'Français', dir: 'ltr', speech: 'fr-FR' },
  { code: 'de', name: 'Deutsch', dir: 'ltr', speech: 'de-DE' },
  { code: 'pt', name: 'Português', dir: 'ltr', speech: 'pt-BR' },
  { code: 'it', name: 'Italiano', dir: 'ltr', speech: 'it-IT' },
  { code: 'zh', name: '中文', dir: 'ltr', speech: 'zh-CN' },
  { code: 'ja', name: '日本語', dir: 'ltr', speech: 'ja-JP' },
  { code: 'ko', name: '한국어', dir: 'ltr', speech: 'ko-KR' },
  { code: 'hi', name: 'हिन्दी', dir: 'ltr', speech: 'hi-IN' },
  { code: 'nl', name: 'Nederlands', dir: 'ltr', speech: 'nl-NL' },
  { code: 'pl', name: 'Polski', dir: 'ltr', speech: 'pl-PL' },
  { code: 'uk', name: 'Українська', dir: 'ltr', speech: 'uk-UA' },
  { code: 'tr', name: 'Türkçe', dir: 'ltr', speech: 'tr-TR' },
  { code: 'fa', name: 'فارسی', dir: 'rtl', speech: 'fa-IR' },
  { code: 'ur', name: 'اردو', dir: 'rtl', speech: 'ur-PK' },
  { code: 'bn', name: 'বাংলা', dir: 'ltr', speech: 'bn-BD' },
  { code: 'ta', name: 'தமிழ்', dir: 'ltr', speech: 'ta-IN' },
  { code: 'th', name: 'ไทย', dir: 'ltr', speech: 'th-TH' },
  { code: 'vi', name: 'Tiếng Việt', dir: 'ltr', speech: 'vi-VN' },
  { code: 'id', name: 'Bahasa Indonesia', dir: 'ltr', speech: 'id-ID' },
  { code: 'sw', name: 'Kiswahili', dir: 'ltr', speech: 'sw-KE' },
];
export const SUPPORTED_CODES = LOCALES.map(l => l.code);
export const MESSAGES = { he, en, ar, es, fr, de, it, pt, ru, zh, ja, ko, hi, nl, pl, uk, tr, fa, ur, bn, ta, th, vi, id, sw };
export const LANGUAGE_STORAGE_KEY = 'ima-site-language';
export const CURRENCY_STORAGE_KEY = 'ima-currency';

export function localeMeta(code) {
  return LOCALES.find(l => l.code === code) || LOCALES[1];
}
export function baseLanguage(tag) {
  const base = String(tag || '').toLowerCase().split('-')[0];
  return base === 'iw' ? 'he' : base; // legacy Hebrew code
}
export function isSupported(tag) {
  return SUPPORTED_CODES.includes(baseLanguage(tag));
}

// Precedence: ?lang= (explicit link choice) > stored user choice >
// signed-in profile language (when backend returns one) > device
// navigator.languages in order > English. Auto-detected values are NOT
// persisted as if chosen; only explicit choices are stored.
export function detectLocale({ search = '', stored = null, profileLanguage = null, languages = [] } = {}) {
  const fromQuery = new URLSearchParams(search).get('lang');
  if (fromQuery && isSupported(fromQuery)) {
    return { language: baseLanguage(fromQuery), source: 'query', explicit: true };
  }
  if (stored && stored !== 'auto' && isSupported(stored)) {
    return { language: baseLanguage(stored), source: 'stored', explicit: true };
  }
  if (profileLanguage && isSupported(profileLanguage)) {
    return { language: baseLanguage(profileLanguage), source: 'profile', explicit: false };
  }
  for (const tag of languages) {
    if (isSupported(tag)) return { language: baseLanguage(tag), source: 'device', explicit: false };
  }
  return { language: 'en', source: 'fallback', explicit: false };
}

export function translate(language, key, vars = {}) {
  const pack = MESSAGES[language] || MESSAGES.en;
  let text = pack[key] ?? MESSAGES.en[key] ?? key;
  for (const [name, value] of Object.entries(vars)) text = text.replaceAll(`{${name}}`, String(value));
  return text;
}
export function translator(language) {
  return (key, vars) => translate(language, key, vars);
}

// ---- Currency -----------------------------------------------------------
// Display conversion only. Base prices stay USD (storeAdapter priceUsd);
// final checkout is charged in USD by the store (Fourthwall base currency
// is fixed USD; ILS/EGP/AED/SAR/RUB/CNY are not Fourthwall checkout
// currencies). Converted amounts are labeled estimates with the rate date.
//
// FX table: ECB euro reference rates 2026-12-17, USD cross rates
// (EUR/X divided by EUR/USD 1.0711); USD/ILS 3.3641 cross-checked against
// Bank of Israel representative rate ₪3.3630 (2026-12-17). EGP/AED/SAR/RUB
// from 2026-12-18 references (AED/SAR are USD pegs). Refresh weekly at
// minimum (daily via Frankfurter when automation lands); if the table is
// older than FX_MAX_AGE_DAYS, converted display is dropped and USD shows.
export const FX_AS_OF = '2026-12-17';
export const FX_SOURCE = 'ECB reference rates (USD cross via EUR); EGP/AED/SAR/RUB 2026-12-18';
export const FX_MAX_AGE_DAYS = 14;
// Past FX_MAX_AGE_DAYS the rate is flagged stale but a converted estimate
// is STILL shown with its date (priceNote) — silently dropping a Hebrew
// user back to USD was the 2026-12-22 failure mode. Only past this hard
// limit is conversion refused, and formatPrice says so via fxStale.
export const FX_HARD_MAX_AGE_DAYS = 180;
export const CHECKOUT_CURRENCY = 'USD'; // Fourthwall base; see header note
// Literal glyphs, used when Intl narrowSymbol omits them (some Android
// WebViews render ILS as a code): the ₪ must be in the bundle and on
// screen for he-IL, not only produced by the runtime formatter.
export const CURRENCY_GLYPHS = { ILS: '₪', USD: '$', EUR: '€', GBP: '£', JPY: '¥', INR: '₹', RUB: '₽', TRY: '₺', KRW: '₩' };
export const FX_RATES_USD = {
  USD: 1, ILS: 3.3641, EUR: 0.9336, GBP: 0.7828, EGP: 54.157, AED: 3.6725,
  SAR: 3.75, RUB: 83.2852, BRL: 5.7207, CNY: 6.7051, INR: 92.3014,
  JPY: 161.19, MXN: 19.8566, CAD: 1.4438, AUD: 1.5527, CHF: 0.8685,
  PLN: 4.1607, SEK: 10.5830, TRY: 51.3073, ZAR: 17.6791, SGD: 1.3017, KRW: 1344.58,
};
export const CURRENCY_CHOICES = ['USD', 'ILS', 'EUR', 'GBP', 'EGP', 'AED', 'SAR', 'RUB', 'BRL', 'CNY', 'INR', 'JPY'];

const REGION_CURRENCY = {
  IL: 'ILS', EG: 'EGP', AE: 'AED', SA: 'SAR', RU: 'RUB', BR: 'BRL', CN: 'CNY',
  IN: 'INR', GB: 'GBP', JP: 'JPY', MX: 'MXN', CA: 'CAD', AU: 'AUD', CH: 'CHF',
  PL: 'PLN', SE: 'SEK', TR: 'TRY', ZA: 'ZAR', SG: 'SGD', KR: 'KRW', US: 'USD',
  NL: 'EUR', AT: 'EUR', BE: 'EUR', HR: 'EUR', CY: 'EUR', EE: 'EUR', FI: 'EUR', FR: 'EUR',
  DE: 'EUR', GR: 'EUR', IE: 'EUR', IT: 'EUR', LV: 'EUR', LT: 'EUR', LU: 'EUR',
  MT: 'EUR', PT: 'EUR', SK: 'EUR', SI: 'EUR', ES: 'EUR', AD: 'EUR',
  MC: 'EUR', SM: 'EUR', VA: 'EUR',
};
// Bare languages with one dominant home currency. Ambiguous bare languages
// (ar/es/pt/en) without a region show USD rather than guessing a country.
const LANGUAGE_CURRENCY = { he: 'ILS', hi: 'INR', ta: 'INR', zh: 'CNY', ru: 'RUB', ja: 'JPY', de: 'EUR', fr: 'EUR', it: 'EUR', nl: 'EUR', ko: 'KRW', pl: 'PLN', tr: 'TRY' };
const TIMEZONE_REGION = { 'Asia/Jerusalem': 'IL', 'Asia/Tel_Aviv': 'IL' };

export function regionFromTag(tag) {
  try {
    const region = new Intl.Locale(String(tag)).region;
    return region ? region.toUpperCase() : null;
  } catch { return null; }
}

// Priority: explicit selector > region in device languages (matching the
// UI language first, then any) > timezone region > dominant-language
// currency > USD.
export function resolveCurrency({ override = null, language = 'en', languages = [], timeZone = '' } = {}) {
  if (override && override !== 'auto' && FX_RATES_USD[override]) return override;
  // Hebrew UI means shekels even on a device whose region says otherwise
  // (Ori, 2026-12-18: store prices must show ₪, not $). Explicit currency
  // selector above still wins.
  if (language === 'he') return 'ILS';
  const tags = [...languages].sort((a, b) =>
    (baseLanguage(b) === language) - (baseLanguage(a) === language));
  for (const tag of tags) {
    const region = regionFromTag(tag);
    if (region && REGION_CURRENCY[region]) return REGION_CURRENCY[region];
  }
  const tzRegion = TIMEZONE_REGION[timeZone];
  if (tzRegion && REGION_CURRENCY[tzRegion]) return REGION_CURRENCY[tzRegion];
  return LANGUAGE_CURRENCY[language] || 'USD';
}

const ZERO_DECIMAL = new Set(['ILS', 'EGP', 'INR', 'RUB', 'JPY', 'TRY', 'MXN', 'ZAR', 'KRW']);
export function roundForCurrency(value, currency) {
  if (currency === 'KRW') return Math.round(value / 100) * 100;
  if (ZERO_DECIMAL.has(currency)) {
    return value >= 1000 ? Math.round(value / 10) * 10 : Math.round(value);
  }
  return Math.round(value * 100) / 100;
}
export function fxAgeDays(now = new Date()) {
  return (now - new Date(`${FX_AS_OF}T00:00:00Z`)) / 86400000;
}
export function fxIsFresh(now = new Date()) {
  return fxAgeDays(now) <= FX_MAX_AGE_DAYS;
}

const formatterCache = new Map();
function currencyFormatter(locale, currency) {
  const digits = ZERO_DECIMAL.has(currency) ? 0 : 2;
  const key = `${locale}|${currency}|${digits}`;
  if (!formatterCache.has(key)) {
    formatterCache.set(key, new Intl.NumberFormat(locale, {
      style: 'currency', currency, currencyDisplay: 'narrowSymbol',
      minimumFractionDigits: currency === 'USD' ? 0 : digits, maximumFractionDigits: currency === 'USD' ? 2 : digits,
    }));
  }
  return formatterCache.get(key);
}

// Returns { text, converted, currency, fxAsOf, fxStale,
// checkoutCurrency } — text like "≈ ₪94 ($28)" for converted display.
// The USD base always rides alongside a conversion and checkoutCurrency
// names the charge currency, so the estimate can never pose as the
// charge. A stale-but-usable rate keeps the local estimate and flags
// fxStale (the dated priceNote carries the honesty); only a rate older
// than FX_HARD_MAX_AGE_DAYS falls back to USD, still flagged.
export function formatPrice(priceUsd, { language = 'en', locale = null, currency = 'USD', now = new Date() } = {}) {
  const fmtLocale = locale || language;
  const usd = currencyFormatter('en-US', 'USD').format(priceUsd);
  const rate = FX_RATES_USD[currency];
  const fxStale = !fxIsFresh(now);
  const meta = { fxAsOf: FX_AS_OF, fxStale, checkoutCurrency: CHECKOUT_CURRENCY };
  if (!rate || currency === 'USD' || fxAgeDays(now) > FX_HARD_MAX_AGE_DAYS) {
    return { text: usd, converted: false, currency: 'USD', ...meta };
  }
  const value = roundForCurrency(priceUsd * rate, currency);
  let local = currencyFormatter(fmtLocale, currency).format(value);
  const glyph = CURRENCY_GLYPHS[currency];
  if (glyph && !local.includes(glyph)) local = `${glyph}${local.replace(currency, '').trim()}`;
  return { text: `≈ ${local} (${usd})`, converted: true, currency, ...meta };
}

export function countryName(region, language) {
  if (!region) return '';
  try { return new Intl.DisplayNames([language], { type: 'region' }).of(region) || ''; }
  catch { return ''; }
}
export function deviceRegion(languages = [], timeZone = '') {
  for (const tag of languages) {
    const region = regionFromTag(tag);
    if (region) return region;
  }
  return TIMEZONE_REGION[timeZone] || null;
}
