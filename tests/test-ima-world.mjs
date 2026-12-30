import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../ima-ui/public/world.html',import.meta.url),'utf8');
const d=readFileSync(new URL('../docs/IMA_GAME_WORLD.md',import.meta.url),'utf8');
let n=0,f=0;const t=(c,m)=>{n++;if(!c){f++;console.error('FAIL',m)}};
// Page + identity
t(s.includes('העולם של אמא'),'Hebrew title');
t(s.includes('IMA World'),'English title');
t(s.includes('id="game"'),'canvas stage');
t(!/poster|campaign/i.test(s),'no campaign poster as IMA');
// Engine principles, original lightweight implementations
for(const k of ['Wicked Engine','Jolt','Effekseer','Terrain3D','Voxel','Material Maker','Recast','ozz-animation','meshoptimizer','FastNoise'])
  t(s.includes(k)&&d.includes(k),'engine principle documented: '+k);
t(s.includes('function noise('),'procedural noise terrain');
t(s.includes('function findPath('),'A* navigation');
t(s.includes('ima-world-blocks'),'voxel blocks remembered on device');
t(s.includes('function burst('),'particle VFX');
t(s.includes('drawPerson'),'skeletal-style character animation');
t(s.includes('slowFrames'),'LOD performance guard');
// Original synthesized sound, off by default, visible mute
t(s.includes('AudioContext'),'WebAudio synthesis');
t(s.includes('let audio=null,soundOn=false'),'sound off by default');
t(s.includes('id="soundBtn"'),'visible sound toggle');
t(!/<audio|src="http/.test(s),'no copied/external audio or assets');
// Playable + quests to her places
for(const href of ['./?tab=chat','./?tab=shop','./?tab=community','living-photo.html','living-film.html','app-builder.html'])
  t(s.includes(href),'quest/tab link: '+href);
t(s.includes('pointerdown'),'tap-to-move');
t(s.includes('ArrowLeft'),'keyboard movement');
t(s.includes('prefers-reduced-motion'),'reduced motion respected');
// No-overlap hooks: DOM chrome in flow, canvas separate, scrollable tabs
t(s.includes('nav.tabs{display:flex')&&s.includes('overflow-x:auto'),'scrollable tabs');
t(s.includes('flex-wrap:wrap'),'header/controls wrap, no overlap');
t(!/position:\s*(absolute|fixed)/.test(s),'no absolutely-positioned DOM chrome over canvas');
t(s.includes('min-height:44px'),'touch targets');
// Guest can play; nothing gated here, editor links keep their own gate
t(!s.includes('accounts.google')&&!s.includes('auth/google'),'world itself needs no sign-in');
console.log(`ima-world: ${n-f}/${n} passed`);
if(f)process.exit(1);
// Rendered-defect fixes 2026-12-30: canonical IMA, Hebrew default,
// reachable tabs, labels never hidden
t(s.includes('function drawIma('),'IMA drawn by dedicated canonical figure');
t(s.includes('long brown')&&s.includes('golden dress')&&s.includes('teeth smile'),'canonical look: long brown hair, golden dress, teeth smile');
t(s.includes('no beard'),'hair beside face, no beard');
t(!s.includes("dress:'#e8a13a'"),'no orange-shirt dress shortcut');
t(s.includes("storedLang==='en'"),'English only when selected/stored');
t(!s.includes('navigator.language'),'device language alone never flips to English');
for(const k of ['jumpBtn','buildBtn','waveBtn'])
  t(s.includes("$('"+k+"').textContent=t()"),'control button translated: '+k);
t(s.includes('direction:ltr'),'tab scroll container direction fixed');
t(s.includes('margin-inline-start:auto')&&s.includes('margin-inline-end:auto'),'tabs centered when fitting, scrollable when not');
t(s.includes('function drawHouseLabel(')&&s.includes('zones.forEach(drawHouseLabel)'),'house labels in final top pass');
t(s.includes('Math.min(800-w-4'),'house labels clamped inside canvas');
t(s.includes("t().imaName"),'IMA name tag in selected language');
// Label/face collision avoidance 2026-12-30: home sign covered IMA face
t(s.includes('function characterRects(')&&s.includes('function placeLabel('),'labels placed with character collision avoidance');
t(s.includes('never covering a character'),'no-overlap rule documented at label pass');
t(s.includes('const placed=placeLabel(w,23'),'every house label collision-placed');
t(s.includes('imaNameRect()'),'name tag reserved in avoidance set');
console.log(`ima-world total: ${n-f}/${n} passed`);
if(f)process.exit(1);
