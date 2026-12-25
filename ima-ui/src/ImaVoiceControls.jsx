import React, { useEffect, useRef, useState } from 'react';
import { listen, loadVoicePref, saveVoicePref, speak, stopSpeaking, voiceLabels, voicesForLang } from './imaVoiceChat';

// Two-way voice: talk button (STT -> chat), she speaks replies (TTS),
// voice picker per user/language, pitch/rate, preview, mute/interrupt, captions.
export function ImaVoiceControls({ lang = 'he', onTranscript, lastReply }) {
  const labels = voiceLabels(lang);
  const [pref, setPref] = useState(() => loadVoicePref());
  const [voices, setVoices] = useState([]);
  const [listening, setListening] = useState(false);
  const [caption, setCaption] = useState('');
  const recRef = useRef(null);
  useEffect(() => {
    const load = () => setVoices(window.speechSynthesis ? window.speechSynthesis.getVoices() : []);
    load(); if (window.speechSynthesis) window.speechSynthesis.onvoiceschanged = load;
  }, []);
  useEffect(() => { if (lastReply && pref.autoSpeak && !pref.muted) { setCaption(lastReply); speak(lastReply, { lang, pref }); } }, [lastReply]); // eslint-disable-line
  const update = (patch) => setPref(saveVoicePref({ ...pref, ...patch }));
  const startListen = () => {
    setListening(true); stopSpeaking();
    recRef.current = listen({ lang, onResult: ({ final, interim }) => { setCaption(final || interim); if (final) { setListening(false); onTranscript && onTranscript(final); } }, onError: () => setListening(false) });
    if (!recRef.current) setListening(false);
  };
  const { voices: langVoices, declaredFallback } = voicesForLang(voices, lang);
  return (
    <div className="ima-voice-controls" data-voice-controls="two-way">
      <button type="button" className="ima-voice-talk" aria-pressed={listening} onClick={listening ? () => { recRef.current && recRef.current.stop(); setListening(false); } : startListen}>
        {listening ? labels.listen : labels.talk}
      </button>
      <button type="button" aria-pressed={pref.muted} onClick={() => { update({ muted: !pref.muted }); stopSpeaking(); }}>{labels.mute}</button>
      <label>{labels.voice}
        <select value={pref.voiceURI} onChange={(e) => update({ voiceURI: e.target.value })}>
          <option value="">{declaredFallback ? (labels.noVoice||labels.def||'Default') : (labels.def||'Default')}</option>
          {langVoices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>)}
        </select>
      </label>
      <label>{labels.pitch||'Pitch'}<input type="range" min="0.5" max="2" step="0.05" value={pref.pitch} onChange={(e) => update({ pitch: Number(e.target.value) })} /></label>
      <label>{labels.rate||'Rate'}<input type="range" min="0.5" max="2" step="0.05" value={pref.rate} onChange={(e) => update({ rate: Number(e.target.value) })} /></label>
      <button type="button" onClick={() => speak(labels.preview + '. ' + (lastReply || ''), { lang, pref })}>{labels.preview}</button>
      {caption ? <p className="ima-voice-caption" aria-live="polite">{caption}</p> : null}
    </div>
  );
}
