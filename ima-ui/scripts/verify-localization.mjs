#!/usr/bin/env node
// Verifies the LIVE localization layer (src/localization.js + locales/),
// not dead code. Fails on missing keys or missing required languages.
import { LOCALES, MESSAGES } from '../src/localization.js';

const REQUIRED = ['he', 'en', 'ar', 'ru', 'es', 'fr', 'de', 'pt', 'zh', 'hi'];
const enKeys = Object.keys(MESSAGES.en).sort();
const problems = [];
for (const code of REQUIRED) if (!MESSAGES[code]) problems.push(`missing required locale ${code}`);
for (const { code } of LOCALES) {
  const keys = Object.keys(MESSAGES[code] || {}).sort();
  if (JSON.stringify(keys) !== JSON.stringify(enKeys)) problems.push(`${code} key set differs from en`);
}
if (problems.length) throw new Error(`Localization incomplete: ${problems.join('; ')}`);
console.log(JSON.stringify({
  check: 'ima-ui-localization-coverage',
  advertised_locales: LOCALES.map(l => l.code),
  keys_per_locale: enKeys.length,
  complete: true,
}, null, 2));
