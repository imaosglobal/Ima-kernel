// Read-only audit of duplicate marketing sections / copy in PublicApp.jsx.
//
// Why: the public page grew three consecutive value-prop card grids
// (experience, why, return-loop) plus a campaign strip that repeats the hero
// title verbatim. This script inventories that duplication so the cleanup in
// docs/IMA_SITE_SECTION_CLEANUP.md can be done in small, verifiable steps
// after PRs #197 (site UX/hero/guest) and #199 (character single source)
// merge. It never modifies anything.
//
// Usage: node scripts/audit-public-sections.mjs [path-to-PublicApp.jsx]
// Exit code is always 0 (audit, not a gate) unless the file cannot be read.
import { readFile } from 'node:fs/promises';

const path = process.argv[2]
  ? new URL(process.argv[2], `file://${process.cwd()}/`)
  : new URL('../src/PublicApp.jsx', import.meta.url);

let src;
try {
  src = await readFile(path, 'utf8');
} catch (err) {
  console.error(`IMA_SECTION_AUDIT=FAIL cannot read ${path.pathname}: ${err.message}`);
  process.exit(1);
}

// 1. Rendered <section> blocks, in source order.
const sections = [...src.matchAll(/<section[^>]*className="([^"]+)"/g)].map((m) => m[1]);
console.log(`sections (${sections.length}): ${sections.join(' -> ')}`);

// 2. Card-grid copy arrays in the COPY dictionary (he + en).
for (const key of ['whyItems', 'returnItems', 'cards']) {
  const counts = [...src.matchAll(new RegExp(`${key}:\\[`, 'g'))].map((m) => {
    // Bracket-balanced scan of the array literal starting at m.index.
    let depth = 0;
    let cards = 0;
    for (let i = m.index + key.length + 1; i < src.length; i += 1) {
      if (src[i] === '[') {
        depth += 1;
        if (depth === 2) cards += 1;
      } else if (src[i] === ']') {
        depth -= 1;
        if (depth === 0) break;
      }
    }
    return cards;
  });
  console.log(`${key}: ${counts.length} locale(s), cards per locale: ${counts.join(', ') || 'none'}`);
}

// 3. Exact-duplicate copy literals (e.g. hero title repeated as campaign).
const literals = [...src.matchAll(/(\w+):'([^']{8,})'/g)].map((m) => [m[1], m[2]]);
const byValue = new Map();
for (const [key, value] of literals) {
  if (!byValue.has(value)) byValue.set(value, []);
  byValue.get(value).push(key);
}
const dupes = [...byValue.entries()].filter(([, keys]) => keys.length > 1);
console.log(`duplicate copy literals: ${dupes.length}`);
for (const [value, keys] of dupes) console.log(`  ${keys.join(' = ')} : "${value}"`);

// 4. Character-identity leakage: hardcoded HeyGen CDN URLs outside the
//    single source of truth (imaCharacter.js, PR #199).
const heygenUrls = (src.match(/https:\/\/dynamic\.heygen\.ai\/[^\s'"]+/g) || []).length;
console.log(`hardcoded HeyGen image URLs in PublicApp: ${heygenUrls} (target: 0, consume imaCharacter.js)`);

// 5. Inline bilingual ternaries bypassing the COPY dictionary.
const ternaries = (src.match(/lang==='he'\?/g) || []).length;
console.log(`inline lang==='he' ternaries: ${ternaries} (target: 0, move copy into COPY)`);

console.log('IMA_SECTION_AUDIT=PASS (read-only; see docs/IMA_SITE_SECTION_CLEANUP.md)');
