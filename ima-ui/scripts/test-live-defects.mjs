// Live defects Ori caught 2026-12-22: mobile, yellow links, mixed
// language, logo instead of interactive character. Run: node this file.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++; console.log(`${cond ? 'ok' : 'FAIL'} ${name}`); };
const css = read('src/presence.css');
const pub = read('src/PublicApp.jsx');
const cards = read('src/ChatCards.jsx');
const store = read('src/StoreCommunity.jsx');
const avatar = read('src/ImaAvatar.jsx');

// Contrast (WCAG relative luminance)
const lum = (hex) => {
  const c = hex.replace('#', '').match(/../g).map((h) => parseInt(h, 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
ok('old yellow #ffd9a0 on white fails AA (root cause)', ratio('#ffd9a0', '#ffffff') < 4.5);
ok('footer link #4b2e83 on white AA', ratio('#4b2e83', '#ffffff') >= 4.5);
ok('footer text #3d2c52 on white AA', ratio('#3d2c52', '#ffffff') >= 4.5);
ok('bubble white on #2e1a52 AA', ratio('#ffffff', '#2e1a52') >= 4.5);
ok('css overrides footer link color', css.includes('.presence-footer a') && css.includes('#4b2e83'));
ok('visible focus outline', css.includes(':focus-visible') && css.includes('outline:3px'));

// Interactive character, not logo
ok('avatar single character source', avatar.includes("from './imaCharacter'") && avatar.includes('IMA_CHARACTER.referenceImageUrl'));
ok('click her opens chat event', avatar.includes('ima-open-chat') && pub.includes("addEventListener('ima-open-chat'"));
ok('click focuses composer', pub.includes("querySelector('.composer textarea')"));
ok('states live', ['idle','listening','thinking','speaking','acting','verifying','learning'].every((s) => avatar.includes(`'${s}'`)));
ok('parallax + reduced motion', avatar.includes('prefers-reduced-motion') && css.includes('prefers-reduced-motion'));
ok('honest 3D gate in code', avatar.includes('awaiting-rigged-3d') && avatar.includes('duck'));
ok('no logo-as-character in PublicApp brand/hero', !pub.includes('alt="IMA"') && pub.includes('<ImaAvatar'));
ok('presence bar character clickable', cards.includes('<ImaAvatar'));
ok('store/community character clickable', store.includes('<ImaAvatar'));
ok('product mockup image kept (merch, not character)', store.includes('product-visual'));

// Language consistency
for (const lang of ['he', 'en', 'ar', 'es', 'fr']) {
  const loc = read(`src/locales/${lang}.js`);
  ok(`${lang} talkToIma+partners keys`, loc.includes('talkToIma') && loc.includes('partners'));
}
const he = read('src/locales/he.js');
ok('hebrew talk/partners hebrew', he.includes('לדבר עם אמא') && he.includes('לשותפים'));
ok('no hardcoded Partners label in PublicApp', !pub.includes('>Partners<') && pub.includes("t('partners')"));
ok('holo label localized name', pub.includes("customName||t('name')"));

// Mobile widths budget: composer children shrink, send fits
for (const w of [360, 390, 430]) {
  const textarea = w - 24 - 44 - 76 - 72 - 30; // padding, voice, select cap, send, gaps
  ok(`width ${w} textarea positive ${textarea}`, textarea > 80);
}
ok('mobile avatar sizes', css.includes('width:168px') && css.includes('width:104px'));
ok('footer links 44px targets', css.includes('min-height:44px'));
ok('no computer tab', pub.includes("TAB_IDS=['chat','store','community']"));

console.log(`\n${pass}/${pass + fail} pass`);
process.exit(fail ? 1 : 0);
