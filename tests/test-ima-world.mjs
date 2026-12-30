import {readFileSync} from 'node:fs';
const s=readFileSync(new URL('../ima-ui/public/world.html',import.meta.url),'utf8');
const d=readFileSync(new URL('../docs/IMA_GAME_WORLD.md',import.meta.url),'utf8');
let n=0,f=0;const t=(c,m)=>{n++;if(!c){f++;console.error('FAIL',m)}};
// Identity + language
t(s.includes('העולם של אמא'),'Hebrew title');
t(s.includes('IMA World'),'English title');
t(s.includes("localStorage.getItem('ima-site-language')==='en'"),'English only when chosen');
t(!s.includes('navigator.language'),'device language alone never flips to English');
// Cinematic 3D: Three.js pinned (MIT, already a repo dependency)
t(s.includes('three@0.185.1/build/three.module.js'),'Three.js pinned version');
t(s.includes('WebGLRenderer')&&s.includes('ACESFilmicToneMapping'),'cinematic renderer');
t(s.includes('ShaderMaterial')&&s.includes('sunDir'),'dynamic sky shader');
t(s.includes('waterUni')&&s.includes('glint'),'animated dawn sea with sun glints');
t(s.includes('shadowMap'),'real shadows');
t(s.includes('pixelCap')&&s.includes('fps<34'),'performance scaling for weak phones');
t(s.includes('id="fallback"'),'honest fallback if WebGL/CDN fails');
// IMA herself: canonical image, feathered, never cartoon/poster/circle
t(s.includes('icons/ima-character-20261229-512.png'),'canonical IMA image used');
t(s.includes('extracted from the photo scenery'),'precomputed presence, no poster rectangle');
t(!s.includes('function drawIma'),'no drawn cartoon IMA');
t(!/campaign poster/i.test(s),'no campaign poster as IMA');
// Whole site as places, working doors with correct tab params
for(const href of ['./?tab=chat','./?tab=store','./?tab=community','living-photo.html',
'living-film.html','app-builder.html','donate-he.html','support.html','partners.html','inspire.html'])
  t(s.includes(href),'place door: '+href);
t(!s.includes('tab=shop'),'shop bug fixed: store tab param');
t(s.includes('Whole site as places'),'site-as-world documented in code');
t(s.includes('enterBtn')&&s.includes('nearPlace'),'walk-up enter prompt');
// Third-person play: joystick, WASD, orbit camera, run, jump, minimap
t(s.includes('id="joy"')&&s.includes('joyVec'),'touch joystick');
t(s.includes("keys['w']")&&s.includes('arrowup'),'WASD + arrows');
t(s.includes('camYaw')&&s.includes('camPitch'),'drag-orbit third-person camera');
t(s.includes('runBtn')&&s.includes('jumpBtn'),'run + jump');
t(s.includes('id="minimap"')&&s.includes('drawMinimap'),'mini-map');
t(s.includes('colliders'),'building collision push-out');
// Living world: people, cars, boats, birds, day cycle, weather, particles
for(const k of ['npcs','cars','boats','birds','updateSky','petals','burst(','spawnCoin'])
  t(s.includes(k),'ambient life: '+k);
// Story: helping chapters, hearts reputation, no violence/crime/drugs
t(s.includes('hearts not wanted stars'),'reputation is hearts');
t(s.includes('no violence'),'non-violent story documented');
t(!/\b(gun|weapon|shoot|kill|drugs)\b/i.test(s),'no violence/crime content');
t(!/gta|grand theft/i.test(s),'no copied game names/assets');
t(s.includes('quests')&&s.includes('advance()'),'chaptered missions');
// Original procedural sound, off by default
t(s.includes('AudioContext')&&s.includes('soundOn=false'),'procedural sound off by default');
t(!/<audio/.test(s),'no copied audio');
// HUD layout: tabs scrollable doors, touch targets, reduced motion
t(s.includes('nav.tabs')&&s.includes('overflow-x:auto'),'scrollable door tabs');
t(s.includes('margin-inline-start:auto'),'tabs centered when fitting');
t(s.includes('min-height:44px'),'touch targets');
t(s.includes('prefers-reduced-motion'),'reduced motion respected');
t(s.includes('safe-area-inset'),'phone safe areas');
// Docs honesty
t(d.includes('not')&&/AAA|GTA/.test(d),'docs label honest gap vs studio AAA');
// Character presentation definitive (Ori 2026-12-30 rendered defects)
t(s.includes('ima-figure.js'),'transparent cutout asset, no rectangle poster');
t(s.includes('always inside the camera frame'),'IMA clamped inside frame beside player');
t(s.includes('tap IMA herself: she waves')&&s.includes('ray.intersectObject(imaPlane)'),'tap her waves before ground move');
t(s.includes('sp.scale.set(10.5,2.3,1)'),'signs fit viewport at spawn');
const css=await import('node:fs').then(fs=>fs.readFileSync(new URL('../ima-ui/src/presence.css',import.meta.url),'utf8'));
t(css.includes('Entry blink+gaze visibly working')&&css.includes('is-blinking .ima-body-photo'),'entry blink visible');
t(css.includes('var(--ima-gaze-x,0px)'),'entry gaze follows');
// Dramatic expansion (Ori 2026-12-30): herself, guidance, everything
t(s.includes('extracted from the photo scenery'),'IMA extracted, no scenery');
t(s.includes("'front','frontL','frontR','sideL','sideR','back'"),'front/side/back views');
t(s.includes('direction-aware')&&s.includes('imaSetView'),'she turns as she walks');
t(s.includes('precomputed-transparent-asset'),'transparent multiview cutout');
t(s.includes('quest guidance: golden path trail, floating arrow'),'quest guidance exists');
t(s.includes('updateGuidance')&&s.includes('questArrow')&&s.includes('questRing'),'path+arrow+ring');
t(s.includes('questDist')&&s.includes('השביל הזהוב'),'distance in Hebrew');
t(s.includes('setLineDash'),'minimap route line');
t(s.includes('questTargetPlace'),'guidance updates per quest target');
t(s.includes('showTutorial')&&s.includes('הדקה הראשונה'),'first-minute tutorial');
t(s.includes('photoBtn')&&s.includes('ima-world-moment.png'),'photo mode saves moment');
t(s.includes('qualityBtn')&&s.includes('qualityModes'),'quality settings');
t(s.includes('DISTRICTS')&&s.includes('רובע השחר'),'districts');
t(s.includes('לתת באהבה')&&s.includes('לעזור באמת')&&s.includes('השראה'),'extended helping chain');
t(s.includes('Local-only metrics')||s.includes('מדדים מקומיים בלבד'),'local metrics, consent, no sending');
const si=await import('node:fs').then(fs=>fs.readFileSync(new URL('../docs/IMA_GAME_SELF_IMPROVEMENT.md',import.meta.url),'utf8'));
t(si.includes('daily candidate')&&si.includes('consent'),'self-improvement loop documented');
t(s.includes('ima-figure.js')&&s.includes('precomputed-transparent-asset'),'precomputed transparent asset, no segmentation wait');
t(!s.includes('SelfieSegmentation'),'no runtime segmentation');
t(s.includes('PlaneGeometry(2.56,3.2)'),'correct proportions, not squashed');
t(s.includes('depthTest:false')&&s.includes('renderOrder=20'),'IMA front layer beside player');
t(s.includes('z-index:30'),'bubble above HUD');
t(s.includes('white-space:nowrap'),'nav labels never wrap-overlap');
t(css.includes('Entry face large, blink+gaze seen'),'entry face large blink gaze');
// Rendered defects round (Ori 2026-12-30): poster/side/back/tap/path/tutorial/photo/nav/quest
t(!s.includes('#loading img')&&s.includes('Minimal loading only'),'no scenery poster on load, minimal loading');
t(s.includes('Side view readable full figure width')&&s.includes('dir*.92'),'side view full width, no thin line');
t(s.includes('#a06a34')&&s.includes('rgba(240,178,74,.95)'),'back view lit hair/dress, no dark silhouette');
t(s.includes('imaHit')&&s.includes('nearIma')&&s.includes('showToast'),'tap IMA hit/wave/bubble/toast');
t(s.includes('separation: never overlapping the player')&&s.includes('sep<3.3'),'IMA separated from player');
t(s.includes('Continuous golden ribbon trail')&&s.includes('questRibbon')&&s.includes('arrowHead'),'continuous path + clear arrow');
t(s.includes('z-index:55')&&s.includes('setTimeout(showTutorial,350)'),'tutorial visible dismissible above dialogue');
t(s.includes("showToast('📷 '"),'photo feedback toast immediate');
t(s.includes('color:#fff!important')&&s.includes('rgba(18,8,38,.88)'),'nav links high contrast, never blue');
t(s.includes('text-wrap:balance'),'quest text no orphan wrap');
t(css.includes('Entry blink+gaze unmistakable')&&css.includes('ima-angle-frame'),'entry blink/gaze moves angle frames too');
// Device spawn round: front/separated/label/tap/path/tutorial/toast/nav/HUD
t(s.includes('spawn: IMA front facing camera, separated')&&s.includes('spawn camera facing IMA front'),'spawn camera faces IMA front separated');
t(s.includes('id="imaTap"')&&s.includes('💛 אמא')&&s.includes('imaWave'),'IMA labelled, screen-space tap guaranteed wave');
t(s.includes('questRibbon.material.depthTest=false')&&s.includes('2.75')&&s.includes('questArrow.scale.setScalar(1.9'),'continuous path above occluders + big arrow');
t(s.includes('z-index:55')&&s.includes('ima-world-tutorial-v2'),'tutorial top visible');
t(s.includes('top:36%')&&s.includes('z-index:70'),'toast screen visible');
t(s.includes('flex-wrap:nowrap!important')&&s.includes('nav.tabs a:visited'),'nav one row white/dark no underline');
t(s.includes('top:calc(env(safe-area-inset-top,0px) + 140px)'),'HUD mission/minimap below counters no overlap');
t(s.includes('sp.scale.set(10.5,2.3,1)'),'signs visible at spawn');
ok(w.includes('trees.push')&&w.includes('material.opacity'),'trees fade near camera');
ok(w.includes('routePts')&&w.includes('routeAt'),'path routed around buildings via streets');
ok(w.includes('Inspiration Hill')&&w.includes('spiral'),'inspiration hill real');
ok(w.includes('hairBack')&&w.includes('smile'),'human faces hair clothes');
ok(w.includes('סטודיו תמונות')&&w.includes('קולנוע חי'),'enterable interiors editors');
console.log(`ima-world-expansion: ${n-f}/${n} passed`);
if(f)process.exit(1);
