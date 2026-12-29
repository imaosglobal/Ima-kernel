import fs from 'node:fs';
const css=fs.readFileSync(new URL('../src/presence.css',import.meta.url),'utf8');
const checks=[
 ['dock no sideways shift',/\.ima-tabs\.presence-dock\{[^}]*left:auto!important;right:auto!important;translate:none!important/.test(css)],
 ['dock centered width capped',/\.ima-tabs\.presence-dock\{[^}]*margin-inline:auto!important;width:min\(460px,calc\(100% - 16px\)\)!important/.test(css)],
 ['every tab equal share',/\.ima-tabs\.presence-dock \.tab\{[^}]*flex:1 1 0!important;min-width:0!important/.test(css)],
 ['tab label centered readable',/\.ima-tabs\.presence-dock \.tab\{[^}]*text-align:center!important;align-items:center!important;justify-content:center!important/.test(css)],
];
let fail=0;for(const[n,ok]of checks){console.log(ok?'ok':'FAIL',n);if(!ok)fail++}
process.exit(fail?1:0);
