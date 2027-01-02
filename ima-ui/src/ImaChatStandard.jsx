// IMA chat surface — industry standard, adapted to her character.
// Her avatar sits beside her messages with live state; bubbles come from
// her, not a generic bot. Computer cards render inline via renderCard.
// The hero character (drag / long-press size+rotation) stays untouched in
// PublicApp; this surface never blocks input or send.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import './chat-standard.css';
import { ImaAvatar } from './ImaAvatar';
import { speakText } from './voiceTranslate';
import {
  chatStrings, detectDir, parseMarkdown, revealStep, characterStateFor,
  moodFor, greetingKey, suggestedFollowUps, detectMemoryMoment,
  loadHistory, saveConversation, newConversation, renameConversation,
  deleteConversation, searchConversations, exportConversation,
  loadQueue, enqueueOffline, clearQueue, toggleReaction, loadReactions,
  formatTime, readState,
} from './imaChatStandard';

function Spans({ spans }) {
  return <>{spans.map((s, i) => s.t === 'bold' ? <strong key={i}>{s.v}</strong>
    : s.t === 'italic' ? <em key={i}>{s.v}</em>
    : s.t === 'code' ? <code key={i}>{s.v}</code>
    : s.t === 'link' ? <a key={i} href={s.href} target="_blank" rel="noreferrer">{s.v}</a>
    : <span key={i}>{s.v}</span>)}</>;
}
function Markdown({ text, copyLabel, copiedLabel }) {
  const blocks = useMemo(() => parseMarkdown(text), [text]);
  const [copied, setCopied] = useState(false);
  return <div className="ima-md">{blocks.map((b, i) => b.type === 'code'
    ? <div key={i} className="ima-code"><button type="button" className="ima-msg-action"
        onClick={() => { navigator.clipboard?.writeText(b.text); setCopied(true); }}>{copied ? copiedLabel : copyLabel}</button>
        <pre dir="ltr"><code>{b.text}</code></pre></div>
    : b.type === 'heading' ? React.createElement('h' + (b.level + 2), { key: i }, <Spans spans={b.spans} />)
    : b.type === 'list' ? <ul key={i}>{b.items.map((it, j) => <li key={j}><Spans spans={it} /></li>)}</ul>
    : <p key={i}><Spans spans={b.spans} /></p>)}</div>;
}

export function ImaChatStandard(props) {
  const { lang, user, messages, busy, listening, input, setInput,
    onSend, onVoice, voiceTarget, setVoiceTarget, voiceOptions, offers,
    computerChips, renderCard, onShareDelight, delightLabel, delightPrompt,
    delightPromptLabel, voiceNote, emptyText, placeholder, sendLabel, thinkingLabel,
    voiceLabel, onReplaceMessages, inputRef } = props;
  const { strings: cs, fallbackDeclared } = chatStrings(lang);
  const storage = window.localStorage;
  const [history, setHistory] = useState(() => loadHistory(storage));
  const [showHistory, setShowHistory] = useState(false);
  const [query, setQuery] = useState('');
  const [reactions, setReactions] = useState(() => loadReactions(storage));
  const [queue, setQueue] = useState(() => loadQueue(storage));
  const [online, setOnline] = useState(navigator.onLine !== false);
  const [attachNote, setAttachNote] = useState('');
  const [memoryDismissed, setMemoryDismissed] = useState(false);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState(-1);
  const listRef = useRef(null);
  const fileRef = useRef(null);
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  // honest reveal pacing of the newest IMA answer
  const lastImaIdx = messages.map((m, i) => m.role === 'ima' ? i : -1).filter(i => i >= 0).pop() ?? -1;
  const [reveal, setReveal] = useState(null);
  useEffect(() => {
    if (lastImaIdx < 0 || busy || reduced) {
      const reset = setTimeout(() => setReveal(null), 0);
      return () => clearTimeout(reset);
    }
    const text = messages[lastImaIdx].text || '';
    if (text.length < 80) {
      const reset = setTimeout(() => setReveal(null), 0);
      return () => clearTimeout(reset);
    }
    let state = { text, shown: 0, startedAt: performance.now(), charsPerSecond: 110, done: false };
    const start = setTimeout(() => setReveal({ idx: lastImaIdx, shown: 0 }), 0);
    const id = setInterval(() => {
      state = revealStep(state, performance.now());
      setReveal(state.done ? null : { idx: lastImaIdx, shown: state.shown });
      if (state.done) clearInterval(id);
    }, 40);
    return () => { clearTimeout(start); clearInterval(id); };
  }, [lastImaIdx, busy, reduced, messages]);

  useEffect(() => {
    const on = () => { setOnline(true); const q = loadQueue(storage); if (q.length) { clearQueue(storage); setQueue([]); q.forEach(item => onSend(item.text)); } };
    const off = () => setOnline(false);
    window.addEventListener('online', on); window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []); // eslint-disable-line

  useEffect(() => {
    const el = listRef.current; if (!el) return;
    if (!showScrollDown) el.scrollTop = el.scrollHeight;
  }, [messages, busy, reveal]); // eslint-disable-line

  useEffect(() => {
    const key = e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); startNewChat(); }
      else if (e.key === '/' && document.activeElement?.tagName !== 'TEXTAREA') { e.preventDefault(); inputRef?.current?.focus(); }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }); // eslint-disable-line

  function archiveCurrent() {
    if (messages.length) setHistory(saveConversation(storage, newConversation(messages)));
  }
  function startNewChat() { archiveCurrent(); onReplaceMessages?.([]); setShowHistory(false); inputRef?.current?.focus(); }
  function openConversation(conv) { archiveCurrent(); onReplaceMessages?.(conv.messages); setShowHistory(false); }
  function download(conv, format) {
    const blob = new Blob([exportConversation(conv, format)], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'ima-chat.' + (format === 'json' ? 'json' : 'md'); a.click(); URL.revokeObjectURL(a.href);
  }
  function handleSend(text = input) {
    const v = String(text || '').trim(); if (!v) return;
    if (!online) { setQueue(enqueueOffline(storage, v)); setInput(''); return; }
    onSend(v);
  }
  const lastUser = [...messages].reverse().find(m => m.role === 'user');
  const lastIma = [...messages].reverse().find(m => m.role === 'ima');
  const mood = moodFor(lastIma?.text || '');
  const avatarState = characterStateFor({ busy, listening, revealing: Boolean(reveal),
    celebrating: mood === 'celebration', comforting: mood === 'comfort' });
  const firstName = String(user?.name || '').trim().split(/\s+/)[0] || '';
  const greeting = cs[greetingKey(new Date().getHours())] + (firstName ? ' ' + firstName : '');

  return <section className="chat-card presence-chat-card ima-chat-standard">
    <div className="ima-chat-toolbar">
      <button type="button" onClick={startNewChat}>＋ {cs.newChat}</button>
      <button type="button" aria-expanded={showHistory} onClick={() => setShowHistory(v => !v)}>{cs.history}</button>
      <span className="ima-chat-shortcuts" title={cs.shortcuts} aria-label={cs.shortcuts}>⌨</span>
    </div>
    {fallbackDeclared && <p className="ima-chat-fallback" role="note">{cs.fallbackNote}</p>}
    {showHistory && <div className="ima-chat-history">
      <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={cs.search} aria-label={cs.search} />
      {!history.length && <p>{cs.emptyHistory}</p>}
      {searchConversations(history, query).map(conv => <div key={conv.id} className="ima-history-row">
        <button type="button" className="ima-history-open" onClick={() => openConversation(conv)}>
          {conv.title || cs.newChat}<small>{formatTime(conv.updatedAt, lang)}</small></button>
        <button type="button" aria-label={cs.rename} title={cs.rename} onClick={() => {
          const title = window.prompt(cs.rename, conv.title || ''); if (title) setHistory(renameConversation(storage, conv.id, title)); }}>✎</button>
        <button type="button" aria-label={cs.exportChat} title={cs.exportChat} onClick={() => download(conv, 'md')}>⇩</button>
        <button type="button" aria-label={cs.delete} title={cs.delete}
          onClick={() => setHistory(deleteConversation(storage, conv.id))}>🗑</button>
      </div>)}
    </div>}
    <div className="messages" ref={listRef} aria-live="polite" aria-label={cs.history}
      onScroll={e => { const el = e.currentTarget; setShowScrollDown(el.scrollHeight - el.scrollTop - el.clientHeight > 160); }}>
      {!messages.length && <>
        <div className="message-row ima"><ImaAvatar lang={lang} state={avatarState} size="chat" />
          <div className="message ima" dir={detectDir(greeting)}><b>{greeting}.</b> {emptyText}</div></div>
        <div className="offer-chips">{offers.map(([a, b]) => <button key={a} type="button" onClick={() => handleSend(b)}>{a}</button>)}
          {computerChips.map(ch => <button key={ch.label} type="button"
            onClick={() => ch.command.endsWith(' ') ? (setInput(ch.command), inputRef?.current?.focus()) : handleSend(ch.command)}>{ch.label}</button>)}</div>
      </>}
      {messages.map((m, i) => {
        const isIma = m.role === 'ima';
        const shownText = reveal && reveal.idx === i ? m.text.slice(0, reveal.shown) : m.text;
        const rs = readState(messages, i);
        const key = i + ':' + String(m.text).slice(0, 24);
        return <div key={i} className={'message-row ' + m.role}>
          {isIma ? <ImaAvatar lang={lang} state={i === lastImaIdx ? avatarState : 'idle'} size="chat" />
            : <img className="chat-avatar" src={user?.picture || ''} alt="" />}
          <div className={'message ' + m.role} dir={detectDir(m.text)}>
            {isIma ? <Markdown text={shownText} copyLabel={cs.codeCopy} copiedLabel={cs.copied} /> : m.text}
            {m.card && renderCard(m.card)}
            <div className="ima-msg-meta">
              {m.ts && <time>{formatTime(m.ts, lang)}</time>}
              {rs && <span aria-label={rs === 'answered' ? cs.answered : cs.sent}>{rs === 'answered' ? '✓✓' : '✓'}</span>}
              {reactions[key] && <span aria-label={cs.react}>♥</span>}
            </div>
            <div className="ima-msg-actions">
              <button type="button" className="ima-msg-action" aria-label={cs.copy} title={cs.copy}
                onClick={() => { navigator.clipboard?.writeText(m.text); setCopiedIdx(i); }}>{copiedIdx === i ? '✓' : '⧉'}</button>
              {isIma && <>
                <button type="button" className="ima-msg-action" aria-label={cs.speak} title={cs.speak}
                  onClick={() => speakText(m.text, lang)}>🔊</button>
                <button type="button" className="ima-msg-action" aria-label={cs.react} title={cs.react}
                  aria-pressed={Boolean(reactions[key])}
                  onClick={() => setReactions(toggleReaction(storage, key))}>♥</button>
                {i === lastImaIdx && lastUser && <button type="button" className="ima-msg-action"
                  aria-label={cs.regenerate} title={cs.regenerate} disabled={busy}
                  onClick={() => handleSend(lastUser.text)}>↻</button>}
              </>}
              {!isIma && <button type="button" className="ima-msg-action" aria-label={cs.edit} title={cs.edit}
                onClick={() => { setInput(m.text); inputRef?.current?.focus(); }}>✎</button>}
            </div>
          </div>
        </div>;
      })}
      {busy && <div className="message-row ima" role="status">
        <ImaAvatar lang={lang} state="thinking" size="chat" />
        <div className="message ima ima-typing" aria-label={cs.typing}>
          <span className="ima-dot" /><span className="ima-dot" /><span className="ima-dot" /> {thinkingLabel}</div></div>}
      {queue.map((q, i) => <div key={'q' + i} className="message-row user">
        <div className="message user ima-queued" dir={detectDir(q.text)}>{q.text}<small> · {cs.queued}</small></div></div>)}
      {!online && <p className="ima-chat-offline" role="alert">{cs.offline}</p>}
      {lastUser && detectMemoryMoment(lastUser.text) && !memoryDismissed && !busy &&
        <div className="ima-memory-consent" role="group" aria-label={cs.memoryAsk}>
          <span>{cs.memoryAsk}</span>
          <button type="button" onClick={() => { setMemoryDismissed(true); handleSend(cs.memoryYes + ': ' + lastUser.text); }}>{cs.memoryYes}</button>
          <button type="button" onClick={() => setMemoryDismissed(true)}>{cs.memoryNo}</button>
        </div>}
      {lastIma && !busy && <div className="offer-chips ima-followups" aria-label={cs.suggestions}>
        {suggestedFollowUps(lastIma.text, lang).map(s => <button key={s} type="button" onClick={() => handleSend(s)}>{s}</button>)}
        <button type="button" onClick={onShareDelight}>{delightLabel}</button>
        <button type="button" onClick={() => handleSend(delightPrompt)}>{delightPromptLabel}</button>
      </div>}
    </div>
    {showScrollDown && <button type="button" className="ima-scroll-down" aria-label={cs.scrollDown}
      onClick={() => { const el = listRef.current; if (el) el.scrollTop = el.scrollHeight; setShowScrollDown(false); }}>↓</button>}
    {voiceNote && <p className="ima-attach-note" role="alert">{voiceNote}</p>}
    {attachNote && <p className="ima-attach-note" role="note">{attachNote}</p>}
    <div className="composer">
      <input ref={fileRef} type="file" hidden aria-label={cs.attach}
        onChange={e => { if (e.target.files?.[0]) setAttachNote(cs.attachGate + ' (' + e.target.files[0].name + ')'); e.target.value = ''; }} />
      <button type="button" aria-label={cs.attach} title={cs.attach} onClick={() => fileRef.current?.click()}>＋</button>
      <textarea ref={inputRef} aria-label={placeholder} value={input} rows="1" placeholder={placeholder}
        onChange={e => setInput(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }} />
      <button type="button" onClick={onVoice} disabled={busy || listening} aria-label={voiceLabel} title={voiceLabel}>
        {listening ? '●' : '🎙'}</button>
      <select aria-label={voiceLabel} value={voiceTarget} onChange={e => setVoiceTarget(e.target.value)}>
        {voiceOptions.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
      </select>
      <button type="button" onClick={() => handleSend()} disabled={!input.trim() || busy}>{sendLabel}</button>
    </div>
  </section>;
}
