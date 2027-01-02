// IMA live voice translation — actual, free, in the browser.
//
// Ori, 2026-12-19: full live voice translation in practice, not in
// planning. The best in the world today (verified 2026-12-19):
// Gemini 4 Live Translate — 70+ languages, ~1.83s to first audio,
// ~4.81s ongoing lag, ~$0.037/min (Google's own evaluation,
// Dec 2 2026); OpenAI GPT-Realtime-Translate — 2.72s start, 4.43s
// lag, no Hebrew output historically. Both are paid providers.
//
// IMA's own way, free-first: the browser's Web Speech API already on
// the person's device (recognition + synthesis, no key, no billing,
// no audio leaves through us) + IMA's native brain answering in the
// target language (ima_languages.py, 25 languages). Speak in your
// language, hear her answer spoken in the language you chose.
// Honest limits: recognition exists in Chrome/Edge/Safari-family
// browsers, not everywhere; quality is the device's, and where the
// browser cannot listen we say so instead of faking it.
import { localeMeta } from './localization';

export function speechTag(code) {
  return localeMeta(code).speech || code;
}

export function recognitionSupported() {
  return typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function synthesisSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

// Listen once in `code`; resolves with the transcript. Rejects with a
// plain reason the UI can show honestly.
export function listenOnce(code) {
  return new Promise((resolve, reject) => {
    if (!recognitionSupported()) return reject(new Error('unsupported'));
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new Rec();
    rec.lang = speechTag(code);
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    let done = false;
    rec.onresult = (e) => {
      done = true;
      resolve(e.results[0][0].transcript);
    };
    rec.onerror = (e) => { if (!done) reject(new Error(e.error || 'error')); };
    rec.onend = () => { if (!done) reject(new Error('no-speech')); };
    rec.start();
  });
}

// Speak `text` in `code`, preferring a voice that matches the language.
export function speakText(text, code) {
  if (!synthesisSupported() || !text) return false;
  const tag = speechTag(code);
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = tag;
  const voices = window.speechSynthesis.getVoices();
  let pref={};try{pref=JSON.parse(localStorage.getItem('ima-voice-pref-v1')||'{}')}catch{/* best-effort */}
  if(pref.muted)return false;
  utter.pitch=Math.min(2,Math.max(.5,Number(pref.pitch)||1));
  utter.rate=Math.min(2,Math.max(.5,Number(pref.rate)||1));
  utter.volume=Math.min(1,Math.max(0,Number(pref.volume??1)));
  const match = voices.find(v=>v.voiceURI===pref.voiceURI) || voices.find(v => v.lang === tag) ||
    voices.find(v => v.lang && v.lang.startsWith(code));
  if (match) utter.voice = match;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utter);
  return true;
}

export const VOICE_UNSUPPORTED_NOTE = {
  he: 'הדפדפן הזה לא יודע להקשיב — נסו Chrome או Edge, או כתבו לי.',
  en: 'This browser cannot listen — try Chrome or Edge, or type to me.',
};
export function unsupportedNote(code) {
  return VOICE_UNSUPPORTED_NOTE[code] || VOICE_UNSUPPORTED_NOTE.en;
}
