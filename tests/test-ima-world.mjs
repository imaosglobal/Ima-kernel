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
