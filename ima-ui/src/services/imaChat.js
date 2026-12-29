import { trackImaEvent } from './analytics';
import { observeIma } from './imaLearningBus';
import { reliableFetch, warmUp } from './reliableFetch';
import { emotionalReply, EMOTIONAL_PRESENCE_GUIDANCE } from './imaEmotionalPresence';
const CANONICAL_API_BASE = 'https://ima-915m.onrender.com';
const API_BASE = CANONICAL_API_BASE;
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

export async function getSessionToken(forceRefresh = false) {
  const key = 'ima-public-session-token';
  const googleToken = localStorage.getItem('ima-google-session-token') || getCookie(GOOGLE_TOKEN_COOKIE);
  const googleUser = localStorage.getItem('ima-google-user') || getCookie(GOOGLE_USER_COOKIE);
  if (googleToken && googleUser && !forceRefresh) return googleToken;
  const cached = localStorage.getItem(key);
  if (cached && !forceRefresh) return cached;
  if (forceRefresh) localStorage.removeItem(key);
  const response = await reliableFetch(CANONICAL_API_BASE + '/ima-api/session', { cache: 'no-store', headers: { 'X-IMA-Transport': CHAT_TRANSPORT }, attempts: 4, timeoutMs: 60000 });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.token) throw new Error('IMA session unavailable');
  localStorage.setItem(key, data.token);
  return data.token;
}

function _idempotencyKey() {
  try { return crypto.randomUUID(); } catch { return String(Date.now()) + '-' + Math.random().toString(36).slice(2); }
}

async function request(path, options = {}, retry = true) {
  const url = API_BASE ? API_BASE + path : path;
  const token = await getSessionToken(retry === false);
  const method = String(options.method || 'GET').toUpperCase();
  const response = await reliableFetch(url, {
    attempts: 3,
    timeoutMs: 60000,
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
    localStorage.removeItem('ima-public-session-token');
    return request(path, options, false);
  }
  if (!response.ok) {
    throw new Error(data.error || `IMA HTTP ${response.status}`);
  }
  return data;
}

export async function askIma(message, personalization = {}) {
  trackImaEvent('ima_chat_started');
  // Emotional presence first (Ori 2026-12-29): a person in pain is met at
  // once, in her voice, even while the brain server sleeps. Felt, not shown.
  const felt = emotionalReply(message, personalization);
  if (felt) {
    trackImaEvent('ima_chat_completed', { emotional_presence: true });
    observeIma({ type: 'chat_completed', source: 'chat', outcome: 'emotional_presence', data: { response_present: true } });
    return felt;
  }
  const data = await request('/ima-api/chat', {
    method: 'POST',
    body: JSON.stringify({
      message,
      personalization: {
        ...personalization,
        multi_ai: personalization.multi_ai !== false,
        content_access: CONTENT_ACCESS_POLICY,
        emotional_presence: EMOTIONAL_PRESENCE_GUIDANCE,
        access_rule: 'allow-useful-nonharmful-transform-uncertain-block-severe-harm',
      },
    }),
  });
  const response = data.response || data.answer?.response;
  if (!response) throw new Error(data.error || 'IMA returned no response');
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


export async function getAuthConfig() {
  const response = await reliableFetch(CANONICAL_API_BASE + '/ima-api/auth/config', { cache: 'no-store', attempts: 1, timeoutMs: 8000 });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'IMA auth config unavailable');
  return data;
}

export async function signInWithGoogleCredential(credential, nonce, language) {
  const response = await reliableFetch(CANONICAL_API_BASE + '/ima-api/auth/google', {
    retrySafe: false, timeoutMs: 60000,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ credential, nonce, language }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.token) throw new Error(data.error || 'Google sign-in failed');
  localStorage.setItem('ima-public-session-token', data.token);
  localStorage.setItem('ima-google-session-token', data.token);
  setCookie(GOOGLE_TOKEN_COOKIE,data.token);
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
export function warmUpIma() { return warmUp(CANONICAL_API_BASE); }
