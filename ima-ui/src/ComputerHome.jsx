import './computer.css';
import React, { useEffect, useState } from 'react';
import { KINDS, computerStrings, loadWorkspace, saveWorkspace, createItem, proactiveKind, exportWorkspace } from './computerHome';

// IMA Computer home: her workspace surface — notes, tasks, documents,
// scheduled reminders, one-tap options and a proactive card. Local-first.
export function ComputerHome({ lang }) {
  const s = computerStrings(lang);
  const [items, setItems] = useState(() => loadWorkspace(window.localStorage));
  const [kind, setKind] = useState('note');
  const [text, setText] = useState('');
  const [due, setDue] = useState('');
  useEffect(() => { saveWorkspace(window.localStorage, items); }, [items]);

  function add(k = kind, presetDue = due) {
    const item = createItem(k, text, k === 'reminder' && presetDue ? new Date(presetDue).toISOString() : null);
    if (!item) return;
    setItems(prev => [item, ...prev]); setText(''); setDue('');
  }
  function quick(k) {
    setKind(k);
    if (k === 'reminder') { const d = new Date(Date.now() + 86400000); setDue(d.toISOString().slice(0, 16)); }
    document.querySelector('.computer-input')?.focus();
  }
  function download() {
    const url = URL.createObjectURL(new Blob([exportWorkspace(items)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'ima-workspace.json'; a.click();
    URL.revokeObjectURL(url);
  }
  const proactive = proactiveKind(items);
  const proactiveText = proactive === 'due' ? s.proactiveDue : proactive === 'tasks' ? s.proactiveTasks : s.proactiveEmpty;

  return <section className="computer-home" aria-label={s.title}>
    <h2>{s.title}</h2><p className="computer-sub">{s.sub}</p>
    {proactive && <div className="computer-proactive" role="status"><b>{s.proactive}</b><span>{proactiveText}</span></div>}
    <div className="computer-quick" role="group" aria-label={s.title}>
      <button type="button" onClick={() => quick('note')}>{s.quickNote}</button>
      <button type="button" onClick={() => quick('task')}>{s.quickTask}</button>
      <button type="button" onClick={() => quick('document')}>{s.quickDoc}</button>
      <button type="button" onClick={() => quick('reminder')}>{s.quickReminder}</button>
    </div>
    <div className="computer-form">
      <select value={kind} onChange={e => setKind(e.target.value)} aria-label={s.title}>
        {KINDS.map(k => <option key={k} value={k}>{s[k]}</option>)}
      </select>
      <input className="computer-input" value={text} maxLength={4000} placeholder={s.placeholder}
        aria-label={s.placeholder} onChange={e => setText(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') add(); }} />
      {kind === 'reminder' && <input type="datetime-local" value={due} aria-label={s.due} onChange={e => setDue(e.target.value)} />}
      <button type="button" className="primary" disabled={!text.trim()} onClick={() => add()}>{s.add}</button>
    </div>
    {!items.length ? <p className="computer-empty">{s.empty}</p> :
      <ul className="computer-items">{items.map(i => <li key={i.id} className={i.done ? 'done' : ''}>
        <span className="computer-kind">{s[i.kind]}</span><span className="computer-text">{i.text}</span>
        {i.due && <time>{new Date(i.due).toLocaleString(lang)}</time>}
        {(i.kind === 'task' || i.kind === 'reminder') &&
          <button type="button" onClick={() => setItems(prev => prev.map(x => x.id === i.id ? { ...x, done: !x.done } : x))}>{s.done}</button>}
        <button type="button" onClick={() => setItems(prev => prev.filter(x => x.id !== i.id))}>{s.remove}</button>
      </li>)}</ul>}
    <div className="computer-foot">
      <button type="button" disabled={!items.length} onClick={download}>{s.export}</button>
      <button type="button" disabled={!items.length} onClick={() => setItems([])}>{s.clear}</button>
      <small>{s.localNote}</small>
    </div>
  </section>;
}
