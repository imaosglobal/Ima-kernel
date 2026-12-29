import fs from 'node:fs';
const app=fs.readFileSync(new URL('../src/PublicApp.jsx',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('../src/presence.css',import.meta.url),'utf8');
const av=fs.readFileSync(new URL('../src/ImaAvatar.jsx',import.meta.url),'utf8');
const bg=fs.readFileSync(new URL('../public/ima-background.svg',import.meta.url),'utf8');
const sw=fs.readFileSync(new URL('../public/sw.js',import.meta.url),'utf8');
const checks=[
 ['bg words tied to lang',app.includes('ima-bg-words')&&app.includes('data-bg-lang={lang}')],
 ['bg tagline localized',app.includes("t('stateIdle')")],
 ['background has NO baked text/image',!bg.includes('<text')&&!bg.includes('<image')&&!bg.includes('base64')],
 ['background cache-busted',css.includes('ima-background.svg?v=20261229-textfree')],
 ['shell cache bumped',sw.includes('ima-shell-v18')],
 ['greeting clear space',css.includes('margin-top:20px!important;clear:both')],
 ['zoom reserves layout space',av.includes('marginBottom:')],
];
let fail=0; for(const [n,ok] of checks){console.log(ok?'ok':'FAIL',n); if(!ok)fail++}
process.exit(fail?1:0);
