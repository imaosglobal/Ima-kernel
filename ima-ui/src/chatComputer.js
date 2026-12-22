// Chat-operated IMA Computer + site (Ori, 2026-12-22):
// "במקום להציג לשונית מחשב אישי היא תפעיל אותו בשיחה בצט כמוך" and
// "אמא תהיה האתר שלה ולא רק הצגה שלה".
// She operates her computer — and the whole site — inside the chat:
// notes, tasks, documents, reminders, shop, plaza, navigation, support.
// Deterministic local parser (Hebrew + English; other languages fall
// through to her native brain honestly). Same local-only storage as the
// #239 computer tab (WORKSPACE_KEY via computerHome.js): existing user
// data survives, no second store, no server copy, no tracking.
import {
  WORKSPACE_KEY, loadWorkspace, saveWorkspace, createItem,
  dueReminders, openTasks, exportWorkspace, computerStrings,
} from './computerHome.js';
import { hardMessage } from './imaVoice.js';

export { WORKSPACE_KEY };

const STRINGS = {
  he: {
    addedNote: 'רשמתי לך הערה. היא נשמרת רק במכשיר הזה.',
    addedTask: 'הוספתי משימה. אעקוב איתך עד שתסומן כבוצעה.',
    addedDocument: 'יצרתי מסמך חדש במחשב שלך אצלי.',
    addedReminder: 'קבעתי תזכורת. אופיע כאן בצ׳אט כשהזמן יגיע.',
    listToday: 'זה מה שיש לך אצלי היום:',
    listEmpty: 'עוד ריק כאן. אמרי לי "משימה: …" או "הערה: …" ואתחיל.',
    completed: 'סימנתי כבוצע. כל הכבוד.',
    completeMissing: 'לא מצאתי משימה פתוחה כזו. אמרי "המשימות שלי" ואראה לך.',
    exportReady: 'הנה כל מה ששמור אצלך — הקובץ יורד למכשיר שלך.',
    deleteAsk: 'למחוק את כל ההערות, המשימות, המסמכים והתזכורות מהמכשיר הזה? אי אפשר לשחזר. כתבי "כן, מחקי" לאישור.',
    deleted: 'מחקתי הכול מהמכשיר הזה.',
    deleteCancelled: 'ביטלתי. שום דבר לא נמחק.',
    shopIntro: 'אלה המוצרים שלי. המחירים במטבע שלך, וההזמנה כרגע היא רישום כוונה בלבד — בלי תשלום ובלי צ׳קאאוט מזויף, עד שהחנות תיפתח לתשלום.',
    orderAsk: 'אשמח לרשום כוונת הזמנה. בלי תשלום עכשיו — כשהחנות תיפתח, אעדכן אותך.',
    communityIntro: 'זו הכיכר שלנו. אפשר להצטרף, לשתף ולהזמין משפחה — הכול מכאן, בשיחה איתי.',
    navigate: 'בואי, עוברות יחד.',
    explainSupport: 'אני כאן לעזור. אפשר גם לכתוב לי משוב כאן בצ׳אט, או לפתוח את דף התמיכה.',
    explainFeedback: 'ספרי לי כאן מה לשפר — אשמור ואטפל. אפשר גם בטופס המשוב למטה.',
    explainCampaign: 'הקמפיין מספר עליי לעולם כדי שעוד אנשים ימצאו אותי. אפשר לפתוח אותו מכאן.',
    explainPartners: 'שותפים יכולים להטמיע אותי באתר, בבית ספר או בארגון. דף השותפים מסביר איך.',
    explainPrivacy: 'הפרטיות שלך קודם: המחשב שלך נשמר רק במכשיר, ואפשר לייצא או למחוק הכול בכל רגע. המדיניות המלאה בדף הפרטיות.',
    help: 'אפשר לבקש ממני כאן: "הערה: …", "משימה: …", "תזכירי לי מחר …", "צרי מסמך …", "מה יש לי היום", "החנות", "הקהילה", "ייצוא" או "מחקי הכול".',
    proactiveDue: 'שמתי לב — יש תזכורות שהגיע זמנן:',
    proactiveTasks: 'שמתי לב — משימות פתוחות מחכות לך:',
    confirmDelete: 'כן, מחקי הכול',
    cancel: 'ביטול',
    orderButton: 'רישום כוונת הזמנה',
    joinButton: 'הצטרפות לקהילה',
    shareButton: 'שיתוף והזמנת משפחה',
    openButton: 'פתיחה',
  },
  en: {
    addedNote: 'Noted. It stays only on this device.',
    addedTask: 'Task added. I will follow up with you until it is done.',
    addedDocument: 'Created a new document in your computer with me.',
    addedReminder: 'Reminder set. I will appear here in chat when it is due.',
    listToday: 'Here is what you have with me today:',
    listEmpty: 'Still empty here. Say "task: …" or "note: …" and I will start.',
    completed: 'Marked done. Well done.',
    completeMissing: 'I could not find an open task like that. Say "my tasks" and I will show you.',
    exportReady: 'Here is everything saved with you — the file downloads to your device.',
    deleteAsk: 'Delete all notes, tasks, documents and reminders from this device? This cannot be undone. Write "yes, delete" to confirm.',
    deleted: 'Deleted everything from this device.',
    deleteCancelled: 'Cancelled. Nothing was deleted.',
    shopIntro: 'These are my products. Prices are in your currency, and ordering is intent-only for now — no payment, no fake checkout, until the store opens for payment.',
    orderAsk: 'I can register an order intent. No payment now — when the store opens, I will let you know.',
    communityIntro: 'This is our plaza. You can join, share and invite family — all from here, talking with me.',
    navigate: 'Come, we move together.',
    explainSupport: 'I am here to help. You can also tell me feedback here in chat, or open the support page.',
    explainFeedback: 'Tell me here what to improve — I will keep it and act. The feedback form below works too.',
    explainCampaign: 'The campaign tells the world about me so more people find me. You can open it from here.',
    explainPartners: 'Partners can embed me in a site, school or organization. The partners page explains how.',
    explainPrivacy: 'Your privacy first: your computer stays only on your device, exportable and deletable anytime. Full policy on the privacy page.',
    help: 'Ask me here: "note: …", "task: …", "remind me tomorrow …", "create a document …", "what do I have today", "shop", "community", "export" or "delete everything".',
    proactiveDue: 'I noticed — some reminders are due:',
    proactiveTasks: 'I noticed — open tasks are waiting for you:',
    confirmDelete: 'Yes, delete everything',
    cancel: 'Cancel',
    orderButton: 'Register order intent',
    joinButton: 'Join the community',
    shareButton: 'Share / invite family',
    openButton: 'Open',
  },
  ar: {
    addedNote: 'سجلت ملاحظة. تبقى على هذا الجهاز فقط.',
    addedTask: 'أضفت مهمة. سأتابع معك حتى تتم.',
    addedDocument: 'أنشأت مستندًا جديدًا.',
    addedReminder: 'ضبطت تذكيرًا. سأظهر هنا في المحادثة عند وقته.',
    listToday: 'هذا ما لديك معي اليوم:',
    listEmpty: 'ما زال فارغًا. قل "مهمة: …" وسأبدأ.',
    completed: 'تم وضع علامة الإنجاز.',
    completeMissing: 'لم أجد مهمة مفتوحة كهذه.',
    exportReady: 'هذا كل ما هو محفوظ لديك.',
    deleteAsk: 'حذف كل شيء من هذا الجهاز؟ اكتب "نعم، احذف" للتأكيد.',
    deleted: 'حذفت كل شيء من هذا الجهاز.',
    deleteCancelled: 'ألغيت. لم يُحذف شيء.',
    shopIntro: 'هذه منتجاتي. الطلب حاليًا تسجيل نية فقط، دون دفع.',
    orderAsk: 'يمكنني تسجيل نية طلب، دون دفع الآن.',
    communityIntro: 'هذه ساحتنا. يمكنك الانضمام والمشاركة من هنا.',
    navigate: 'تعال، ننتقل معًا.',
    explainSupport: 'أنا هنا للمساعدة.',
    explainFeedback: 'أخبرني هنا بما يجب تحسينه.',
    explainCampaign: 'الحملة تعرّف العالم بي.',
    explainPartners: 'يمكن للشركاء تضميني في موقع أو مدرسة.',
    explainPrivacy: 'خصوصيتك أولًا: حاسوبك يبقى على جهازك فقط.',
    help: 'اطلب مني هنا: ملاحظة، مهمة، تذكير، مستند، متجر، مجتمع.',
    proactiveDue: 'لاحظت — بعض التذكيرات حان وقتها:',
    proactiveTasks: 'لاحظت — مهام مفتوحة تنتظرك:',
    confirmDelete: 'نعم، احذف الكل',
    cancel: 'إلغاء',
    orderButton: 'تسجيل نية طلب',
    joinButton: 'انضم للمجتمع',
    shareButton: 'مشاركة ودعوة العائلة',
    openButton: 'فتح',
  },
  es: {
    addedNote: 'Anotado. Queda solo en este dispositivo.',
    addedTask: 'Tarea añadida. Te acompañaré hasta completarla.',
    addedDocument: 'Creé un documento nuevo.',
    addedReminder: 'Recordatorio creado. Apareceré aquí cuando venza.',
    listToday: 'Esto es lo que tienes conmigo hoy:',
    listEmpty: 'Aún vacío. Di "tarea: …" y empiezo.',
    completed: 'Marcado como hecho.',
    completeMissing: 'No encontré una tarea abierta así.',
    exportReady: 'Aquí está todo lo guardado contigo.',
    deleteAsk: '¿Borrar todo de este dispositivo? Escribe "sí, borra" para confirmar.',
    deleted: 'Borré todo de este dispositivo.',
    deleteCancelled: 'Cancelado. No se borró nada.',
    shopIntro: 'Estos son mis productos. Pedir es solo registrar intención, sin pago por ahora.',
    orderAsk: 'Puedo registrar una intención de pedido, sin pago ahora.',
    communityIntro: 'Esta es nuestra plaza. Puedes unirte y compartir desde aquí.',
    navigate: 'Ven, nos movemos juntas.',
    explainSupport: 'Estoy aquí para ayudar.',
    explainFeedback: 'Cuéntame aquí qué mejorar.',
    explainCampaign: 'La campaña le cuenta al mundo sobre mí.',
    explainPartners: 'Los socios pueden integrarme en un sitio o escuela.',
    explainPrivacy: 'Tu privacidad primero: tu computadora queda solo en tu dispositivo.',
    help: 'Pídeme aquí: nota, tarea, recordatorio, documento, tienda, comunidad.',
    proactiveDue: 'Noté — algunos recordatorios vencieron:',
    proactiveTasks: 'Noté — tareas abiertas te esperan:',
    confirmDelete: 'Sí, borra todo',
    cancel: 'Cancelar',
    orderButton: 'Registrar intención de pedido',
    joinButton: 'Unirse a la comunidad',
    shareButton: 'Compartir / invitar familia',
    openButton: 'Abrir',
  },
  fr: {
    addedNote: 'Noté. Cela reste uniquement sur cet appareil.',
    addedTask: 'Tâche ajoutée. Je vous accompagnerai jusqu’à la fin.',
    addedDocument: 'Nouveau document créé.',
    addedReminder: 'Rappel créé. J’apparaîtrai ici à l’heure dite.',
    listToday: 'Voici ce que vous avez avec moi aujourd’hui :',
    listEmpty: 'Encore vide. Dites « tâche : … » et je commence.',
    completed: 'Marqué comme fait.',
    completeMissing: 'Je n’ai pas trouvé de tâche ouverte ainsi.',
    exportReady: 'Voici tout ce qui est enregistré chez vous.',
    deleteAsk: 'Tout supprimer de cet appareil ? Écrivez « oui, supprime » pour confirmer.',
    deleted: 'Tout est supprimé de cet appareil.',
    deleteCancelled: 'Annulé. Rien n’a été supprimé.',
    shopIntro: 'Voici mes produits. Commander, c’est enregistrer une intention, sans paiement pour l’instant.',
    orderAsk: 'Je peux enregistrer une intention de commande, sans paiement maintenant.',
    communityIntro: 'Voici notre place. Vous pouvez rejoindre et partager d’ici.',
    navigate: 'Venez, nous avançons ensemble.',
    explainSupport: 'Je suis là pour aider.',
    explainFeedback: 'Dites-moi ici quoi améliorer.',
    explainCampaign: 'La campagne parle de moi au monde.',
    explainPartners: 'Les partenaires peuvent m’intégrer à un site ou une école.',
    explainPrivacy: 'Votre vie privée d’abord : votre ordinateur reste sur votre appareil.',
    help: 'Demandez-moi ici : note, tâche, rappel, document, boutique, communauté.',
    proactiveDue: 'J’ai remarqué — des rappels sont dus :',
    proactiveTasks: 'J’ai remarqué — des tâches ouvertes vous attendent :',
    confirmDelete: 'Oui, tout supprimer',
    cancel: 'Annuler',
    orderButton: 'Enregistrer l’intention de commande',
    joinButton: 'Rejoindre la communauté',
    shareButton: 'Partager / inviter la famille',
    openButton: 'Ouvrir',
  },
};
// Remaining 20 UI languages fall back to English for chat-operation
// strings until their packs land; never silently to Hebrew.
export function chatComputerStrings(lang) { return STRINGS[lang] || STRINGS.en; }
export const CHAT_COMPUTER_LANGS = Object.keys(STRINGS);

const PRODUCT_KEYWORDS = [
  ['ima-kids-tee', ['חולצת ילדים', 'ילדים', 'kids tee', 'kids']],
  ['ima-tee', ['חולצה', 'טי שירט', 't-shirt', 'tee', 'shirt']],
  ['ima-hoodie', ['קפוצ׳ון', 'קפוצון', 'hoodie']],
  ['ima-mug', ['ספל', 'mug']],
  ['ima-tote', ['תיק', 'tote', 'bag']],
  ['ima-poster', ['פוסטר', 'poster']],
  ['ima-notebook', ['מחברת', 'notebook']],
];

function clean(text) { return String(text || '').trim().replace(/\s+/g, ' '); }
function stripPrefix(text, re) { return clean(text.replace(re, '')); }

function reminderDue(text, now) {
  const t = text.toLowerCase();
  const hourMatch = t.match(/(?:בעוד|in)\s+(\d+)\s*(?:שעות|שעה|hours?|hrs?)/);
  if (hourMatch) return new Date(now.getTime() + Number(hourMatch[1]) * 3600000);
  if (/בעוד שעה|in an hour|in 1 hour/.test(t)) return new Date(now.getTime() + 3600000);
  const minMatch = t.match(/(?:בעוד|in)\s+(\d+)\s*(?:דקות|דקה|minutes?|mins?)/);
  if (minMatch) return new Date(now.getTime() + Number(minMatch[1]) * 60000);
  if (/מחר|tomorrow/.test(t)) {
    const d = new Date(now); d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); return d;
  }
  if (/הערב|tonight|this evening/.test(t)) {
    const d = new Date(now); d.setHours(20, 0, 0, 0);
    if (d <= now) d.setDate(d.getDate() + 1);
    return d;
  }
  return null;
}

export function parseChatCommand(raw, now = new Date()) {
  const text = clean(raw);
  if (!text) return null;
  const t = text.toLowerCase();

  if (/^(כן,?\s*(מחקי|מחק|תמחקי)|yes,?\s*delete|אישור מחיקה)/.test(t)) return { action: 'confirm-delete' };
  if (/^(ביטול|לא,?\s*אל תמחקי|cancel|no,?\s*don'?t delete)$/.test(t)) return { action: 'cancel' };
  if (/(מחקי|מחק|תמחקי)\s+(את\s+)?הכול|delete everything|delete all/.test(t)) return { action: 'delete-all' };
  if (/^(ייצוא|ייצאי|לייצא|export|export all|ייצוא הכול)$/.test(t)) return { action: 'export' };

  let m = text.match(/^(?:הערה|רשמי|תרשמי|note|write down)[:\s]+(.+)$/i);
  if (m) return { action: 'add', kind: 'note', text: clean(m[1]) };
  m = text.match(/^(?:משימה|הוסיפי משימה|task|add task)[:\s]+(.+)$/i);
  if (m) return { action: 'add', kind: 'task', text: clean(m[1]) };
  m = text.match(/^(?:צרי|צור|פתחי|create|new)\s+(?:מסמך|document)[:\s]*(.*)$/i)
    || text.match(/^(?:מסמך|document)[:\s]+(.+)$/i);
  if (m) return { action: 'add', kind: 'document', text: clean(m[1]) || 'מסמך חדש' };
  m = text.match(/^(?:תזכירי לי|תזכיר לי|הזכירי לי|remind me)[:\s]+(.+)$/i);
  if (m) {
    const body = stripPrefix(m[1], /^(מחר|הערב|בעוד\s+\d+\s*(שעות|שעה|דקות)|בעוד שעה|tomorrow|tonight|in\s+\d+\s*(hours?|minutes?)|in an hour)\s*/i);
    return { action: 'add', kind: 'reminder', text: body || clean(m[1]), due: reminderDue(text, now) };
  }
  m = text.match(/^(?:סמני כבוצע|סיימתי|בוצע|complete|done|finish)[:\s]+(.+)$/i);
  if (m) return { action: 'complete', text: clean(m[1]) };

  if (/מה יש לי היום|מה במחשב|המחשב שלי|what do i have today|my computer|show my day/.test(t)) return { action: 'list', filter: 'today' };
  if (/המשימות שלי|my tasks/.test(t)) return { action: 'list', filter: 'task' };
  if (/ההערות שלי|my notes/.test(t)) return { action: 'list', filter: 'note' };
  if (/המסמכים שלי|my documents/.test(t)) return { action: 'list', filter: 'document' };
  if (/התזכורות שלי|my reminders/.test(t)) return { action: 'list', filter: 'reminder' };

  if (/(קחי אותי|עברי|פתחי|לכי|go to|open|take me to).*(חנות|שוק|market|shop|store)/.test(t)) return { action: 'navigate', place: 'store' };
  if (/(קחי אותי|עברי|פתחי|לכי|go to|open|take me to).*(קהילה|כיכר|plaza|community)/.test(t)) return { action: 'navigate', place: 'community' };
  if (/(קחי אותי|חזרי|go|back).*(הביתה|home|צ׳אט|chat)/.test(t)) return { action: 'navigate', place: 'chat' };

  const wantsOrder = /(להזמין|אני רוצה|אשמח ל|order|buy|i want)/.test(t);
  if (wantsOrder) {
    for (const [id, words] of PRODUCT_KEYWORDS) {
      if (words.some(w => t.includes(w))) return { action: 'order', productId: id };
    }
  }
  if (/חנות|מה את מוכרת|מוצרים|מחירים|shop|store|products|prices|what do you sell/.test(t)) return { action: 'shop' };
  if (/קהילה|להצטרף|לשתף|להזמין משפחה|community|join|share|invite family/.test(t)) return { action: 'community' };
  if (/תמיכה|עזרה|support|help me/.test(t)) return { action: 'explain', topic: 'support' };
  if (/משוב|feedback/.test(t)) return { action: 'explain', topic: 'feedback' };
  if (/קמפיין|campaign/.test(t)) return { action: 'explain', topic: 'campaign' };
  if (/שותפים|partners|embed/.test(t)) return { action: 'explain', topic: 'partners' };
  if (/פרטיות|privacy/.test(t)) return { action: 'explain', topic: 'privacy' };
  if (/מה את יודעת לעשות|מה אפשר לבקש|what can you do|computer help/.test(t)) return { action: 'help' };
  return null;
}

const EXPLAIN_HREF = {
  support: './support.html', feedback: null, campaign: null,
  partners: './partners.html', privacy: './privacy.html',
};

export function executeChatCommand(cmd, { storage, lang = 'he', now = new Date(), pendingDelete = false } = {}) {
  const s = chatComputerStrings(lang);
  if (!cmd) return null;
  const items = loadWorkspace(storage);

  if (cmd.action === 'add') {
    const item = createItem(cmd.kind, cmd.text, cmd.due ? cmd.due.toISOString() : null, now);
    if (!item) return { reply: s.help, card: null, pendingDelete };
    saveWorkspace(storage, [item, ...items]);
    const reply = { note: s.addedNote, task: s.addedTask, document: s.addedDocument, reminder: s.addedReminder }[cmd.kind];
    return { reply, card: { type: 'items', items: [item] }, pendingDelete };
  }
  if (cmd.action === 'list') {
    const shown = cmd.filter === 'today'
      ? [...dueReminders(items, now), ...openTasks(items),
         ...items.filter(i => i.kind === 'note' || i.kind === 'document').slice(0, 5)]
      : items.filter(i => i.kind === cmd.filter);
    return { reply: shown.length ? s.listToday : s.listEmpty, card: shown.length ? { type: 'items', items: shown } : null, pendingDelete };
  }
  if (cmd.action === 'complete') {
    const needle = cmd.text.toLowerCase();
    const target = items.find(i => !i.done && (i.kind === 'task' || i.kind === 'reminder')
      && i.text.toLowerCase().includes(needle));
    if (!target) return { reply: s.completeMissing, card: null, pendingDelete };
    saveWorkspace(storage, items.map(i => (i.id === target.id ? { ...i, done: true } : i)));
    return { reply: s.completed, card: { type: 'items', items: [{ ...target, done: true }] }, pendingDelete };
  }
  if (cmd.action === 'export') {
    return { reply: s.exportReady, card: { type: 'export', data: exportWorkspace(items) }, pendingDelete };
  }
  if (cmd.action === 'delete-all') {
    return { reply: hardMessage('deleteGate', lang), card: { type: 'confirm-delete' }, pendingDelete: true };
  }
  if (cmd.action === 'confirm-delete') {
    if (!pendingDelete) return { reply: s.deleteCancelled, card: null, pendingDelete: false };
    saveWorkspace(storage, []);
    return { reply: s.deleted, card: null, pendingDelete: false };
  }
  if (cmd.action === 'cancel') {
    return { reply: s.deleteCancelled, card: null, pendingDelete: false };
  }
  if (cmd.action === 'shop') return { reply: hardMessage('shopGate', lang), card: { type: 'shop' }, pendingDelete };
  if (cmd.action === 'order') return { reply: hardMessage('shopGate', lang), card: { type: 'order', productId: cmd.productId }, pendingDelete };
  if (cmd.action === 'community') return { reply: s.communityIntro, card: { type: 'community' }, pendingDelete };
  if (cmd.action === 'navigate') return { reply: s.navigate, card: null, place: cmd.place, pendingDelete };
  if (cmd.action === 'explain') {
    const reply = { support: s.explainSupport, feedback: s.explainFeedback, campaign: s.explainCampaign, partners: s.explainPartners, privacy: s.explainPrivacy }[cmd.topic];
    return { reply, card: { type: 'explain', topic: cmd.topic, href: EXPLAIN_HREF[cmd.topic] }, pendingDelete };
  }
  if (cmd.action === 'help') return { reply: s.help, card: null, pendingDelete };
  return null;
}

// She speaks first in chat when something needs the person (like Muse's
// proactive card, but inside the conversation, not a tab).
export function proactiveChatCard(storage, lang = 'he', now = new Date()) {
  const s = chatComputerStrings(lang);
  const items = loadWorkspace(storage);
  const due = dueReminders(items, now);
  if (due.length) return { reply: s.proactiveDue, card: { type: 'items', items: due } };
  const open = openTasks(items);
  if (open.length) return { reply: s.proactiveTasks, card: { type: 'items', items: open } };
  return null;
}

export function computerChipCommands(lang = 'he') {
  const s = computerStrings(lang);
  const c = chatComputerStrings(lang);
  return [
    { label: s.quickNote, command: lang === 'he' ? 'הערה: ' : 'note: ' },
    { label: s.quickTask, command: lang === 'he' ? 'משימה: ' : 'task: ' },
    { label: s.quickReminder, command: lang === 'he' ? 'תזכירי לי מחר ' : 'remind me tomorrow ' },
    { label: c.listToday.replace(/:$/, ''), command: lang === 'he' ? 'מה יש לי היום' : 'what do I have today' },
  ];
}
