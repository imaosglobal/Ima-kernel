import fs from 'node:fs';
const app=fs.readFileSync(new URL('../src/PublicApp.jsx',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('../src/presence.css',import.meta.url),'utf8');
const he=fs.readFileSync(new URL('../src/locales/he.js',import.meta.url),'utf8');
const checks=[
 ['no white name label',!app.includes('holo-label')],
 ['watch wording',he.includes("speak: 'לצפות באמא'")],
 ['autoplay on click',app.includes('autoplay=1')],
 ['eager video',app.includes('loading="eager"')],
 ['centered stage',css.includes('Watch IMA centered')],
];
let fail=0; for(const [n,ok] of checks){console.log(ok?'ok':'FAIL',n); if(!ok)fail++}
process.exit(fail?1:0);
