// IMA API endpoints with failover (Ori 2026-12-29: the server must not fall).
//
// Layer 2 of the fallback architecture: the chat tries each configured
// server in order, so one suspended host (Render free hours exhausted,
// 2026-12-28) never silences her. The canonical kernel stays first; a
// fallback server (see fallback/cloudflare-worker/) is added by setting
// window.__IMA_API_BASES__ before the app loads, or localStorage
// 'ima-api-bases' to a JSON array / comma list. Only https origins are
// accepted (http allowed for localhost development), so a tampered value
// cannot quietly redirect her voice to an insecure host.

export const CANONICAL_API_BASE = 'https://ima-915m.onrender.com';

// Ori's free Cloudflare Worker (account imaosglobal, created 2026-12-29).
// No instance hours, no sleep: it answers when Render rests. Its code is
// fallback/cloudflare-worker/worker.js in this repo; until that code is
// deployed over the Hello World template, /ima-api/session returns no
// token, the attempt fails fast, and the local brain answers instead.
export const FALLBACK_API_BASE = 'https://cool-voice-bee7.imaosglobal.workers.dev';

export function normalizeBase(raw) {
  try {
    const url = new URL(String(raw || '').trim());
    const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) return null;
    return url.origin;
  } catch { return null; }
}

export function parseBases(raw) {
  if (!raw) return [];
  let list = raw;
  if (typeof raw === 'string') {
    try { list = JSON.parse(raw); } catch { list = raw.split(','); }
  }
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  for (const item of list) {
    const base = normalizeBase(item);
    if (base && !seen.has(base)) { seen.add(base); out.push(base); }
  }
  return out;
}

export function apiBases(env = {}) {
  const fromWindow = env.windowBases
    ?? (typeof window !== 'undefined' ? window.__IMA_API_BASES__ : undefined);
  let fromStorage = env.storageBases;
  if (fromStorage === undefined) {
    try { fromStorage = typeof localStorage !== 'undefined' ? localStorage.getItem('ima-api-bases') : null; }
    catch { fromStorage = null; }
  }
  const configured = [...parseBases(fromWindow), ...parseBases(fromStorage)];
  const seen = new Set();
  const out = [];
  for (const base of [CANONICAL_API_BASE, FALLBACK_API_BASE, ...configured]) {
    if (!seen.has(base)) { seen.add(base); out.push(base); }
  }
  return out;
}
