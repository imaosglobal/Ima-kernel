#!/usr/bin/env node
// Inventions shop tests: honest pricing, concept-only, no invented
// prices, design/pet modules present with limits. Run: npm run test:inventions
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { INVENTIONS, retailEstimateUsd } from '../src/services/inventions.js';
import { MESSAGES, formatPrice } from '../src/localization.js';

const clipper = INVENTIONS.find(i => i.id === 'automatic-nail-clipper');
assert.ok(clipper, 'nail clipper present');
assert.deepEqual(clipper.tiers.map(t => t.bomUsd), [[45, 80], [88, 170], [180, 300]]);
assert.equal(retailEstimateUsd(45), 117); // 45 x 2.2 margin x 1.18 VAT est.
assert.equal(retailEstimateUsd(300), 779);
assert.ok(clipper.designModule, 'design module present');
assert.ok(clipper.petVariant, 'separate pet variant present');
for (const lang of ['he', 'en']) {
  assert.ok(clipper[lang].desc.includes('USB-C'), `${lang} power stated`);
  assert.ok(clipper.designModule[lang].desc.length > 80, `${lang} design limits stated`);
  assert.ok(clipper.petVariant[lang].desc.length > 80, `${lang} pet limits stated`);
}
assert.ok(clipper.he.desc.includes('תא פסולת'), 'debris chamber in Hebrew');
assert.ok(clipper.en.desc.includes('debris chamber'), 'debris chamber in English');
// Every other invention: concept, price TBD, no invented price.
for (const inv of INVENTIONS.filter(i => i.id !== 'automatic-nail-clipper')) {
  assert.equal(inv.status, 'concept', inv.id);
  assert.equal(inv.priceTbd, true, inv.id);
  assert.ok(!inv.tiers && !inv.priceUsd, `${inv.id} has no invented price`);
}
// Hebrew user sees shekels for the estimate range.
const he = formatPrice(retailEstimateUsd(45), { language: 'he', locale: 'he-IL', currency: 'ILS' });
assert.ok(he.text.includes('₪'), `shekel estimate: ${he.text}`);
// UI chrome translated in every pack (completeness test guards key set).
for (const [code, pack] of Object.entries(MESSAGES)) {
  for (const key of ['inventionsTab', 'inventionInterest', 'inventionNotForSale', 'inventionDebrisChamber']) {
    assert.ok(pack[key]?.trim(), `${code}.${key}`);
  }
}
// No checkout language in the section component.
const section = readFileSync(new URL('../src/InventionsSection.jsx', import.meta.url), 'utf8');
assert.ok(!/hosted_checkout|createOrderIntent|window\.location/.test(section), 'no checkout in inventions section');
assert.ok(section.includes('registerInventionInterest'), 'interest is really registered');
console.log('test-inventions: OK', INVENTIONS.length, 'inventions');
