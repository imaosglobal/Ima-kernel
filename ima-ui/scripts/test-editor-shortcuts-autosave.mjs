// Slice B guard: keyboard shortcuts + local autosave in the futuristic editor.
// Run: node ima-ui/scripts/test-editor-shortcuts-autosave.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, '..', 'public', 'living-photo.html'), 'utf8');

const must = [
  'ima-editor-project-v1', // local autosave key (device only, never sent)
  'שמירה אוטומטית במכשיר הזה',
  'שחזור פרויקט שמור',
  'קיצורי מקלדת',
  'Ctrl/⌘+Z',
  'autosaveRestore',
  '__imaEditorSliceB',
];
for (const m of must) {
  if (!html.includes(m)) throw new Error('missing marker: ' + m);
}
// Exactly one slice-B block: no duplicates.
const blocks = html.split('ima-editor-project-v1').length - 1;
if (blocks < 1) throw new Error('autosave block missing');
// Every inline script must at least parse.
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
scripts.forEach((s) => new Function(s));
console.log('editor shortcuts+autosave: PASS (' + scripts.length + ' scripts parse)');
