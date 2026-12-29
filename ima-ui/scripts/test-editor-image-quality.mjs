// Editor image quality/orientation guard (Ori 2026-12-29): editor images
// were pixelated and flipped while the site looked better.
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../public/living-photo.html', import.meta.url), 'utf8');
const checks = [
  ['square canvas, no stretch', html.includes('aspect-ratio:1/1')],
  ['angle frames full resolution', html.includes('D.lowPower?512:720')],
  ['high smoothing', html.includes("imageSmoothingQuality='high'")],
  ['orbit top stays top', html.includes('py2=360+panY+c.Y*R')],
  ['canonical tab never jpeg-degraded', html.includes('tabs[curTab].canonical?null:imgDataURL()')],
  ['canonical reloads site source', html.includes("tb.canonical?'icons/ima-character-20261229-512.png'")],
  ['old saved IMA tab migrates', html.includes("t.name==='אמא'")],
];
let fail = 0;
for (const [name, ok] of checks) { console.log((ok ? 'PASS ' : 'FAIL ') + name); if (!ok) fail++; }
process.exit(fail ? 1 : 0);
