import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { IMA_CHARACTER_ICON_PNG_BASE64 } from './ima-character-icon-assets.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, '..', 'dist');
const targets = {
  'ima-character-20261227-192.png': 'icons/ima-character-20261229-192.png',
  'ima-character-20261227-512.png': 'icons/ima-character-20261229-512.png',
  'ima-character-20261227-maskable-512.png': 'icons/ima-character-20261229-maskable-512.png',
  'apple-touch-icon.png': 'apple-touch-icon.png',
  'favicon-64.png': 'favicon-64.png',
  'favicon-32.png': 'favicon-32.png',
};
for (const [name, rel] of Object.entries(targets)) {
  const bytes = Buffer.from(IMA_CHARACTER_ICON_PNG_BASE64[name], 'base64');
  if (bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') throw new Error(`not PNG: ${name}`);
  const out = join(dist, rel);
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, bytes);
}
console.log('IMA_CHARACTER_ICONS=GENERATED', Object.keys(targets).length);
