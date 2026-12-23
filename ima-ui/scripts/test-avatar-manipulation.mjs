import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import {
  AVATAR_BOTTOM_RESERVE_PX, classifyGesture, clampOffset, clampScale,
  clearPlacement, isDoubleTap, isLongPress, keyboardPlacement,
  loadPlacement, normalizeRotation, parsePlacement, pinchStart,
  pinchTransform, savePlacement, serializePlacement, snapOffset,
} from '../src/imaAvatarManipulation.js';

let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
// tap vs drag
ok(classifyGesture(3, 4) === 'tap', 'small move is tap');
ok(classifyGesture(8, 0) === 'drag', 'threshold is drag');
ok(classifyGesture(-30, 40) === 'drag', 'big move drag');
// long press
ok(isLongPress(0, 550), '550ms long press');
ok(!isLongPress(0, 549), '549ms not yet');
ok(!isLongPress(0, 900, 50, 0), 'moved = not long press');
// double tap
ok(isDoubleTap(1000, 1300), 'double tap window');
ok(!isDoubleTap(1000, 1400), 'too slow');
ok(!isDoubleTap(0, 100), 'no prev tap');
// rotation / scale clamp
ok(normalizeRotation(370) === 10, 'wrap 370');
ok(normalizeRotation(-90) === 270, 'wrap -90');
ok(normalizeRotation(360) === 0, '360=0');
ok(clampScale(9) === 2.5 && clampScale(0.1) === 0.5 && clampScale(NaN) === 1, 'scale clamp');
// bounds: 360/390/430 widths, bottom reserve above composer
for (const w of [360, 390, 430]) {
  const rect = { left: w / 2 - 50, right: w / 2 + 50, top: 100, bottom: 200 };
  const vp = { width: w, height: 740 };
  const far = clampOffset({ x: 9999, y: 9999 }, rect, vp);
  ok(rect.right + far.x <= w, `right bound ${w}`);
  ok(rect.bottom + far.y <= 740 - AVATAR_BOTTOM_RESERVE_PX, `composer reserve ${w}`);
  const far2 = clampOffset({ x: -9999, y: -9999 }, rect, vp);
  ok(rect.left + far2.x >= 0 && rect.top + far2.y >= 0, `left/top bound ${w}`);
}
// snap
const s = snapOffset({ x: -140, y: -90 }, { left: 150, right: 250, top: 100, bottom: 200 }, { width: 390, height: 740 });
ok(s.x === -150 && s.y === -100, 'snap to left/top edges');
// pinch + rotate
const start = pinchStart({ scale: 1, rotation: 0 }, { x: 0, y: 0 }, { x: 100, y: 0 });
const pinched = pinchTransform(start, { x: 0, y: 0 }, { x: 0, y: 200 });
ok(pinched.scale === 2, 'pinch doubles size');
ok(pinched.rotation === 90, 'two-finger rotate 90');
ok(pinchTransform(start, { x: 0, y: 0 }, { x: 10000, y: 0 }).scale === 2.5, 'pinch clamp');
// keyboard
let p = { x: 0, y: 0, scale: 1, rotation: 0 };
p = keyboardPlacement(p, 'ArrowRight'); ok(p.x === 10, 'arrow move');
p = keyboardPlacement(p, 'ArrowDown', true); ok(p.y === 40, 'shift step');
p = keyboardPlacement(p, '+'); ok(Math.abs(p.scale - 1.1) < 1e-9, 'plus size');
p = keyboardPlacement(p, ']'); ok(p.rotation === 15, 'bracket rotate');
p = keyboardPlacement(p, '['); ok(p.rotation === 0, 'bracket back');
ok(keyboardPlacement(p, '0').x === 0, 'zero reset');
ok(keyboardPlacement(p, 'a') === null, 'unrelated key ignored');
// persistence round-trip + corrupt + clear
const store = new Map();
const storage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: k => store.delete(k) };
savePlacement(storage, { x: 12.4, y: -8, scale: 1.5, rotation: 405 });
const loaded = loadPlacement(storage);
ok(loaded.x === 12 && loaded.scale === 1.5 && loaded.rotation === 45, 'round trip');
ok(parsePlacement('{broken').scale === 1, 'corrupt -> default');
ok(parsePlacement('{"scale":99}').scale === 2.5, 'stored clamp');
clearPlacement(storage);
ok(loadPlacement(storage).x === 0, 'clear -> default');
ok(JSON.parse(serializePlacement(p)).rotation === 0, 'serialize');
// strings completeness he/en/ar/es/fr
const keys = ['avatarEditTitle', 'avatarSize', 'avatarRotation', 'avatarReset', 'avatarDone', 'avatarMoveHint'];
for (const lang of ['he', 'en', 'ar', 'es', 'fr']) {
  const src = readFileSync(new URL(`../src/locales/${lang}.js`, import.meta.url), 'utf8');
  for (const k of keys) ok(src.includes(k + ':'), `${lang} ${k}`);
}
// wiring: drag suppresses click, long-press panel, keyboard, markers
const jsx = readFileSync(new URL('../src/ImaAvatar.jsx', import.meta.url), 'utf8');
for (const marker of ['suppressClick', 'setEditing(true)', 'onContextMenu', 'ContextMenu', 'keyboardPlacement', 'pinchTransform', 'data-avatar-placement', 'ima-canonical', 'interactive-shell-awaiting-rigged-3d', "role=\"dialog\"", 'Escape']) {
  ok(jsx.includes(marker), `jsx ${marker}`);
}
const css = readFileSync(new URL('../src/presence.css', import.meta.url), 'utf8');
for (const marker of ['touch-action:none', 'min-height:44px', '.ima-avatar-edit', 'prefers-reduced-motion']) {
  ok(css.includes(marker), `css ${marker}`);
}
console.log(`avatar-manipulation tests: ${n}/${n} passed`);
