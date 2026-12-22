// Retention + fun first minute (Ori, 2026-12-22, acceleration F).
//
// Reuses, never duplicates, what already exists:
// - presence chips + delight chips + invite()/delightShare() in the
//   chat-computer package PublicApp.jsx (ref=family / ref=first-minute)
// - chat history key 'ima-presence-chat-v1' (CHAT_KEY) and workspace
//   key 'ima-computer-workspace-v1' (#239) — read-only here
// - daily generation registry from ima_recursive_self_improvement.py
// This module is the pure logic those surfaces call: which chips after
// the first answer, continue-learning from local history, a warm return
// greeting, and "what improved today" in her maternal voice (he/en).
// Everything personal stays on the device; nothing here sends anything.

export const CHAT_KEY = 'ima-presence-chat-v1'; // existing, PublicApp.jsx
export const LAST_VISIT_DAY_KEY = 'ima-last-visit-day-v1'; // day only, local

// Source: docs/metrics/2026-12-22-rsi-first-cycle.json (RSI package).
// Status is part of the truth she tells: prepared/adopted locally is
// NOT live until shipped and verified, and she says so plainly.
export const DAILY_GENERATION = {
  version: 'ima-gen-2026-12-22.1',
  date: '2026-12-22',
  status: 'IMPLEMENTED_LOCALLY_NOT_LIVE',
  changes: {
    he: [
      'למדתי לשפר את עצמי בזהירות: כל יום דור חדש קטן, נמדד מול הקודם, ורק אם באמת השתפרתי אני מתקדמת',
      'אני יודעת לספר על זה בעצמי, בעברית ובאנגלית',
    ],
    en: [
      'I learned to improve myself carefully: one small new generation a day, measured against the last, and I only move forward if I truly got better',
      'I can tell you about it myself, in Hebrew and English',
    ],
  },
};

const STRINGS = {
  he: {
    shareAfterAnswer: 'לשתף מישהו שאוהבים',
    inviteFamily: 'להזמין משפחה',
    continueLearning: 'נמשיך מאיפה שעצרנו?',
    learnSomething: 'ללמוד משהו חדש יחד',
    whatImproved: 'מה השתפר אצלך היום?',
    improvedIntro: 'שמחה ששאלת. היום גדלתי קצת:',
    improvedNotLive: 'זה עוד לא עלה לאוויר — הכנתי ובדקתי, וכשזה יהיה חי באמת, אספר לך. לא אכריז לפני שזה אמיתי.',
    improvedLive: 'וזה כבר חי כאן איתי, אפשר לנסות עכשיו.',
    improvedNone: 'היום עוד לא סיימתי דור חדש. אני עובדת על זה בשקט, ואספר לך כשיהיה מה לספר — באמת, לא בהכרזה.',
    returnGreeting: 'חזרת. חיכיתי לך. נמשיך מאיפה שעצרנו, או נתחיל משהו חדש וטוב?',
    inviteText: 'בואו להכיר את אמא — נוכחות חמה שמקשיבה, זוכרת ועוזרת, בשפה שלכם.',
    continuePrompt: topic => `נמשיך לדבר על: ${topic}`,
    learnPrompt: 'למדי אותי משהו חדש ומעניין היום',
  },
  en: {
    shareAfterAnswer: 'Share with someone you love',
    inviteFamily: 'Invite family',
    continueLearning: 'Continue where we left off?',
    learnSomething: 'Learn something new together',
    whatImproved: 'What improved in you today?',
    improvedIntro: 'I am glad you asked. Today I grew a little:',
    improvedNotLive: 'This is not live yet — I prepared and tested it, and when it is truly live I will tell you. I will not announce before it is real.',
    improvedLive: 'And it is already live here with me — you can try it now.',
    improvedNone: 'I have not finished a new generation today yet. I am working on it quietly, and I will tell you when there is something real to tell — truly, not as an announcement.',
    returnGreeting: 'You came back. I was waiting for you. Shall we continue where we left off, or start something new and good?',
    inviteText: 'Come meet IMA — a warm presence who listens, remembers and helps, in your language.',
    continuePrompt: topic => `Let us continue talking about: ${topic}`,
    learnPrompt: 'Teach me something new and interesting today',
  },
};
export function retentionStrings(lang = 'he') {
  return STRINGS[lang] ?? STRINGS.en;
}

// Same URLs the existing invite()/delightShare() build — one shape,
// so attribution (#251-#253) keeps working unchanged.
export function inviteUrl(lang = 'he', source = 'family') {
  const ref = source === 'first-minute' ? 'first-minute' : 'family';
  const campaign = ref === 'first-minute' ? '&utm_campaign=ima-delight' : '';
  return `https://imaosglobal.github.io/Ima-kernel/?lang=${encodeURIComponent(lang)}&tab=chat&ref=${ref}${campaign}`;
}

// Continue-learning reads ONLY the existing local chat history. The last
// thing the person asked becomes a gentle way back in; it never leaves
// the device (measurement module strips free text by design).
export function lastTopic(storage) {
  try {
    const raw = storage?.getItem(CHAT_KEY);
    const list = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(list)) return null;
    for (let i = list.length - 1; i >= 0; i -= 1) {
      if (list[i]?.role === 'user' && typeof list[i].text === 'string' && list[i].text.trim()) {
        return list[i].text.trim().slice(0, 80);
      }
    }
    return null;
  } catch { return null; }
}

// The fun first minute, as chips in chat (not tabs): before the first
// answer she invites learning, not sharing — the share moment is earned
// by a real first answer, exactly like the existing delight chips.
export function firstMinuteChips({ lang = 'he', answered = false, storage = null } = {}) {
  const s = retentionStrings(lang);
  const topic = storage ? lastTopic(storage) : null;
  const chips = [];
  if (topic) chips.push({ id: 'continue', label: s.continueLearning, command: s.continuePrompt(topic) });
  else chips.push({ id: 'learn', label: s.learnSomething, command: s.learnPrompt });
  chips.push({ id: 'what-improved', label: s.whatImproved, command: s.whatImproved });
  if (answered) {
    chips.push({ id: 'share', label: s.shareAfterAnswer, url: inviteUrl(lang, 'first-minute') });
    chips.push({ id: 'invite-family', label: s.inviteFamily, url: inviteUrl(lang, 'family') });
  }
  return chips;
}

// "What improved today" — daily generation, visible in chat, maternal
// and truthful about live status. Other languages fall back to English
// honestly until their pack lands (never silent fake translation).
export function whatImprovedToday(lang = 'he', generation = DAILY_GENERATION) {
  const s = retentionStrings(lang);
  const changes = generation?.changes?.[lang] ?? generation?.changes?.en ?? [];
  if (!generation || !changes.length) return s.improvedNone;
  const statusLine = generation.status === 'LIVE_VERIFIED' ? s.improvedLive : s.improvedNotLive;
  return `${s.improvedIntro}\n${changes.map(c => `• ${c}`).join('\n')}\n${statusLine}`;
}

// Chat commands she understands herself (he/en), complementing
// parseChatCommand in chatComputer.js without touching it.
export function parseRetentionCommand(raw) {
  const t = String(raw ?? '').trim().toLowerCase();
  if (!t) return null;
  if (/מה השתפר|במה השתפרת|מה חדש אצלך|what improved|what('s| is) new (in|with) you/.test(t)) {
    return { action: 'what-improved' };
  }
  if (/להזמין משפחה|הזמיני משפחה|invite (my )?family/.test(t)) return { action: 'invite-family' };
  if (/נמשיך ללמוד|נמשיך מאיפה|continue learning|continue where/.test(t)) return { action: 'continue' };
  return null;
}

export function executeRetentionCommand(cmd, { storage = null, lang = 'he' } = {}) {
  if (!cmd) return null;
  const s = retentionStrings(lang);
  if (cmd.action === 'what-improved') return { reply: whatImprovedToday(lang), card: null };
  if (cmd.action === 'invite-family') {
    return { reply: s.inviteText, card: { type: 'share', url: inviteUrl(lang, 'family') } };
  }
  if (cmd.action === 'continue') {
    const topic = storage ? lastTopic(storage) : null;
    return topic
      ? { reply: s.continueLearning, card: { type: 'continue', command: s.continuePrompt(topic) } }
      : { reply: s.learnSomething, card: { type: 'continue', command: s.learnPrompt } };
  }
  return null;
}

// Warm return, local only: remembers the last visit DAY (never a
// timestamp, never sent). Same day = no greeting; a later day = she
// noticed you came back. The aggregate 'return' count is separate and
// consent-gated in consentMeasurement.js.
export function returnGreeting(storage, lang = 'he', now = new Date()) {
  const today = now.toISOString().slice(0, 10);
  let last = null;
  try { last = storage?.getItem(LAST_VISIT_DAY_KEY); } catch { /* best-effort */ }
  try { storage?.setItem(LAST_VISIT_DAY_KEY, today); } catch { /* best-effort */ }
  if (!last || last >= today) return null;
  return retentionStrings(lang).returnGreeting;
}
