import React, { useEffect, useState } from 'react';
import { getMemoryConsent, setMemoryConsent, getLivingMemory, revokeLivingMemory, exportMemory, deleteMemory } from './services/imaChat';

// Living Memory place (Ori, 2026-12-20): personal memory with explicit
// consent, visible lineage, revoke/export/delete. Personal never publishes;
// shared/intergenerational need separate publish consent + validation.
const S = {
  he: { title: 'הזיכרון החי שלי', sub: 'מה שאני זוכרת עליך — רק בהסכמתך, עם מקור ושושלת. אישי לעולם לא מתפרסם.',
    on: 'הזיכרון פעיל בהסכמתך', off: 'הזיכרון כבוי — איני שומרת ואיני שולפת',
    enable: 'הפעלת זיכרון בהסכמה', disable: 'כיבוי וביטול הסכמה', empty: 'עדיין אין זיכרונות. ספרו לי בשיחה: "זכרי ש…"',
    revoke: 'ביטול', export: 'ייצוא הזיכרון', del: 'מחיקת הכול', deleted: 'נמחק.', err: 'לא הצלחתי כעת — נסו שוב.' },
  en: { title: 'My living memory', sub: 'What I remember about you — only with your consent, with source and lineage. Personal never publishes.',
    on: 'Memory is on, with your consent', off: 'Memory is off — I neither store nor retrieve',
    enable: 'Enable memory with consent', disable: 'Turn off and revoke consent', empty: 'No memories yet. Tell me in chat: "remember that…"',
    revoke: 'Revoke', export: 'Export memory', del: 'Delete everything', deleted: 'Deleted.', err: 'Could not do that now — please retry.' },
};

export function LivingMemory({ lang }) {
  const s = S[lang] || S.en;
  const [consent, setConsent] = useState(null);
  const [records, setRecords] = useState([]);
  const [note, setNote] = useState('');
  async function load() {
    try {
      const c = await getMemoryConsent(); setConsent(c.consent?.status || c.status);
      const l = await getLivingMemory(); setRecords(l.records || []);
    } catch { setNote(s.err); }
  }
  useEffect(() => {
    let alive = true;
    getMemoryConsent()
      .then(c => { if (alive) setConsent(c.consent?.status || c.status); })
      .catch(() => { if (alive) setNote(s.err); });
    getLivingMemory()
      .then(l => { if (alive) setRecords(l.records || []); })
      .catch(() => { if (alive) setNote(s.err); });
    return () => { alive = false; };
  }, [s.err]);
  const granted = consent === 'GRANTED';
  async function toggle() {
    try { await setMemoryConsent(granted ? 'DENIED' : 'GRANTED'); await load(); }
    catch { setNote(s.err); }
  }
  async function download() {
    try {
      const data = await exportMemory();
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      const a = document.createElement('a'); a.href = url; a.download = 'ima-living-memory.json'; a.click();
      URL.revokeObjectURL(url);
    } catch { setNote(s.err); }
  }
  return <section className="living-memory" aria-label={s.title}>
    <h2>{s.title}</h2><p>{s.sub}</p>
    <p role="status">{granted ? s.on : s.off}</p>
    <div className="computer-quick">
      <button type="button" onClick={toggle}>{granted ? s.disable : s.enable}</button>
      <button type="button" onClick={download}>{s.export}</button>
      <button type="button" onClick={async () => { try { await deleteMemory(); setRecords([]); setConsent('DENIED'); setNote(s.deleted); } catch { setNote(s.err); } }}>{s.del}</button>
    </div>
    {!records.length ? <p>{s.empty}</p> :
      <ul className="computer-items">{records.map(r => <li key={r.record_id}>
        <span className="computer-text">{r.claim}</span>
        <span className="computer-kind">{r.permissions?.scope} · {r.evidence_state}</span>
        <button type="button" onClick={async () => { try { const d = await revokeLivingMemory(r.record_id); setRecords(d.records || []); } catch { setNote(s.err); } }}>{s.revoke}</button>
      </li>)}</ul>}
    {note && <p role="alert">{note}</p>}
  </section>;
}
