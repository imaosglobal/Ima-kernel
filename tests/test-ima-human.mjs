import assert from 'node:assert';
import fs from 'node:fs';
const w = fs.readFileSync(new URL('../fallback/cloudflare-worker/worker.js', import.meta.url), 'utf8');
assert.match(w, /כיף זה כשמרימים יד/);
assert.match(w, /איך את לומדת/);
assert.match(w, /לא יודעת עדיין, בוא נלמד/);
const c = fs.readFileSync(new URL('../ima-ui/src/imaLivingCharacter.js', import.meta.url), 'utf8');
assert.match(c, /high-five/);
console.log('PASS ima-human');
