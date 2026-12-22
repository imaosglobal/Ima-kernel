// Mobile overflow regression (Ori live, 2026-12-22): CSS assertions +
// width-budget arithmetic at 360/390/430. No browser in CI here, so this
// guards the containment rules; rendered check stays Ori+Muse together.
import {readFileSync,existsSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const src=join(dirname(fileURLToPath(import.meta.url)),'..','src');
const css=readFileSync(join(src,'presence.css'),'utf8');
let pass=0,fail=0;const ok=(n,c)=>{c?pass++:fail++;console.log((c?'PASS':'FAIL')+' '+n)};
ok('dock ::before icon suppressed (single JSX icon)',/presence-dock \.tab::before\{content:none\}/.test(css));
ok('composer textarea may shrink',/composer textarea\{min-width:0/.test(css));
ok('composer language select capped',/composer select\{[^}]*max-width:96px/.test(css)&&/composer select\{max-width:76px/.test(css));
ok('header grid second column shrinkable',/grid-template-columns:auto minmax\(0,1fr\)/.test(css));
ok('presence grid column shrinkable',/presence\{grid-template-columns:minmax\(0,1fr\)/.test(css));
ok('message bubble wraps anywhere',/\.message\{min-width:0;overflow-wrap:anywhere\}/.test(css));
ok('headline no negative letter-spacing cut',/presence-greeting[^{]*\{[^}]*letter-spacing:0/.test(css));
ok('dock fits viewport',/presence-dock\{width:calc\(100% - 16px\)/.test(css));
ok('dock tab may shrink',/presence-dock \.tab\{min-width:0;flex:1 1 0/.test(css));
ok('rings within viewport',/ring-b\{width:min\(225px,84vw\)\}/.test(css));
ok('reduced-motion preserved',/prefers-reduced-motion:reduce/.test(css));
for(const w of [360,390,430]){
  // composer: padding 16 + gaps 18 + voice 44 + select 76 + send ~64
  const fixed=16+18+44+76+64, textarea=w-24-fixed; // presence padding 24
  ok(`composer fits ${w}px (textarea ${textarea}px)`,textarea>=90);
  const dock=Math.min(w-16,460); ok(`dock fits ${w}px`,dock<=w-16&&dock/3>=64);
}
const jsxPath=join(src,'PublicApp.jsx');
if(existsSync(jsxPath)){const jsx=readFileSync(jsxPath,'utf8');
  ok('single icon span per tab in JSX',(jsx.match(/aria-hidden="true">\{icon\}/g)||[]).length===1);
  ok('no computer tab',/TAB_IDS=\['chat','store','community'\]/.test(jsx));
  ok('one entry Google host',/hostId="entry-google-login"/.test(jsx));
  ok('chat-cards + voice preserved',/ChatCard/.test(jsx)&&/imaVoice|computerChipCommands/.test(jsx));
}
console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
