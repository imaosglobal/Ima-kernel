// Guards: IMA canonical image = living self-updating character (Ori 2026-12-30)
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const avatar = read('ima-ui/src/ImaAvatar.jsx');
const css = read('ima-ui/src/presence.css');
const app = read('ima-ui/src/PublicApp.jsx');
const world = read('ima-ui/public/world.html');
const living = read('ima-ui/src/imaLivingCharacter.js');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
// existing reused, not duplicated
ok(avatar.includes('gazeOffset') && avatar.includes('nextBlinkMs'), 'gaze+blink reused');
ok(avatar.includes('angleFrames') && avatar.includes('ima-caption-below'), 'parallax+caption glued reused');
ok(avatar.includes('pinchTransform'), 'pinch zoom reused');
ok(living.includes("from './imaDoodle.js'"), 'daily doodle engine reused');
// new living slice
for (const s of ['dailySelfUpdate','placeAccent','reactionBubble','talkPulse','LONG_PRESS_MS','is-waving','ima-talk-light','data-living-character'])
  ok(avatar.includes(s) || living.includes(s), s);
ok(living.includes('deterministic-date-seed-no-server'), 'self-updating honest');
ok(living.includes('long-press') && living.includes('חיבוק'), 'long-press hug Hebrew');
ok(living.includes('gate') && living.includes('store') && living.includes('community') && living.includes('editor') && living.includes('world'), 'place accents');
ok(app.includes('place="gate"') && app.includes('place="chat"'), 'entry+chat places wired');
ok(css.includes('ima-living-breathe') && css.includes('ima-talk-pulse') && css.includes('prefers-reduced-motion'), 'breath+talk+reduced motion');
ok(world.includes('imaDailyPhase') && world.includes('ima-world-breathe'), 'world daily+breathe');
ok(!living.includes('rigged') || living.includes('not a rigged'), 'honest not rigged 3D');
console.log(`test-ima-living-character: ${n}/${n} passed`);
// world rendered-defect guards (Ori 2026-12-30)
const w2 = read('ima-ui/public/world.html');
for (const s of ['PlaneGeometry(2.5,3.15)','heading-1.25','p.sign.position.set(p.x,13.6','touch-action:pan-x','walkTarget','dt*12','maxSp=running?15:8.6'])
  ok(w2.includes(s), 'world ' + s);
console.log('world guards ok');
