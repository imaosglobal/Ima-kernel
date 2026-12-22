// Chat-operated computer + site + language tests (Ori, 2026-12-22).
// Run: node ima-ui/scripts/test-chat-computer.mjs
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import {
  parseChatCommand, executeChatCommand, proactiveChatCard,
  chatComputerStrings, CHAT_COMPUTER_LANGS, WORKSPACE_KEY,
} from '../src/chatComputer.js';
import { VOICE, VOICE_LANGS, plainLanguageCheck, warmthTruthCheck, translationCompleteness } from '../src/imaVoice.js';

let passed = 0;
function check(name, fn) { fn(); passed += 1; console.log('ok -', name); }
function memStorage(seed = {}) {
  const map = new Map(Object.entries(seed));
  return { getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, v), map };
}
const now = new Date('2026-12-22T10:00:00');

// Parser he/en
check('he note', () => assert.deepEqual(parseChatCommand('הערה: לקנות חלב', now), { action: 'add', kind: 'note', text: 'לקנות חלב' }));
check('en task', () => assert.equal(parseChatCommand('task: call mom', now).kind, 'task'));
check('he reminder tomorrow', () => { const c = parseChatCommand('תזכירי לי מחר להתקשר', now); assert.equal(c.kind, 'reminder'); assert.equal(c.due.getDate(), 23); assert.match(c.text, /להתקשר/); });
check('en reminder in an hour', () => { const c = parseChatCommand('remind me in an hour to stretch', now); assert.equal(c.due.getHours(), 11); });
check('he document', () => assert.equal(parseChatCommand('צרי מסמך רעיונות', now).kind, 'document'));
check('he list today', () => assert.equal(parseChatCommand('מה יש לי היום', now).filter, 'today'));
check('en my tasks', () => assert.equal(parseChatCommand('my tasks', now).filter, 'task'));
check('he complete', () => assert.equal(parseChatCommand('בוצע: להתקשר', now).action, 'complete'));
check('export', () => assert.equal(parseChatCommand('ייצוא', now).action, 'export'));
check('delete-all asks first', () => assert.equal(parseChatCommand('מחקי הכול', now).action, 'delete-all'));
check('shop he', () => assert.equal(parseChatCommand('החנות', now).action, 'shop'));
check('order mug he', () => assert.equal(parseChatCommand('אני רוצה את הספל', now).productId, 'ima-mug'));
check('community en', () => assert.equal(parseChatCommand('community', now).action, 'community'));
check('navigate store', () => assert.equal(parseChatCommand('קחי אותי לחנות', now).place, 'store'));
check('explain privacy', () => assert.equal(parseChatCommand('פרטיות', now).topic, 'privacy'));
check('non-command falls to brain', () => assert.equal(parseChatCommand('מה שלומך היום?', now), null));

// Executor + storage compatibility with #239
check('same storage key as #239 tab', () => assert.equal(WORKSPACE_KEY, 'ima-computer-workspace-v1'));
check('add/list/complete roundtrip', () => {
  const st = memStorage();
  executeChatCommand(parseChatCommand('משימה: להתקשר לאמא', now), { storage: st, lang: 'he', now });
  const list = executeChatCommand(parseChatCommand('המשימות שלי', now), { storage: st, lang: 'he', now });
  assert.equal(list.card.items.length, 1);
  const done = executeChatCommand(parseChatCommand('בוצע: להתקשר', now), { storage: st, lang: 'he', now });
  assert.equal(done.card.items[0].done, true);
});
check('existing #239 data survives', () => {
  const seed = JSON.stringify([{ id: '1', kind: 'note', text: 'old note', due: null, done: false, createdAt: now.toISOString() }]);
  const st = memStorage({ [WORKSPACE_KEY]: seed });
  const list = executeChatCommand(parseChatCommand('ההערות שלי', now), { storage: st, lang: 'he', now });
  assert.equal(list.card.items[0].text, 'old note');
});
check('delete requires explicit confirmation', () => {
  const st = memStorage();
  executeChatCommand(parseChatCommand('הערה: x', now), { storage: st, lang: 'he', now });
  const ask = executeChatCommand(parseChatCommand('מחקי הכול', now), { storage: st, lang: 'he', now });
  assert.equal(ask.pendingDelete, true);
  const noConfirm = executeChatCommand(parseChatCommand('כן, מחקי', now), { storage: st, lang: 'he', now, pendingDelete: false });
  assert.ok(noConfirm.reply.length);
  const yes = executeChatCommand(parseChatCommand('כן, מחקי', now), { storage: st, lang: 'he', now, pendingDelete: true });
  assert.equal(JSON.parse(st.map.get(WORKSPACE_KEY)).length, 0);
  assert.ok(yes.reply.length);
});
check('export card carries data, no server copy in module', () => {
  const st = memStorage();
  const r = executeChatCommand(parseChatCommand('export', now), { storage: st, lang: 'en', now });
  assert.equal(r.card.type, 'export');
  const src = readFileSync(new URL('../src/chatComputer.js', import.meta.url), 'utf8');
  assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon/.test(src), 'chat computer must not talk to a server');
});
check('proactive card speaks first in chat', () => {
  const seed = JSON.stringify([{ id: '2', kind: 'reminder', text: 'מים', due: '2026-12-22T09:00:00', done: false, createdAt: now.toISOString() }]);
  const st = memStorage({ [WORKSPACE_KEY]: seed });
  const pro = proactiveChatCard(st, 'he', now);
  assert.equal(pro.card.items[0].text, 'מים');
});
check('strings complete he/en/ar/es/fr', () => {
  const keys = Object.keys(chatComputerStrings('he')).sort();
  for (const lang of CHAT_COMPUTER_LANGS) assert.deepEqual(Object.keys(chatComputerStrings(lang)).sort(), keys, lang);
});

// Anti-presentation QA on the site source
check('no computer tab, dock secondary, one Google button, deploy markers', () => {
  const app = readFileSync(new URL('../src/PublicApp.jsx', import.meta.url), 'utf8');
  assert.ok(!app.includes("tab==='computer'"), 'computer tab must be gone');
  assert.ok(!app.includes('ComputerHome'), 'computer tab component must not render');
  assert.ok(app.includes("const TAB_IDS=['chat','store','community']"));
  assert.equal((app.match(/entry-google-login/g) || []).length, 1, 'one entry Google button');
  assert.ok(app.includes('submitFeedback') && app.includes('canonical-public'), 'deploy-gate contract kept legitimately');
  assert.ok(!/campaign-strip|hero-google-login/.test(app), 'no brochure markers');
  assert.ok(app.includes('parseChatCommand') && app.includes('PresenceBar'), 'chat operates, presence across places');
});

// Language doctrine
check('one voice source complete he/en/ar/es/fr', () => {
  const keys = Object.keys(VOICE.he).sort();
  for (const lang of VOICE_LANGS) assert.deepEqual(Object.keys(VOICE[lang]).sort(), keys, lang);
});
check('hard messages warmth+truth he/en', () => {
  for (const lang of ['he', 'en']) {
    for (const kind of ['shopGate', 'deleteGate', 'notVerified', 'moneyGate']) {
      const r = warmthTruthCheck(VOICE[lang][kind], lang);
      assert.ok(r.warmth && r.truth, `${lang}.${kind} ${JSON.stringify(r)}`);
    }
  }
});
check('plain-language gate passes voice, fails jargon', () => {
  for (const lang of ['he', 'en']) {
    for (const [k, v] of Object.entries(VOICE[lang])) {
      assert.ok(plainLanguageCheck(v).ok, `${lang}.${k}: ${v}`);
    }
  }
  assert.equal(plainLanguageCheck('We leverage synergy to utilize functionality implementation configuration endpoint payload across the whole platform today now please.').ok, false);
});
check('translation completeness counted honestly', () => {
  const r = translationCompleteness({ stringsPerLanguage: { he: 100, ar: 100 }, fallbackStrings: { ar: 20 } });
  assert.equal(r.fullLanguages, 25);
  assert.equal(r.perLanguage.ar.percent, 80);
  assert.equal(r.perLanguage.ar.silentHebrewFallback, false);
});

console.log(`\n${passed} checks passed`);
