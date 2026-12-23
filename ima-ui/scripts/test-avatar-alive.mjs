// Advanced character aliveness tests (Ori 2026-12-22 15:41).
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { AVATAR_GAZE_MAX_PX, AVATAR_MOODS, AVATAR_PARTICLE_MAX, expressionFor, gazeOffset, isAwake, isQuietHour, isWiggle, motionBudget, nextBlinkMs, proactiveBubble, reactionFor, returnGreeting, sceneFor, seasonalAdornment } from '../src/imaAvatarAlive.js';
import { IMA_CHARACTER_STATES } from '../src/imaCharacterStates.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
// gaze clamp
for (const p of [{x:1e6,y:0},{x:-500,y:900},{x:100,y:100},{x:NaN,y:undefined}]) {
  const g = gazeOffset(p, {x:100,y:100});
  ok(Math.hypot(g.x,g.y) <= AVATAR_GAZE_MAX_PX + 0.01, 'gaze clamped');
}
ok(gazeOffset({x:100,y:100},{x:100,y:100}).x === 0, 'center gaze zero');
ok(isAwake({x:110,y:100},{x:100,y:100}) && !isAwake({x:900,y:100},{x:100,y:100}) && isAwake(null,{x:0,y:0},true), 'wake radius/hover');
// blink timing
for (const s of [0, .25, .5, .99, 5, NaN]) { const b = nextBlinkMs(s); ok(b >= 2400 && b <= 5600, 'blink in range'); }
// expression mapping: all 10 states x moods
ok(IMA_CHARACTER_STATES.length === 10 && AVATAR_MOODS.length === 6, '10 states 6 moods');
for (const st of IMA_CHARACTER_STATES) { const e = expressionFor(st); ok(e.state === st && AVATAR_MOODS.includes(e.mood) && e.particles <= AVATAR_PARTICLE_MAX && e.aura.length === 2, `expr ${st}`); }
ok(expressionFor('speaking').waveform && expressionFor('listening').listeningPulse && expressionFor('error').comfortGlow, 'wave/pulse/comfort');
ok(expressionFor('bogus','bogus').state === 'idle', 'fallback idle');
// gestures
ok(reactionFor('tap') === 'smile' && reactionFor('double-tap') === 'heart' && reactionFor('wiggle') === 'playful', 'gesture reactions');
ok(reactionFor('tap',{achievement:true}) === 'celebrate' && reactionFor('tap',{distress:true}) === 'comfort', 'context reactions');
ok(isWiggle([1,-1,1,-1]) && !isWiggle([1,1,1]) && !isWiggle([]), 'wiggle flips');
// seasonal opt-in + scenes
ok(seasonalAdornment('holiday', false) === 'none' && seasonalAdornment('holiday', true) === 'holiday' && seasonalAdornment('bogus', true) === 'none', 'seasonal opt-in');
ok(sceneFor('ocean', 12) === 'ocean' && sceneFor(null, 23) === 'night' && sceneFor(null, 12) === 'canonical', 'scene/day-night');
// presence intelligence
ok(isQuietHour(23) && isQuietHour(3) && !isQuietHour(12), 'quiet hours');
ok(proactiveBubble({hour:23, reminderDue:true}) === null, 'quiet suppresses');
ok(proactiveBubble({hour:12, dismissed:true, reminderDue:true}) === null, 'dismissed suppresses');
ok(proactiveBubble({hour:12, reminderDue:true, now:1e13}) === 'reminder', 'reminder bubble');
ok(proactiveBubble({hour:12, improvedToday:true, now:1e13}) === 'improved', 'improved bubble');
ok(proactiveBubble({hour:12, reminderDue:true, now:1000, lastShownAt:999}) === null, '4h nag cap');
ok(returnGreeting(0) === 'first' && returnGreeting(Date.now()-2*3600e3) === 'welcomeBack' && returnGreeting(Date.now()-60e3) === null, 'return greeting');
// performance/accessibility budget
const rm = motionBudget({reducedMotion:true}); ok(!rm.animate && rm.particles === 0 && !rm.gaze, 'reduced motion off');
const low = motionBudget({level:.1}); ok(low.particles === 0 && !low.gaze && low.blink, 'battery saver');
const full = motionBudget({}); ok(full.particles === AVATAR_PARTICLE_MAX && full.frameBudgetMs <= 16.7 && !full.flashing && full.pulsePeriodMs >= 800 && full.maxOpacitySwing <= .35, '60fps/photosafe');
// strings he/en/ar/es/fr + wiring markers
const keys = ['avatarWelcomeBack','avatarReminder','avatarImprovedToday','avatarThanks','avatarCelebrate','avatarComfort','avatarDismiss','avatarSeasonal'];
for (const lang of ['he','en','ar','es','fr']) {
  const src = readFileSync(new URL(`../src/locales/${lang}.js`, import.meta.url), 'utf8');
  for (const k of keys) ok(src.includes(k + ':'), `${lang} ${k}`);
}
const jsx = readFileSync(new URL('../src/ImaAvatar.jsx', import.meta.url), 'utf8');
for (const m of ['ima-canonical','interactive-shell-awaiting-rigged-3d','imaAvatarAlive','srcSet','ima-avatar-wave','ima-avatar-heart','ima-avatar-confetti','avatarWelcomeBack','data-avatar-mood']) ok(jsx.includes(m), `jsx ${m}`);
const css = readFileSync(new URL('../src/presence.css', import.meta.url), 'utf8');
for (const m of ['--ima-gaze-x','is-blinking','scene-night','comfort-glow','prefers-reduced-motion']) ok(css.includes(m), `css ${m}`);
const doc = readFileSync(new URL('../../docs/IMA_CHARACTER_STANDARD.md', import.meta.url), 'utf8');
ok(doc.includes('daily generation') && doc.includes('Never claim 3D'), 'standing rule doc');
console.log(`test-avatar-alive: ${n}/${n} passed`);
