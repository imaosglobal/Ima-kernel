// Viewport-matrix verification for the device/future adaptation layer.
// Run: node scripts/verify-device-experience.mjs
import { readFileSync } from 'node:fs';
import { classifyTier, tierBudget, TIERS } from '../src/services/deviceExperience.js';

let failures = 0;
const check = (name, cond) => {
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  if (!cond) failures += 1;
};

// Width matrix: watch 280, phones 360/390/430, tablet 768, desktop 1280, TV 1920.
const matrix = [
  [280, {}, 'watch'],
  [320, {}, 'watch'],
  [360, { pointerCoarse: true }, 'phone'],
  [390, { pointerCoarse: true }, 'phone'],
  [430, { pointerCoarse: true }, 'phone'],
  [768, { pointerCoarse: true }, 'tablet'],
  [1024, {}, 'tablet'],
  [1280, {}, 'desktop'],
  [1600, {}, 'desktop'],
  [1600, { hoverNone: true }, 'tv'],
  [1920, {}, 'tv'],
  [390, { xr: true }, 'xr'],
  [1280, { voiceFirst: true }, 'voice'],
];
for (const [width, caps, expected] of matrix) {
  check(`width ${width} ${JSON.stringify(caps)} -> ${expected}`,
    classifyTier({ width, ...caps }) === expected);
}
for (const tier of TIERS) {
  const b = tierBudget(tier);
  check(`budget ${tier}`, b.jsCssGzipKb > 0 && b.targetsPx >= 40);
}

// CSS contract: every tier + future surface has a rule, no tier forgotten.
const css = readFileSync(new URL('../src/device.css', import.meta.url), 'utf8');
for (const needle of [
  'max-width: 320px', 'data-ima-tier="phone"', 'data-ima-tier="tv"',
  'data-ima-tier="xr"', 'data-ima-tier="voice"',
  'horizontal-viewport-segments', 'data-ima-data="saver"',
  'data-ima-online="offline"', 'forced-colors', 'overflow-x: clip',
]) {
  check(`css covers ${needle}`, css.includes(needle));
}

if (failures) { console.error(`${failures} failure(s)`); process.exit(1); }
console.log('device experience matrix OK');
