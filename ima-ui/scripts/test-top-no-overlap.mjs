import fs from 'node:fs';
const css=fs.readFileSync(new URL('../src/PublicApp.css',import.meta.url),'utf8');
const jsx=fs.readFileSync(new URL('../src/PublicApp.jsx',import.meta.url),'utf8');
const checks=[
 ['no bg words rendered',!/ima-bg-words/.test(jsx)],
 ['bg words hidden guard',/\.ima-bg-words\{display:none!important\}/.test(css)],
 ['language never wraps/moves',/\.header-right\{flex-wrap:nowrap!important/.test(css)&&/\.header-right select\{flex:0 0 auto;height:44px/.test(css)],
 ['header above circle',/\.site-header\{position:sticky;top:0;z-index:200/.test(css)],
 ['auth error readable cream',/\.header-right \.auth-error\{[^}]*background:#fff3d6;color:#5b2d00/.test(css)],
 ['error cleared when Google ready',/setReady\(true\);setError\(''\)/.test(jsx)],
 ['error cleared on sign-in',/setError\(''\);setUser/.test(jsx)],
 ['compact header google',/\.header-right \.google-fallback\{min-height:44px/.test(css)],
];
let fail=0;for(const[n,ok]of checks){console.log(ok?'ok':'FAIL',n);if(!ok)fail++}
process.exit(fail?1:0);
