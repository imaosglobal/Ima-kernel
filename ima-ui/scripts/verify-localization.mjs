#!/usr/bin/env node
import fs from 'node:fs';

const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');

const localesMatch = app.match(/const SUPPORTED_LOCALES = \[(.*?)\];/s);
if (!localesMatch) throw new Error('SUPPORTED_LOCALES not found');

const locales = [...localesMatch[1].matchAll(/\['([^']+)'/g)].map(m => m[1]);
const copyMatch = app.match(/const COPY = \{(.*?)\n\};/s);
if (!copyMatch) throw new Error('COPY not found');

const copy = copyMatch[1];
const copyLocales = [...copy.matchAll(/^\s{2}([a-z]{2}): \{/gm)].map(m => m[1]);

const missing = locales.filter(code => !copyLocales.includes(code));
if (missing.length) throw new Error(`Advertised locales without complete COPY packs: ${missing.join(', ')}`);

if (!copyLocales.includes('he') || !copyLocales.includes('en')) {
  throw new Error('Required Hebrew and English COPY packs are missing');
}

console.log(JSON.stringify({
  check: 'ima-ui-localization-coverage',
  advertised_locales: locales,
  copy_locales: copyLocales,
  complete: missing.length === 0
}, null, 2));
