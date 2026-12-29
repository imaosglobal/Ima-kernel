import fs from 'node:fs';
const css=fs.readFileSync(new URL('../src/PublicApp.css',import.meta.url),'utf8');
const checks=[
 ['auth-error readable pill',/\.auth-error\{[^}]*background:#fff3d6[^}]*color:#5b2d00/],
 ['auth-error static in flow',/\.auth-error\{[^}]*position:static/],
 ['header above bg words',/\.site-header\{z-index:60/],
 ['header opaque',/\.site-header\{[^}]*background:rgba\(24,16,48,\.92\)/],
 ['login column',/\.header-right \.login-wrap\{[^}]*flex-direction:column/],
 ['mobile login full row',/\.header-right \.login-wrap\{order:2;flex-basis:100%/],
];
let fail=0;for(const[n,r]of checks){const ok=r.test(css);console.log(ok?'ok':'FAIL',n);if(!ok)fail++}
process.exit(fail?1:0);
