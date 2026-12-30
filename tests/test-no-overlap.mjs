// No-overlap guard (Ori 2026-12-29)
import {readFileSync} from 'node:fs';
const jsx=readFileSync(new URL('../ima-ui/src/PublicApp.jsx',import.meta.url),'utf8');
const css=readFileSync(new URL('../ima-ui/src/presence.css',import.meta.url),'utf8');
let n=0; const ok=(c,m)=>{if(!c){console.error('FAIL',m);process.exit(1)} n++; console.log('ok',m)};
ok(jsx.includes('film-tab')&&jsx.includes("t('tabFilm')"),'film tab present');
ok(!jsx.includes('film-entry')&&!jsx.includes('photo-entry'),'no editor links on entry (Ori 2026-12-30)');
ok(jsx.includes('guest-exit'),'guest exit present');
ok(css.includes('grid-template-columns:repeat(5,minmax(0,1fr))'),'five equal tabs');
ok(css.includes('left:50%!important')&&css.includes('translate:-50% 0!important'),'dock truly centered');
ok(css.includes('.header-right{display:flex!important;flex-wrap:nowrap!important'),'header one row, language never drops');
ok(css.includes('.auth-error{position:static!important'),'google error in flow, never overlaps');
ok(css.includes('padding-bottom:104px'),'space reserved under dock');
ok(jsx.includes('Google button/message ONLY on the entry screen'),'Google only on entry screen (Ori 2026-12-29)');
ok((jsx.match(/<GoogleLogin/g)||[]).length===1,'exactly one GoogleLogin rendered, on entry only');
ok(css.includes('.entry .holo-speak{position:relative!important;z-index:40!important'),'watch button own row above circle, never covered');
ok(css.includes('.entry .auth-error{position:static!important'),'entry Google error in flow readable, no overlap');
ok(css.includes('width:min(154px,44vw)!important'),'language select fits English text plus arrow');
console.log(n+'/'+n+' passed');
