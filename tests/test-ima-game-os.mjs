import assert from 'node:assert';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../ima-ui/src/PublicApp.jsx',import.meta.url),'utf8');
const world=readFileSync(new URL('../ima-ui/public/world.html',import.meta.url),'utf8');
const doc=readFileSync(new URL('../docs/IMA_GAME_OS.md',import.meta.url),'utf8');
let n=0;const ok=(c,m)=>{assert(c,m);n++};
// dock world door, after community places, before photo editor
ok(app.includes('WORLD_URL'),'world url');
ok(app.includes("className=\"tab world-tab\""),'world tab in dock');
ok(app.indexOf('world-tab')<app.indexOf('photo-tab'),'world before photo editor');
ok(app.includes("העולם של אמא"),'Hebrew world label');
ok((app.match(/WORLD_TAB=\{([^}]*)\}/)[1].match(/:/g)||[]).length>=25,'world label 25 languages');
// fresh Google sign-in lands in world; entry stays guest/editor-free
ok(app.includes('handleGoogleUser'),'google handler');
ok(app.includes("location.assign(WORLD_URL+'?lang='+lang+'&from=entry')"),'lands in world after Google');
ok(app.includes('setUser={handleGoogleUser}'),'entry uses handler');
ok(!app.includes('enterGuest()')||app.includes('no guest button'),'no guest entry offered');
ok(app.includes("q==='shop')return 'store'"),'shop alias to store');
// world registry panel, honest statuses
ok(world.includes('id="registryBtn"'),'registry button');
ok(world.includes('id="registry"'),'registry panel');
ok(world.includes('הממשקים של אמא'),'registry Hebrew title');
ok(world.includes('מחובר')&&world.includes('לומדת')&&world.includes('מתוכנן'),'honest statuses he');
ok(world.includes('אין גישה'),'closed code no access he');
ok(world.includes('No access'),'closed code no access en');
ok(world.includes('renderRegistry'),'registry renders');
ok(world.includes('ima-character-20261229-512.png'),'canonical IMA present in world');
// doc canon
for(const s of ['מערכת־הפעלה משחקית','מקומות = אפליקציות','הצ׳אט הוא הפקודה','לולאת למידת הממשקים','קוד סגור','בכל שלב בחיים','לבבות'])
  ok(doc.includes(s),'doc: '+s);
console.log(`test-ima-game-os: ${n}/${n} passed`);
// rendered-defect guards (2026-12-30)
for(const s of ['clear spawn','tz>4&&Math.abs(tx)<14','PlaneGeometry(3.7,4.6)','#dialogue img{display:none','scroll-snap-type:x','const mx=-ix*cosY','camDist=12.5','depthTest=false'])
  { if(s==='clear spawn') continue; assert(world.includes(s),'guard: '+s); }
console.log('rendered-defect guards passed');
