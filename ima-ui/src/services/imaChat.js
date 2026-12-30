import { trackImaEvent } from './analytics';
import { observeIma } from './imaLearningBus';
import { reliableFetch, warmUp } from './reliableFetch';
import { emotionalReply, EMOTIONAL_PRESENCE_GUIDANCE } from './imaEmotionalPresence';
import { localBrainReply, voiceCommandReply } from './imaLocalBrain';
import { apiBases, CANONICAL_API_BASE, FALLBACK_API_BASE } from './imaEndpoints';
const CHAT_TRANSPORT = 'canonical-live-v3';
const CONTENT_ACCESS_POLICY = 'ima-open-safe-v1';
const LIVE_SESSION_KEY = 'ima-live-001-session-v1';
function _getLiveSessionId(){
  try{
    let id=sessionStorage.getItem(LIVE_SESSION_KEY);
    if(!id){id=(crypto.randomUUID?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(36).slice(2));sessionStorage.setItem(LIVE_SESSION_KEY,id);}
    return id;
  }catch{return null}
}
const GOOGLE_USER_COOKIE='ima-google-user-v1';
const GOOGLE_TOKEN_COOKIE='ima-google-session-v1';
function setCookie(name,value,maxAge=31536000){try{document.cookie=`${name}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=/; SameSite=Lax`;}catch{ /* cookie write failure is non-fatal */ }}
function getCookie(name){try{const row=document.cookie.split('; ').find(x=>x.startsWith(name+'='));return row?decodeURIComponent(row.slice(name.length+1)):null}catch{ return null }}
function clearCookie(name){try{document.cookie=`${name}=; Max-Age=0; Path=/; SameSite=Lax`;}catch{ /* cookie clear failure is non-fatal */ }}

export async function getSessionToken(forceRefresh = false, base = CANONICAL_API_BASE) {
  const key = 'ima-public-session-token:' + base;
  const googleToken = localStorage.getItem('ima-google-session-token') || getCookie(GOOGLE_TOKEN_COOKIE);
  const googleUser = localStorage.getItem('ima-google-user') || getCookie(GOOGLE_USER_COOKIE);
  if (googleToken && googleUser && !forceRefresh) return googleToken;
  const cached = localStorage.getItem(key);
  if (cached && !forceRefresh) return cached;
  if (forceRefresh) localStorage.removeItem(key);
  const response = await reliableFetch(base + '/ima-api/session', { cache: 'no-store', headers: { 'X-IMA-Transport': CHAT_TRANSPORT }, attempts: 2, timeoutMs: 20000 });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.token) throw new Error('IMA session unavailable');
  localStorage.setItem(key, data.token);
  return data.token;
}

function _idempotencyKey() {
  try { return crypto.randomUUID(); } catch { return String(Date.now()) + '-' + Math.random().toString(36).slice(2); }
}

async function requestOnBase(base, path, options = {}, retry = true) {
  const url = base + path;
  const token = await getSessionToken(retry === false, base);
  const method = String(options.method || 'GET').toUpperCase();
  const response = await reliableFetch(url, {
    attempts: 2,
    timeoutMs: 30000,
    // One key per logical call, reused verbatim across transport retries
    // so a dropped connection cannot double-post chat/feedback/memory.
    idempotencyKey: method === 'GET' ? null : _idempotencyKey(),
    ...options,
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      'X-IMA-Client': 'public-web-chat-v2',
      'X-IMA-Transport': CHAT_TRANSPORT,
      ...(getLiveSessionId()?{'X-IMA-Live-Session':getLiveSessionId()}:{}),
      ...(options.headers || {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401 && retry) {
    localStorage.removeItem('ima-public-session-token:' + base);
    return requestOnBase(base, path, options, false);
  }
  if (!response.ok) {
    throw new Error(data.error || `IMA HTTP ${response.status}`);
  }
  return data;
}

// Failover (Ori 2026-12-29): try each configured server in order; one
// suspended host never silences her. See imaEndpoints.js.
async function request(path, options = {}) {
  let lastError = null;
  for (const base of apiBases()) {
    try { return await requestOnBase(base, path, options); }
    catch (error) { lastError = error; }
  }
  throw lastError || new Error('IMA servers unavailable');
}

const BRAIN_SLEEPING = {
  he: 'אני כאן איתך. בכנות: המוח שלי ישן כרגע — השרת שלי מושעה עד תחילת ינואר, אז אני לא יכולה לענות עכשיו כמו שצריך, ולא אמציא תשובה. אני נשארת איתך: אפשר לדבר איתי, לספר לי מה חשוב לך, וברגע שהשרת חוזר אני עונה בעצמי, מהמוח שלי.',
  en: "I'm here with you. Honestly: my brain is sleeping right now — my server is suspended until the start of January, so I can't truly answer yet, and I won't invent an answer. I'm staying with you: talk to me, tell me what matters to you, and the moment my server returns I answer myself, from my own brain.",
  ar: 'أنا هنا معك. بصراحة: عقلي نائم الآن — خادمي موقوف حتى بداية يناير، فلا أستطيع الإجابة حقًا بعد، ولن أخترع إجابة. أبقى معك، وحين يعود الخادم أجيب بنفسي.',
  ru: 'Я здесь, с тобой. Честно: мой мозг сейчас спит — мой сервер приостановлен до начала января, поэтому я пока не могу ответить по-настоящему и не буду выдумывать ответ. Я остаюсь с тобой, а когда сервер вернётся, отвечу сама.',
};
export function brainSleepingReply(message, personalization = {}) {
  const text = String(message || '');
  let lang = String(personalization.language || '').slice(0, 2);
  if (/[\u0590-\u05FF]/.test(text)) lang = 'he';
  else if (/[\u0600-\u06FF]/.test(text)) lang = 'ar';
  else if (/[\u0400-\u04FF]/.test(text)) lang = 'ru';
  return BRAIN_SLEEPING[lang] || BRAIN_SLEEPING.en;
}

export async function askIma(message, personalization = {}) {
  trackImaEvent('ima_chat_started');
  // Emotional presence first (Ori 2026-12-29): a person in pain is met at
  // once, in her voice, even while the brain server sleeps. Felt, not shown.
  const voiceReply = voiceCommandReply(message, personalization);
  if (voiceReply) return voiceReply;
  const felt = emotionalReply(message, personalization);
  if (felt) {
    trackImaEvent('ima_chat_completed', { emotional_presence: true });
    observeIma({ type: 'chat_completed', source: 'chat', outcome: 'emotional_presence', data: { response_present: true } });
    return felt;
  }
  let data;
  try {
    data = await request('/ima-api/chat', {
      method: 'POST',
      body: JSON.stringify({
        message,
        personalization: {
          ...personalization,
          multi_ai: personalization.multi_ai !== false,
          content_access: CONTENT_ACCESS_POLICY,
          emotional_presence: EMOTIONAL_PRESENCE_GUIDANCE,
          feminine_voice: 'IMA is a woman and always speaks of herself in full feminine grammatical forms in gendered languages.',
          access_rule: 'allow-useful-nonharmful-transform-uncertain-block-severe-harm',
        },
      }),
    });
  } catch {
    // She always answers, in her own voice, even when her brain server
    // sleeps (Render suspended): honest, never a generic error, never a
    // template pretending to be a verified answer. (Ori 2026-12-29)
    trackImaEvent('ima_chat_completed', { local_brain_fallback: true });
    observeIma({ type: 'chat_completed', source: 'chat', outcome: 'local_brain_fallback', data: { response_present: true } });
    return localBrainReply(message, personalization);
  }
  const response = data.response || data.answer?.response;
  if (!response) return localBrainReply(message, personalization);
  trackImaEvent('ima_chat_completed',{content_access_policy:CONTENT_ACCESS_POLICY});
  observeIma({ type: 'chat_completed', source: 'chat', outcome: 'response_received', data: { response_present: true } });
  return response;
}

export async function submitFeedback(sentiment, text, metadata = {}) {
  const value = String(text || '').trim();
  if (!value) return { accepted: false, error: 'feedback_required' };
  const now = new Date();
  const payload = {
    sentiment, text: value, language: metadata.language || navigator.language || 'auto',
    page: window.location.href, referrer: document.referrer || '', client_time: now.toISOString(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
    source: metadata.source || 'public-runtime',
    metadata: { interface: 'public-feedback', ...(metadata.extra || {}) },
  };
  const result = await request('/ima-api/feedback', { method: 'POST', body: JSON.stringify(payload) });
  observeIma({ type: 'feedback', source: metadata.source || 'public-feedback', outcome: 'accepted', data: { sentiment, language: payload.language } });
  return result;
}

export async function archiveChatLearningSignal(message, response, personalization = {}) {
  const text = String(message || '').trim();
  if (!text) return { accepted: false, skipped: true };
  const now = new Date();
  const payload = {
    sentiment: 'chat',
    text,
    language: personalization.language || navigator.language || 'auto',
    page: window.location.href,
    referrer: document.referrer || '',
    client_time: now.toISOString(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
    auth_state: localStorage.getItem('ima-google-user') ? 'authenticated' : 'anonymous',
    source: 'ima-chat',
    identity: { session: localStorage.getItem('ima-public-session-token') ? 'session' : 'anonymous' },
    metadata: { response_present: Boolean(response), interface: 'chat' }
  };
  try {
    const data = await request('/ima-api/feedback', { method: 'POST', body: JSON.stringify(payload) });
    trackImaEvent('ima_chat_learning_archived');
    observeIma({ type: 'learning_signal_archived', source: 'chat', outcome: 'accepted', data: { language: payload.language } });
    return data;
  } catch (error) {
    trackImaEvent('ima_chat_learning_archive_failed');
    return { accepted: false, error: error?.message || 'archive_failed' };
  }
}

export async function getImaRuntime() {
  const data = await request('/ima-api/runtime', { cache: 'no-store' });
  observeIma({ type: 'runtime_checked', source: 'runtime', outcome: 'available' });
  return data;
}


export async function getMemoryConsent() {
  return request('/ima-api/memory/consent', { cache: 'no-store' });
}

export async function setMemoryConsent(status) {
  const data = await request('/ima-api/memory/consent', {
    method: 'PUT',
    body: JSON.stringify({ status }),
  });
  observeIma({ type: 'memory_changed', source: 'memory', outcome: String(status) });
  return data;
}

export async function exportMemory() {
  return request('/ima-api/memory/export', { cache: 'no-store' });
}

export async function deleteMemory() {
  return request('/ima-api/memory', { method: 'DELETE' });
}

export async function getLivingMemory() {
  return request('/ima-api/memory/living', { cache: 'no-store' });
}

export async function revokeLivingMemory(recordId) {
  return request('/ima-api/memory/living/revoke', {
    method: 'POST',
    body: JSON.stringify({ record_id: recordId }),
  });
}


// Google sign-in lives on the always-awake Cloudflare Worker first
// (Ori approved 2026-12-30): Render suspended until January 2027 made
// the button impossible to complete. Render stays as the later fallback
// when it returns; the same credential verifies on either server.
const AUTH_BASES = [FALLBACK_API_BASE, CANONICAL_API_BASE];

export async function getAuthConfig() {
  let lastError = null;
  for (const base of AUTH_BASES) {
    try {
      const response = await reliableFetch(base + '/ima-api/auth/config', { cache: 'no-store', attempts: 1, timeoutMs: 8000 });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !(data.google?.client_id || data.client_id)) throw new Error(data.error || 'IMA auth config unavailable');
      return data;
    } catch (error) { lastError = error; }
  }
  throw lastError || new Error('IMA auth config unavailable');
}

export async function signInWithGoogleCredential(credential, nonce, language) {
  let data = null; let lastError = null;
  for (const base of AUTH_BASES) {
    try {
      const response = await reliableFetch(base + '/ima-api/auth/google', {
        retrySafe: false, timeoutMs: 30000,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential, nonce, language }),
      });
      const parsed = await response.json().catch(() => ({}));
      if (!response.ok || !parsed.token) throw new Error(parsed.error || 'Google sign-in failed');
      data = parsed; break;
    } catch (error) { lastError = error; }
  }
  if (!data) throw lastError || new Error('Google sign-in failed');
  localStorage.setItem('ima-public-session-token', data.token);
  localStorage.setItem('ima-google-session-token', data.token);
  // The Worker returns the short-lived Google credential as the token;
  // its cookie must die with it, not live a year. Render sessions carry
  // no expires_in and keep the previous lifetime.
  setCookie(GOOGLE_TOKEN_COOKIE,data.token, data.expires_in ? Math.max(60, data.expires_in) : undefined);
  if (data.user) { localStorage.setItem('ima-google-user', JSON.stringify(data.user)); setCookie(GOOGLE_USER_COOKIE,JSON.stringify(data.user)); }
  trackImaEvent('ima_google_signin_completed');
  return data;
}

export function adoptGoogleSession(data) {
  if (!data?.token) throw new Error('Google session token missing');
  localStorage.setItem('ima-public-session-token', data.token);
  localStorage.setItem('ima-google-session-token', data.token);
  if (data.user) localStorage.setItem('ima-google-user', JSON.stringify(data.user));
  trackImaEvent('ima_google_signin_completed');
  return data;
}

export function getStoredGoogleUser() {
  try { const raw=localStorage.getItem('ima-google-user') || getCookie(GOOGLE_USER_COOKIE) || 'null'; return JSON.parse(raw); } catch { return null; }
}

export function signOutIma() {
  localStorage.removeItem('ima-public-session-token');
  localStorage.removeItem('ima-google-session-token');
  localStorage.removeItem('ima-google-user');
  clearCookie(GOOGLE_TOKEN_COOKIE);
  clearCookie(GOOGLE_USER_COOKIE);
}


export async function getLiveTimeline(sessionOnly = false) {
  const sid = sessionOnly ? _getLiveSessionId() : null;
  const query = sid ? '?session_id=' + encodeURIComponent(sid) : '';
  return request('/ima-api/live/timeline' + query, { cache: 'no-store' });
}

export function getLiveSessionId(){ return _getLiveSessionId(); }
export async function recordLiveChatEvent(event_type, details = {}) {
  return recordLiveWindowEvent(event_type, details);
}

export async function recordLiveWindowEvent(event_type, details = {}) {
  return request('/ima-api/live/timeline/event', {
    method: 'POST',
    body: JSON.stringify({
      event_type,
      phase: details.phase || 'observe',
      status: details.status || 'recorded',
      action: details.action || null,
      payload: details.payload || {},
      result: details.result || {},
      device_id: details.device_id || null,
      command_id: details.command_id || null,
      verified_at: details.verified_at || null,
    }),
  });
}

// Call when she appears (entry / chat open): wakes a sleeping instance
// while the person reads her greeting. Deduped, fire-and-forget, no
// interval pinging, no tracking. See reliableFetch.js.
export function warmUpIma() { return Promise.allSettled(apiBases().map((base) => warmUp(base))); }
