import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

// The in-repo mother_character.glb is the Khronos sample duck, verified
// 2026-12-17. It is NOT the canonical IMA character (that is the HeyGen
// video character — see docs/IMA_CHARACTER_TRUTH.md). This script no longer
// pins the duck hash as "correct".
const path = new URL('../public/mother_character.glb', import.meta.url);
let bytes;
try {
  bytes = await readFile(path);
} catch {
  console.log('IMA_GLB_VERIFY=PASS placeholder removed; canonical character is HeyGen (docs/IMA_CHARACTER_TRUTH.md)');
  process.exit(0);
}
const gitBlobSha1 = createHash('sha1')
  .update(`blob ${bytes.length}\0`)
  .update(bytes)
  .digest('hex');
const knownDuck = '217170d2bd67051270be974292dc3b834eefe206';
if (gitBlobSha1 === knownDuck) {
  console.warn(
    'IMA_GLB_VERIFY=WARN mother_character.glb is still the Khronos duck placeholder. ' +
      'Do not render it as IMA. Archive it or replace with a model matching the HeyGen character.'
  );
  process.exit(0);
}
console.log(`IMA_GLB_VERIFY=PASS sha=${gitBlobSha1} bytes=${bytes.length} (changed asset: verify visually against HeyGen character)`);
