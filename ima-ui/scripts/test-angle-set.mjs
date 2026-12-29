import assert from 'node:assert';
import { readFileSync } from 'node:fs';
const { angleFrames, blendWeights, displayAngle, frameStyle } = await import('../src/imaAngleSet.js');
let n = 0; const t = (name, fn) => { fn(); n++; console.log('ok', name); };
t('25 glued views', () => assert.equal(angleFrames().length, 25));
t('exactly one sharp view, weight 1, everywhere', () => {
  for (const yaw of [-200, -60, -45, -7, 0, 13, 30, 59, 200])
    for (const pitch of [-90, -40, -11, 0, 25, 90]) {
      const sum = blendWeights(yaw, pitch).reduce((a, w) => a + w.weight, 0);
      assert.ok(Math.abs(sum - 1) < 1e-9, `${yaw},${pitch} sum=${sum}`);
      assert.equal(blendWeights(yaw, pitch).length, 1); assert.equal(blendWeights(yaw, pitch)[0].weight, 1);
    }
});
t('center is the true image', () => {
  const w = blendWeights(0, 0);
  assert.equal(w.length, 1); assert.equal(w[0].yaw, 0); assert.equal(w[0].pitch, 0);
});
t('angle changes view', () => {
  assert.equal(blendWeights(60, 0)[0].yaw, 60); assert.equal(blendWeights(44, 0)[0].yaw, 30); assert.equal(blendWeights(90, 0)[0].yaw, 60);
  assert.ok(blendWeights(-600, 400).some(w => w.yaw === -60 && w.pitch === 40));
});
t('never flips, eases to edge', () => {
  assert.ok(displayAngle(10000, 0).yaw <= 60);
  assert.ok(displayAngle(-10000, 0).yaw >= -60);
});
t('frame fills circle, no white', () => {
  const f = frameStyle({ yaw: 60, pitch: 40 });
  assert.ok(f.transform.includes('scale(1.24)'));
  assert.ok(!/brightness\(1\.[1-9]/.test(f.filter));
});
const av = readFileSync(new URL('../src/ImaAvatar.jsx', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/imaCanonicalPresence.css', import.meta.url), 'utf8');
const presence = readFileSync(new URL('../src/presence.css', import.meta.url), 'utf8');
const editor = readFileSync(new URL('../public/living-photo.html', import.meta.url), 'utf8');
t('site: angle layers, no WebGL canvas, base always visible', () => {
  assert.ok(av.includes('ima-angle-frame'));
  assert.ok(!av.includes('mountDepthMesh'));
  assert.ok(css.includes('-webkit-tap-highlight-color:transparent'));
  assert.ok(css.includes('.ima-angle-base'));
  assert.ok(!presence.includes('.ima-body-photo.depth-covered{opacity:0'));
});
t('editor: set generated automatically on every load', () => {
  assert.ok(editor.includes('function scheduleAngleSet()'));
  assert.ok(editor.includes('function buildDepth(){scheduleAngleSet();'));
  assert.ok(editor.includes('drawAngleSet(ay,ap)'));
  assert.ok(editor.includes('ready-25-views'));
});
console.log(`${n}/${n} angle-set tests passed`);
