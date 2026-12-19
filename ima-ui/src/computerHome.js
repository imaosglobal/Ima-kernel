// IMA Computer home — local-first workspace (parity slice, 2026-12-19).
// Notes, tasks, documents and reminders live on the person's device
// (localStorage), exportable and deletable by them. No server copy,
// no tracking. Server-side ima_workspace.py remains the consent model;
// this is the surface a person actually touches, like Muse's workspace.
export const WORKSPACE_KEY = 'ima-computer-workspace-v1';
export const KINDS = ['note', 'task', 'document', 'reminder'];

const STRINGS = {
  he: { tab: 'המחשב שלי', title: 'המחשב של אמא', sub: 'הערות, משימות, מסמכים ותזכורות — שלך, במכשיר שלך.', note: 'הערה', task: 'משימה', document: 'מסמך', reminder: 'תזכורת', add: 'הוספה', placeholder: 'כתבו כאן…', due: 'מתי', done: 'בוצע', remove: 'מחיקה', export: 'ייצוא הכול', clear: 'מחיקת הכול', empty: 'עוד ריק כאן. הוסיפו את הדבר הראשון.', proactive: 'אמא שמה לב', proactiveDue: 'יש תזכורות שהגיע זמנן', proactiveTasks: 'משימות פתוחות מחכות', proactiveEmpty: 'התחילו בהערה או משימה אחת — אמא תלווה מכאן.', quickNote: 'הערה מהירה', quickTask: 'משימה להיום', quickDoc: 'מסמך חדש', quickReminder: 'תזכורת למחר', localNote: 'נשמר רק במכשיר הזה. אפשר לייצא או למחוק הכול בכל רגע.' },
  en: { tab: 'My computer', title: "IMA's computer", sub: 'Notes, tasks, documents and reminders — yours, on your device.', note: 'Note', task: 'Task', document: 'Document', reminder: 'Reminder', add: 'Add', placeholder: 'Write here…', due: 'When', done: 'Done', remove: 'Delete', export: 'Export all', clear: 'Delete all', empty: 'Still empty here. Add the first thing.', proactive: 'IMA noticed', proactiveDue: 'Some reminders are due', proactiveTasks: 'Open tasks are waiting', proactiveEmpty: 'Start with one note or task — IMA will accompany from there.', quickNote: 'Quick note', quickTask: 'Task for today', quickDoc: 'New document', quickReminder: 'Reminder for tomorrow', localNote: 'Saved only on this device. Export or delete everything anytime.' },
  ar: { tab: 'حاسوبي', title: 'حاسوب أمي', sub: 'ملاحظات ومهام ومستندات وتذكيرات — لك، على جهازك.', note: 'ملاحظة', task: 'مهمة', document: 'مستند', reminder: 'تذكير', add: 'إضافة', placeholder: 'اكتب هنا…', due: 'متى', done: 'تم', remove: 'حذف', export: 'تصدير الكل', clear: 'حذف الكل', empty: 'ما زال فارغًا. أضف أول شيء.', proactive: 'لاحظت أمي', proactiveDue: 'بعض التذكيرات حان وقتها', proactiveTasks: 'مهام مفتوحة تنتظر', proactiveEmpty: 'ابدأ بملاحظة أو مهمة واحدة.', quickNote: 'ملاحظة سريعة', quickTask: 'مهمة اليوم', quickDoc: 'مستند جديد', quickReminder: 'تذكير لغدًا', localNote: 'يُحفظ على هذا الجهاز فقط.' },
  es: { tab: 'Mi computadora', title: 'La computadora de IMA', sub: 'Notas, tareas, documentos y recordatorios — tuyos, en tu dispositivo.', note: 'Nota', task: 'Tarea', document: 'Documento', reminder: 'Recordatorio', add: 'Añadir', placeholder: 'Escribe aquí…', due: 'Cuándo', done: 'Hecho', remove: 'Borrar', export: 'Exportar todo', clear: 'Borrar todo', empty: 'Aún vacío. Añade lo primero.', proactive: 'IMA notó', proactiveDue: 'Algunos recordatorios vencieron', proactiveTasks: 'Tareas abiertas esperan', proactiveEmpty: 'Empieza con una nota o tarea.', quickNote: 'Nota rápida', quickTask: 'Tarea de hoy', quickDoc: 'Documento nuevo', quickReminder: 'Recordatorio para mañana', localNote: 'Guardado solo en este dispositivo.' },
  fr: { tab: 'Mon ordinateur', title: "L'ordinateur d'IMA", sub: 'Notes, tâches, documents et rappels — à vous, sur votre appareil.', note: 'Note', task: 'Tâche', document: 'Document', reminder: 'Rappel', add: 'Ajouter', placeholder: 'Écrivez ici…', due: 'Quand', done: 'Fait', remove: 'Supprimer', export: 'Tout exporter', clear: 'Tout supprimer', empty: 'Encore vide. Ajoutez la première chose.', proactive: 'IMA a remarqué', proactiveDue: 'Des rappels sont dus', proactiveTasks: 'Des tâches ouvertes attendent', proactiveEmpty: 'Commencez par une note ou une tâche.', quickNote: 'Note rapide', quickTask: "Tâche d'aujourd'hui", quickDoc: 'Nouveau document', quickReminder: 'Rappel pour demain', localNote: 'Enregistré uniquement sur cet appareil.' },
};
// Remaining 20 UI languages fall back to English for this slice until
// their packs land; never silently to Hebrew (global mandate).
export function computerStrings(lang) { return STRINGS[lang] || STRINGS.en; }

export function loadWorkspace(storage) {
  try {
    const raw = storage?.getItem(WORKSPACE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(i => i && KINDS.includes(i.kind)) : [];
  } catch { return []; }
}
export function saveWorkspace(storage, items) {
  try { storage?.setItem(WORKSPACE_KEY, JSON.stringify(items)); } catch { /* full/blocked storage: keep in-memory */ }
  return items;
}
export function createItem(kind, text, due = null, now = new Date()) {
  const clean = String(text || '').trim().slice(0, 4000);
  if (!KINDS.includes(kind) || !clean) return null;
  return { id: `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`, kind, text: clean, due: due || null, done: false, createdAt: now.toISOString() };
}
export function dueReminders(items, now = new Date()) {
  return items.filter(i => i.kind === 'reminder' && !i.done && i.due && new Date(i.due) <= now);
}
export function openTasks(items) { return items.filter(i => i.kind === 'task' && !i.done); }
export function proactiveKind(items, now = new Date()) {
  if (dueReminders(items, now).length) return 'due';
  if (openTasks(items).length) return 'tasks';
  if (!items.length) return 'empty';
  return null;
}
export function exportWorkspace(items) {
  return JSON.stringify({ exportedAt: new Date().toISOString(), source: 'ima-computer-home', items }, null, 2);
}
