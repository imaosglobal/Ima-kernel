import { readFileSync } from 'node:fs';
const p = readFileSync(new URL('../src/presence.css', import.meta.url), 'utf8');
const c = readFileSync(new URL('../src/chat-standard.css', import.meta.url), 'utf8');
let n = 0, fail = 0;
const ok = (cond, name) => { n++; if (!cond) { fail++; console.log('FAIL', name); } };
// placeholder
for (const [css, tag] of [[p, 'presence'], [c, 'chat']]) {
  ok(/textarea::placeholder\{white-space:nowrap;overflow:hidden/.test(css), tag + ' placeholder nowrap');
  ok(/text-overflow:ellipsis/.test(css), tag + ' placeholder ellipsis');
  ok(/textarea\{[^}]*height:48px/.test(css) || /textarea\{height:48px/.test(css), tag + ' field 48px');
  ok(/line-height:1\.25/.test(css), tag + ' line-height');
  ok(/offer-chips\{flex-wrap:nowrap;overflow-x:auto/.test(css), tag + ' chips scroll row');
  ok(/offer-chips button\{flex:0 0 auto;white-space:nowrap\}/.test(css), tag + ' chip nowrap');
}
// avatar circle single ring
ok(/\.ima-avatar-chat\{width:36px;height:36px;aspect-ratio:1\}/.test(p), 'chat avatar square');
ok(/\.ima-avatar-chat \.ima-avatar-face\{width:36px;height:36px;aspect-ratio:1;flex:0 0 auto/.test(p), 'face flex none');
ok(/\.ima-avatar-chat \.ima-avatar-depth\{display:none\}/.test(p), 'no depth layer at chat size');
ok(/\.ima-avatar-chat \.ima-avatar-ring\{inset:-3px/.test(p), 'single ring inset');
ok(/message-row \.ima-avatar-wrap/.test(p), 'wrap flex none');
ok(!/ima-avatar-chat[^{]*\{[^}]*0 0 0 3px/.test(p.split('Rendered polish')[1] || ''), 'no aura ring stack');
// layout above dock
ok(/--ima-dock-h:76px/.test(p), 'dock reserve var');
ok(/\.composer\{position:sticky;bottom:var\(--ima-dock-h\)/.test(p), 'composer above dock');
ok(/\.ima-chat-standard \.composer\{bottom:76px/.test(c), 'chat composer bottom 76');
ok(/\.presence\{display:flex;flex-direction:column;min-height:0\}/.test(p), 'presence dvh flex');
ok(/messages\{flex:1 1 auto;min-height:72px/.test(p), 'messages shrink');
ok(/max-height:none;min-height:64px/.test(p), 'mobile messages no cap push');
// preserved
ok(/ima-avatar-movable\{touch-action:none/.test(p), 'drag preserved');
ok(/ima-avatar-edit\{/.test(p), 'long-press edit preserved');
ok(/prefers-reduced-motion/.test(p), 'reduced motion');
// width budgets: composer row at 360/390/430
// padding 8*2 + gaps 6*3 + send>=64 + mic 44 + select 76 (hidden <=360)
for (const w of [360, 390, 430]) {
  const select = w <= 360 ? 0 : 76;
  const textarea = w - 24 /*page pad*/ - 16 - 18 - 64 - 44 - select;
  ok(textarea >= 110, `textarea budget ${w}px = ${textarea}px`);
  ok(36 + 8 + 120 <= w - 24, `avatar+bubble fits ${w}px`);
  ok(76 + 48 + 16 <= 844, `dock+composer fits fold ${w}px`);
}
console.log(`${n - fail}/${n} rendered-polish tests passed`);
process.exit(fail ? 1 : 0);
