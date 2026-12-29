// Guard (Ori 2026-12-29): no "אמא עורכת את עצמה" announcement button;
// she simply enters the editor herself on load, result visible.
// Run: node ima-ui/scripts/test-editor-self-auto.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, '..', 'public', 'living-photo.html'), 'utf8');
if (html.includes('אמא עורכת את עצמה') || html.includes('selfEdit'))
  throw new Error('announcement button must not return');
for (const m of ["icons/ima-512.svg", "אמא כאן, חיה בעומק", "ima-editor-project-v1"])
  if (!html.includes(m)) throw new Error('missing marker: ' + m);
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
scripts.forEach((s) => new Function(s));
console.log('editor self-auto: PASS (' + scripts.length + ' scripts parse)');
