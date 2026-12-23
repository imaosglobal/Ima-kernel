import assert from 'node:assert';
import * as C from '../src/imaChatStandard.js';
import { readFileSync } from 'node:fs';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const mem = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) }; };

// strings completeness 5 langs + declared fallback
for (const lang of C.FULL_CHAT_LANGS) {
  const { strings, full } = C.chatStrings(lang);
  ok(full, lang + ' full');
  for (const k of C.CHAT_STRING_KEYS) ok(strings[k] && strings[k].length > 1, lang + '.' + k);
}
const fb = C.chatStrings('sw'); ok(!fb.full && fb.fallbackDeclared && fb.strings.fallbackNote, 'fallback declared');
// maternal warmth in hard messages
ok(C.chatStrings('he').strings.offline.includes('שמרתי'), 'he offline warm');
ok(C.chatStrings('he').strings.attachGate.includes('בכנות'), 'he attach honest');
ok(C.chatStrings('en').strings.errorRetry.includes('not your fault'), 'en error warm');

// RTL detection
ok(C.detectDir('שלום אמא') === 'rtl', 'he rtl');
ok(C.detectDir('hello ima') === 'ltr', 'en ltr');
ok(C.detectDir('مرحبا') === 'rtl', 'ar rtl');
ok(C.detectDir('123') === 'auto', 'digits auto');
ok(C.detectDir('שלום hello world this is english') === 'ltr', 'mixed majority');

// markdown safe
const md = C.parseMarkdown('# כותרת\nטקסט **מודגש** ו*נטוי* ו`קוד`\n- אחד\n- שניים\n```\nconst x=1;\n```\n[קישור](https://example.com) <script>alert(1)</script>');
ok(md[0].type === 'heading', 'heading');
ok(md[1].spans.some(s => s.t === 'bold'), 'bold');
ok(md[1].spans.some(s => s.t === 'italic'), 'italic');
ok(md[1].spans.some(s => s.t === 'code'), 'inline code');
ok(md.some(b => b.type === 'list' && b.items.length === 2), 'list');
ok(md.some(b => b.type === 'code' && b.text.includes('const x')), 'code block');
ok(JSON.stringify(md).includes('"t":"link"'), 'https link');
ok(!JSON.stringify(C.parseMarkdown('[x](javascript:alert(1))')).includes('"t":"link"'), 'no js link');
ok(JSON.stringify(md).includes('<script>'), 'html stays text token, rendered as text');

// reveal state machine
let st = { text: 'x'.repeat(200), shown: 0, startedAt: 1000, charsPerSecond: 100, done: false };
st = C.revealStep(st, 1500); ok(st.shown >= 50 && !st.done, 'reveal progresses');
st = C.revealStep(st, 100000); ok(st.done && st.shown === 200, 'reveal completes');
ok(C.revealStep(st, 200000) === st, 'reveal done stable');

// character state sync
ok(C.characterStateFor({ busy: true }) === 'thinking', 'busy thinking');
ok(C.characterStateFor({ listening: true }) === 'listening', 'listening');
ok(C.characterStateFor({ revealing: true }) === 'speaking', 'revealing speaking');
ok(C.characterStateFor({ error: true, busy: true }) === 'uncertain', 'error first');
ok(C.characterStateFor({}) === 'idle', 'idle');
ok(C.moodFor('מזל טוב!') === 'celebration', 'celebration mood');
ok(C.moodFor('קשה לי היום') === 'comfort', 'comfort mood');
ok(C.moodFor('שלום') === 'warm', 'warm mood');

// greeting + suggestions + memory moment
ok(C.greetingKey(8) === 'morning' && C.greetingKey(14) === 'afternoon' && C.greetingKey(19) === 'evening' && C.greetingKey(2) === 'night', 'greeting hours');
ok(C.suggestedFollowUps('x', 'he').length === 3, 'followups he');
ok(C.detectMemoryMoment('זכרי שאני אוהב תה'), 'memory moment he');
ok(!C.detectMemoryMoment('מה השעה'), 'no memory moment');

// history CRUD/search/export
const s1 = mem();
const conv = C.newConversation([{ role: 'user', text: 'שלום אמא' }, { role: 'ima', text: 'שלום, אני כאן' }]);
ok(conv.title.includes('שלום'), 'title from first user');
C.saveConversation(s1, conv);
ok(C.loadHistory(s1).length === 1, 'history save');
C.saveConversation(s1, conv); ok(C.loadHistory(s1).length === 1, 'history dedupe');
C.renameConversation(s1, conv.id, 'שיחת בוקר');
ok(C.loadHistory(s1)[0].title === 'שיחת בוקר', 'rename');
ok(C.searchConversations(C.loadHistory(s1), 'בוקר').length === 1, 'search title');
ok(C.searchConversations(C.loadHistory(s1), 'אני כאן').length === 1, 'search body');
ok(C.searchConversations(C.loadHistory(s1), 'xyz').length === 0, 'search miss');
ok(C.exportConversation(C.loadHistory(s1)[0], 'md').includes('אמא / IMA'), 'export md');
ok(JSON.parse(C.exportConversation(conv, 'json')).id === conv.id, 'export json');
C.deleteConversation(s1, conv.id); ok(C.loadHistory(s1).length === 0, 'delete');

// offline queue + reactions
const s2 = mem();
C.enqueueOffline(s2, 'הודעה'); C.enqueueOffline(s2, 'עוד אחת');
ok(C.loadQueue(s2).length === 2, 'queue');
C.clearQueue(s2); ok(C.loadQueue(s2).length === 0, 'queue clear');
let r = C.toggleReaction(s2, 'k1'); ok(r.k1 === 'thanks', 'react on');
r = C.toggleReaction(s2, 'k1'); ok(!r.k1, 'react off');

// timestamps + read state
ok(C.formatTime(Date.now(), 'he').length >= 4, 'time format');
ok(C.formatTime(null, 'he') === '', 'no time');
const msgs = [{ role: 'user', text: 'a' }, { role: 'ima', text: 'b' }, { role: 'user', text: 'c' }];
ok(C.readState(msgs, 0) === 'answered' && C.readState(msgs, 2) === 'sent' && C.readState(msgs, 1) === null, 'read state');

// contrast AA
ok(C.contrastRatio(C.CHAT_COLORS.imaText, C.CHAT_COLORS.imaBg) >= 4.5, 'ima bubble AA');
ok(C.contrastRatio(C.CHAT_COLORS.userText, C.CHAT_COLORS.userBg) >= 4.5, 'user bubble AA');
ok(C.contrastRatio(C.CHAT_COLORS.meta, C.CHAT_COLORS.bg) >= 4.5, 'meta AA');
ok(C.contrastRatio('#ffd9a0', '#ffffff') < 2, 'old yellow fails (regression guard)');

// component + css wiring assertions
const jsx = readFileSync(new URL('../src/ImaChatStandard.jsx', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/chat-standard.css', import.meta.url), 'utf8');
const pub = readFileSync(new URL('../src/PublicApp.jsx', import.meta.url), 'utf8');
for (const needle of ['ImaAvatar', 'aria-live="polite"', 'renderCard', 'speakText', 'ima-typing', 'detectMemoryMoment', 'enqueueOffline', 'Ctrl+K'.slice(0, 0) || 'ctrlKey', 'ima-scroll-down', 'attachGate'])
  ok(jsx.includes(needle), 'jsx has ' + needle);
for (const w of ['360px', '390px', '430px']) ok(css.includes(w), 'css width ' + w);
ok(css.includes('min-height:44px'), 'touch targets');
ok(css.includes('prefers-reduced-motion'), 'reduced motion');
ok(pub.includes('ImaChatStandard') && pub.includes('characterState={imaState}'), 'PublicApp wired');
ok(pub.includes('ts:Date.now()'), 'timestamps wired');
ok(!pub.includes('presence-chat-card"><div className="messages"'), 'old chat surface replaced once');

console.log(`chat-standard: ${n}/${n} passed`);
