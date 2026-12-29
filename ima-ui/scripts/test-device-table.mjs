import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../public/living-photo.html',import.meta.url),'utf8');
const seg=html.split('// DEVICE_TABLE_START')[1].split('// DEVICE_TABLE_END')[0];
const {DEVICE_TABLE,classifyDevice}=new Function(seg+';return{DEVICE_TABLE,classifyDevice}')();
const cases=[
 [{ua:'Mozilla Android Mobile',mobile:true,touch:1,coarse:true,w:390,h:844},'phone'],
 [{ua:'Mozilla Android',touch:1,coarse:true,w:800,h:1280},'tablet'],
 [{ua:'Mozilla iPad',touch:1,coarse:true,w:820,h:1180},'tablet'],
 [{ua:'Mozilla Macintosh',platform:'MacIntel',touch:1,coarse:true,w:1024,h:1366},'tablet'],
 [{ua:'Mozilla Windows',fine:true,hover:true,w:1440,h:900},'computer'],
 [{ua:'Mozilla Windows',fine:true,hover:true,w:1920,h:1080},'large'],
 [{ua:'Mozilla SmartTV Tizen',w:1920,h:1080},'tv'],
 [{ua:'Mozilla OculusBrowser Quest',touch:1,w:1280,h:720},'xr'],
 [{ua:'Mozilla Watch',touch:1,coarse:true,w:200,h:240},'watch'],
 [{ua:'Mozilla Android Mobile',mobile:true,fold:true,touch:1,coarse:true,w:700,h:800},'foldable'],
 [{ua:'FutureThing',w:900,h:700},'unknown']];
let fail=0;
for(const [g,want] of cases){const got=classifyDevice(g);if(got!==want){console.error(got,'!=',want,g);fail++}}
if(DEVICE_TABLE.length!==9)fail++;
if(DEVICE_TABLE.some(r=>r.mode==='sbs'))fail++; // cardboard never auto
if(!html.includes('id="deviceTable"')||!html.includes('אתם כאן'))fail++;
console.log(fail?`FAIL ${fail}`:`device table ${cases.length}/${cases.length} + 9 rows, cardboard never auto`);
process.exit(fail?1:0);
