// Back-compat re-export: the localization layer is src/localization.js.
import { LOCALES, MESSAGES, detectLocale } from './localization';

export const SUPPORTED = Object.fromEntries(
  LOCALES.map(l => [l.code, { name: l.name, dir: l.dir, code: l.code, labels: MESSAGES[l.code] }]),
);
export function detectLanguage() {
  return detectLocale({
    stored: typeof localStorage !== 'undefined' ? localStorage.getItem('ima-site-language') : null,
    languages: typeof navigator !== 'undefined' ? (navigator.languages || [navigator.language]) : [],
  }).language;
}
export function getLocale(code) { return SUPPORTED[code] || SUPPORTED.en; }
