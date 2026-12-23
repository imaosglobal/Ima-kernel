// IMA chat — industry standard, adapted to her character (Ori, 2026-12-22):
// "תעשה שהצט שלה גם יהיה כמקובל בתעשייה תמיד ומותאם גם אליה עצמה אל הדמות שלה"
// Mechanisms learned from ChatGPT/Claude/Gemini/WhatsApp/Telegram, provider-
// neutral, in her maternal voice. Pure logic, no React, fully testable.
// Honesty: her native brain answers in one response today, so "streaming"
// is a reveal pacing AFTER the real answer arrives; during real latency
// her character shows thinking. Never fake token streaming.

export const CHAT_HISTORY_KEY = 'ima-chat-history-v1';
export const CHAT_QUEUE_KEY = 'ima-chat-offline-queue-v1';
export const CHAT_REACTIONS_KEY = 'ima-chat-reactions-v1';
export const FULL_CHAT_LANGS = ['he', 'en', 'ar', 'es', 'fr'];

const S = {
  he: { newChat:'שיחה חדשה', history:'השיחות שלנו', search:'חיפוש בשיחות…', rename:'שינוי שם', delete:'מחיקה', exportChat:'ייצוא שיחה', copy:'העתקה', copied:'הועתק', regenerate:'לנסח מחדש', edit:'עריכה ושליחה מחדש', react:'תודה', speak:'להשמיע בקולה', stop:'עצירה', attach:'צירוף קובץ', attachGate:'אני רואה את הקובץ, אבל בכנות: עוד איני קוראת קבצים. הוא נשאר במכשיר ולא נשלח. אפשר להדביק את הטקסט כאן.', offline:'אין חיבור כרגע. שמרתי את ההודעה במכשיר, אשלח אותה כשהחיבור יחזור.', queued:'ממתינה לחיבור', scrollDown:'לסוף השיחה', typing:'אמא חושבת…', listening:'אמא מקשיבה…', speaking:'אמא מדברת…', suggestions:'אפשר גם:', followMore:'ספרי עוד', followExample:'תני דוגמה', followNext:'מה הצעד הבא?', memoryAsk:'רוצה שאזכור את זה? רק בהסכמה שלך, ואפשר למחוק תמיד.', memoryYes:'כן, זכרי', memoryNo:'לא עכשיו', fallbackNote:'השפה הזו עוד בתרגום אצלי, אז חלק מהכפתורים באנגלית בינתיים. השיחה עצמה בשפה שלך.', morning:'בוקר טוב', afternoon:'צהריים טובים', evening:'ערב טוב', night:'לילה טוב', codeCopy:'העתקת קוד', sent:'נשלחה', answered:'אמא ענתה', shortcuts:'קיצורים: Ctrl+K שיחה חדשה, / מעבר להודעה', errorRetry:'משהו לא עבד אצלי, וזה לא באשמתך. לנסות שוב?', retry:'נסי שוב', emptyHistory:'עוד אין שיחות שמורות. נתחיל אחת יחד?' },
  en: { newChat:'New chat', history:'Our conversations', search:'Search conversations…', rename:'Rename', delete:'Delete', exportChat:'Export chat', copy:'Copy', copied:'Copied', regenerate:'Regenerate', edit:'Edit and resend', react:'Thanks', speak:'Hear her voice', stop:'Stop', attach:'Attach a file', attachGate:'I see the file, and honestly: I cannot read files yet. It stays on your device and is not sent. You can paste its text here.', offline:'No connection right now. I saved your message on this device and will send it when the connection returns.', queued:'Waiting for connection', scrollDown:'To end of chat', typing:'IMA is thinking…', listening:'IMA is listening…', speaking:'IMA is speaking…', suggestions:'You can also:', followMore:'Tell me more', followExample:'Give an example', followNext:'What is the next step?', memoryAsk:'Shall I remember this? Only with your consent, and you can delete it any time.', memoryYes:'Yes, remember', memoryNo:'Not now', fallbackNote:'This language is still being translated in me, so some buttons are in English for now. The conversation itself is in your language.', morning:'Good morning', afternoon:'Good afternoon', evening:'Good evening', night:'Good night', codeCopy:'Copy code', sent:'Sent', answered:'IMA answered', shortcuts:'Shortcuts: Ctrl+K new chat, / jump to message', errorRetry:'Something did not work on my side, and it is not your fault. Try again?', retry:'Try again', emptyHistory:'No saved conversations yet. Shall we start one together?' },
  ar: { newChat:'محادثة جديدة', history:'محادثاتنا', search:'بحث في المحادثات…', rename:'إعادة تسمية', delete:'حذف', exportChat:'تصدير المحادثة', copy:'نسخ', copied:'تم النسخ', regenerate:'إعادة صياغة', edit:'تحرير وإعادة إرسال', react:'شكرًا', speak:'سماع صوتها', stop:'إيقاف', attach:'إرفاق ملف', attachGate:'أرى الملف، وبصراحة: لا أقرأ الملفات بعد. يبقى على جهازك ولا يُرسل. يمكنك لصق نصه هنا.', offline:'لا اتصال الآن. حفظت رسالتك على الجهاز وسأرسلها عند عودة الاتصال.', queued:'بانتظار الاتصال', scrollDown:'إلى نهاية المحادثة', typing:'أمّا تفكّر…', listening:'أمّا تُصغي…', speaking:'أمّا تتكلم…', suggestions:'يمكن أيضًا:', followMore:'أخبريني بالمزيد', followExample:'أعطيني مثالًا', followNext:'ما الخطوة التالية؟', memoryAsk:'هل أتذكّر هذا؟ فقط بموافقتك، ويمكنك الحذف دائمًا.', memoryYes:'نعم، تذكّري', memoryNo:'ليس الآن', fallbackNote:'هذه اللغة ما زالت قيد الترجمة عندي، فبعض الأزرار بالإنجليزية مؤقتًا. المحادثة نفسها بلغتك.', morning:'صباح الخير', afternoon:'نهارك سعيد', evening:'مساء الخير', night:'تصبح على خير', codeCopy:'نسخ الكود', sent:'أُرسلت', answered:'أجابت أمّا', shortcuts:'اختصارات: Ctrl+K محادثة جديدة، / إلى الرسالة', errorRetry:'شيء لم يعمل عندي، وليس خطأك. نحاول مجددًا؟', retry:'حاولي مجددًا', emptyHistory:'لا محادثات محفوظة بعد. نبدأ واحدة معًا؟' },
  es: { newChat:'Nueva conversación', history:'Nuestras conversaciones', search:'Buscar conversaciones…', rename:'Renombrar', delete:'Borrar', exportChat:'Exportar conversación', copy:'Copiar', copied:'Copiado', regenerate:'Reformular', edit:'Editar y reenviar', react:'Gracias', speak:'Escuchar su voz', stop:'Detener', attach:'Adjuntar archivo', attachGate:'Veo el archivo, y con honestidad: aún no leo archivos. Queda en tu dispositivo y no se envía. Puedes pegar su texto aquí.', offline:'Sin conexión ahora. Guardé tu mensaje en el dispositivo y lo enviaré cuando vuelva la conexión.', queued:'Esperando conexión', scrollDown:'Al final de la conversación', typing:'IMA está pensando…', listening:'IMA está escuchando…', speaking:'IMA está hablando…', suggestions:'También puedes:', followMore:'Cuéntame más', followExample:'Dame un ejemplo', followNext:'¿Cuál es el siguiente paso?', memoryAsk:'¿Recuerdo esto? Solo con tu consentimiento, y puedes borrarlo siempre.', memoryYes:'Sí, recuérdalo', memoryNo:'Ahora no', fallbackNote:'Este idioma aún se está traduciendo en mí, así que algunos botones están en inglés por ahora. La conversación es en tu idioma.', morning:'Buenos días', afternoon:'Buenas tardes', evening:'Buenas noches', night:'Que descanses', codeCopy:'Copiar código', sent:'Enviado', answered:'IMA respondió', shortcuts:'Atajos: Ctrl+K nueva conversación, / ir al mensaje', errorRetry:'Algo no funcionó de mi lado, y no es tu culpa. ¿Lo intentamos de nuevo?', retry:'Inténtalo de nuevo', emptyHistory:'Aún no hay conversaciones guardadas. ¿Empezamos una juntas?' },
  fr: { newChat:'Nouvelle conversation', history:'Nos conversations', search:'Rechercher…', rename:'Renommer', delete:'Supprimer', exportChat:'Exporter la conversation', copy:'Copier', copied:'Copié', regenerate:'Reformuler', edit:'Modifier et renvoyer', react:'Merci', speak:'Entendre sa voix', stop:'Arrêter', attach:'Joindre un fichier', attachGate:'Je vois le fichier, et honnêtement : je ne lis pas encore les fichiers. Il reste sur ton appareil et n’est pas envoyé. Tu peux coller son texte ici.', offline:'Pas de connexion pour le moment. J’ai gardé ton message sur l’appareil et je l’enverrai au retour de la connexion.', queued:'En attente de connexion', scrollDown:'À la fin de la conversation', typing:'IMA réfléchit…', listening:'IMA écoute…', speaking:'IMA parle…', suggestions:'Tu peux aussi :', followMore:'Dis-m’en plus', followExample:'Donne un exemple', followNext:'Quelle est la prochaine étape ?', memoryAsk:'Je retiens cela ? Seulement avec ton accord, et tu peux tout effacer.', memoryYes:'Oui, retiens', memoryNo:'Pas maintenant', fallbackNote:'Cette langue est encore en traduction chez moi, donc certains boutons sont en anglais pour l’instant. La conversation, elle, est dans ta langue.', morning:'Bonjour', afternoon:'Bon après-midi', evening:'Bonsoir', night:'Bonne nuit', codeCopy:'Copier le code', sent:'Envoyé', answered:'IMA a répondu', shortcuts:'Raccourcis : Ctrl+K nouvelle conversation, / aller au message', errorRetry:'Quelque chose n’a pas marché de mon côté, et ce n’est pas ta faute. On réessaie ?', retry:'Réessaie', emptyHistory:'Pas encore de conversations gardées. On en commence une ensemble ?' },
};
export function chatStrings(lang) {
  const full = FULL_CHAT_LANGS.includes(lang);
  return { strings: S[lang] || S.en, full, fallbackDeclared: !full };
}
export const CHAT_STRING_KEYS = Object.keys(S.en);

// --- direction per message (RTL/LTR auto-detect) ---
export function detectDir(text = '') {
  const rtl = (String(text).match(/[\u0590-\u08FF]/g) || []).length;
  const ltr = (String(text).match(/[A-Za-z]/g) || []).length;
  if (!rtl && !ltr) return 'auto';
  return rtl >= ltr ? 'rtl' : 'ltr';
}

// --- safe markdown tokens (never raw HTML) ---
export function parseMarkdown(text = '') {
  const blocks = [];
  const lines = String(text).split('\n');
  let code = null, list = null;
  const flushList = () => { if (list) { blocks.push({ type: 'list', items: list }); list = null; } };
  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      if (code) { blocks.push({ type: 'code', text: code.join('\n') }); code = null; }
      else { flushList(); code = []; }
      continue;
    }
    if (code) { code.push(line); continue; }
    const h = line.match(/^(#{1,3})\s+(.*)$/);
    if (h) { flushList(); blocks.push({ type: 'heading', level: h[1].length, spans: parseSpans(h[2]) }); continue; }
    const li = line.match(/^\s*(?:[-*]|\d+[.)])\s+(.*)$/);
    if (li) { (list ||= []).push(parseSpans(li[1])); continue; }
    flushList();
    if (line.trim()) blocks.push({ type: 'p', spans: parseSpans(line) });
  }
  if (code) blocks.push({ type: 'code', text: code.join('\n') });
  flushList();
  return blocks;
}
export function parseSpans(text = '') {
  const spans = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) spans.push({ t: 'text', v: text.slice(last, m.index) });
    const tok = m[0];
    if (tok.startsWith('**')) spans.push({ t: 'bold', v: tok.slice(2, -2) });
    else if (tok.startsWith('`')) spans.push({ t: 'code', v: tok.slice(1, -1) });
    else if (tok.startsWith('[')) { const mm = tok.match(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/); spans.push({ t: 'link', v: mm[1], href: mm[2] }); }
    else spans.push({ t: 'italic', v: tok.slice(1, -1) });
    last = m.index + tok.length;
  }
  if (last < text.length) spans.push({ t: 'text', v: text.slice(last) });
  return spans;
}

// --- reveal pacing state machine (honest: after real answer) ---
export function revealStep(state, now) {
  // state: {text, shown, startedAt, charsPerSecond, done}
  if (state.done) return state;
  const elapsed = Math.max(0, now - state.startedAt) / 1000;
  const shown = Math.min(state.text.length, Math.floor(elapsed * (state.charsPerSecond || 90)) + 1);
  return { ...state, shown, done: shown >= state.text.length };
}
export function characterStateFor({ busy, listening, revealing, error, celebrating, comforting } = {}) {
  if (error) return 'uncertain';
  if (listening) return 'listening';
  if (busy) return 'thinking';
  if (revealing) return 'speaking';
  if (celebrating) return 'acting';
  if (comforting) return 'listening';
  return 'idle';
}
export function moodFor(text = '') {
  const s = String(text).toLowerCase();
  if (/(מזל טוב|כל הכבוד|הצלח|congrat|bravo|félicitations|felicidades|مبروك)/.test(s)) return 'celebration';
  if (/(עצוב|קשה לי|בוכה|מפחד|sad|afraid|triste|triste|حزين)/.test(s)) return 'comfort';
  return 'warm';
}

// --- greeting by time + name ---
export function greetingKey(hour) {
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 22) return 'evening';
  return 'night';
}

// --- suggested follow-ups ---
export function suggestedFollowUps(lastImaText, lang) {
  const { strings } = chatStrings(lang);
  const base = [strings.followMore, strings.followExample, strings.followNext];
  if (!lastImaText) return base;
  return base.filter((v, i, a) => a.indexOf(v) === i).slice(0, 3);
}
export function detectMemoryMoment(userText = '') {
  return /(זכרי|תזכרי|remember (that|this)|recuerda|rappelle-toi|تذكّري)/i.test(String(userText));
}

// --- conversation history store (device-local, consent by design) ---
function readJson(storage, key, fallback) {
  try { const v = JSON.parse(storage.getItem(key) || 'null'); return v ?? fallback; } catch { return fallback; }
}
export function loadHistory(storage) {
  const list = readJson(storage, CHAT_HISTORY_KEY, []);
  return Array.isArray(list) ? list : [];
}
export function saveConversation(storage, conv) {
  const list = loadHistory(storage).filter(c => c.id !== conv.id);
  list.unshift({ ...conv, updatedAt: conv.updatedAt || Date.now() });
  const trimmed = list.slice(0, 100);
  try { storage.setItem(CHAT_HISTORY_KEY, JSON.stringify(trimmed)); } catch { /* best effort */ }
  return trimmed;
}
export function newConversation(messages = [], title = '') {
  const firstUser = messages.find(m => m.role === 'user');
  return {
    id: 'c-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
    title: title || (firstUser ? String(firstUser.text).slice(0, 48) : ''),
    createdAt: Date.now(), updatedAt: Date.now(),
    messages: messages.map(m => ({ role: m.role, text: m.text, ts: m.ts || null })),
  };
}
export function renameConversation(storage, id, title) {
  const list = loadHistory(storage).map(c => c.id === id ? { ...c, title: String(title).slice(0, 80) } : c);
  try { storage.setItem(CHAT_HISTORY_KEY, JSON.stringify(list)); } catch { /* best effort */ }
  return list;
}
export function deleteConversation(storage, id) {
  const list = loadHistory(storage).filter(c => c.id !== id);
  try { storage.setItem(CHAT_HISTORY_KEY, JSON.stringify(list)); } catch { /* best effort */ }
  return list;
}
export function searchConversations(list, query = '') {
  const q = String(query).trim().toLowerCase();
  if (!q) return list;
  return list.filter(c => (c.title || '').toLowerCase().includes(q)
    || c.messages.some(m => String(m.text).toLowerCase().includes(q)));
}
export function exportConversation(conv, format = 'md') {
  if (format === 'json') return JSON.stringify(conv, null, 2);
  const lines = ['# ' + (conv.title || 'IMA'), ''];
  for (const m of conv.messages) lines.push(`**${m.role === 'ima' ? 'אמא / IMA' : 'אני / Me'}:** ${m.text}`, '');
  return lines.join('\n');
}

// --- offline queue (honest: saved on device, sent on reconnect) ---
export function loadQueue(storage) { const q = readJson(storage, CHAT_QUEUE_KEY, []); return Array.isArray(q) ? q : []; }
export function enqueueOffline(storage, text) {
  const q = [...loadQueue(storage), { text: String(text), ts: Date.now() }].slice(-20);
  try { storage.setItem(CHAT_QUEUE_KEY, JSON.stringify(q)); } catch { /* best effort */ }
  return q;
}
export function clearQueue(storage) { try { storage.removeItem(CHAT_QUEUE_KEY); } catch { /* best effort */ } return []; }

// --- reactions (local only) ---
export function toggleReaction(storage, messageKey) {
  const map = readJson(storage, CHAT_REACTIONS_KEY, {});
  if (map[messageKey]) delete map[messageKey]; else map[messageKey] = 'thanks';
  try { storage.setItem(CHAT_REACTIONS_KEY, JSON.stringify(map)); } catch { /* best effort */ }
  return map;
}
export function loadReactions(storage) { return readJson(storage, CHAT_REACTIONS_KEY, {}); }

// --- timestamps + read state ---
export function formatTime(ts, lang) {
  if (!ts) return '';
  try { return new Intl.DateTimeFormat(lang || 'he', { hour: '2-digit', minute: '2-digit' }).format(new Date(ts)); }
  catch { return ''; }
}
export function readState(messages, index) {
  const m = messages[index];
  if (!m || m.role !== 'user') return null;
  return messages.slice(index + 1).some(x => x.role === 'ima') ? 'answered' : 'sent';
}

// --- contrast (WCAG AA) ---
export function contrastRatio(hexA, hexB) {
  const lum = hex => {
    const c = hex.replace('#', '');
    const rgb = [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16) / 255)
      .map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };
  const [a, b] = [lum(hexA), lum(hexB)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}
export const CHAT_COLORS = { imaText: '#2e1a52', imaBg: '#f3edff', userText: '#ffffff', userBg: '#4b2e83', meta: '#4a3a63', bg: '#ffffff' };
