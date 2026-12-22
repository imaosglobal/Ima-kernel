// Reliable fetch for IMA's canonical API (ima-915m.onrender.com).
//
// Why (2026-12-22, verified live): /health answered 200 in ~0.55s while
// /ima-api/session and /ima-api/chat intermittently closed the connection
// without a response (RemoteDisconnected; once IncompleteRead after the
// full 132-byte session body). The old client had no timeout and retried
// only on 401, so every dropped connection was a user-visible failure.
// Root cause server-side is UNKNOWN (fast failures, not a cold-start
// timeout); this module makes the client survive it honestly:
// bounded retries with exponential backoff + jitter, per-attempt timeout
// (long enough for a Render cold start), Retry-After honoured on 429/503,
// and no retry of a non-idempotent request unless the caller supplies an
// idempotency key that is reused verbatim across attempts.
//
// No tracking, no storage, no new endpoint. Pure logic is injectable
// (fetchImpl / sleep / random / now) so tests run offline in Node.

export const RETRYABLE_STATUS = new Set([408, 425, 429, 500, 502, 503, 504]);
export const DEFAULT_ATTEMPTS = 3;
export const DEFAULT_TIMEOUT_MS = 45000; // covers a free-tier cold start
export const DEFAULT_BASE_DELAY_MS = 600;
export const DEFAULT_MAX_DELAY_MS = 8000;

export function isRetryableStatus(status) {
  return RETRYABLE_STATUS.has(status);
}

// A dropped connection / aborted attempt is retryable; a caller-initiated
// abort (their own signal) is not — we never resurrect a cancelled call.
export function isRetryableError(error) {
  if (!error) return false;
  if (error.name === 'ImaTimeoutError') return true;
  if (error.name === 'AbortError') return false;
  return error instanceof TypeError || error.name === 'TypeError';
}

export function backoffDelay(attempt, {
  baseDelayMs = DEFAULT_BASE_DELAY_MS,
  maxDelayMs = DEFAULT_MAX_DELAY_MS,
  random = Math.random,
} = {}) {
  const ceiling = Math.min(maxDelayMs, baseDelayMs * 2 ** attempt);
  return Math.round(ceiling / 2 + random() * (ceiling / 2)); // equal jitter
}

export function retryAfterMs(response, now = Date.now()) {
  const raw = response?.headers?.get?.('retry-after');
  if (!raw) return null;
  const seconds = Number(raw);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
  const at = Date.parse(raw);
  return Number.isFinite(at) ? Math.max(0, at - now) : null;
}

function timeoutError(ms) {
  const error = new Error(`IMA request timed out after ${ms}ms`);
  error.name = 'ImaTimeoutError';
  return error;
}

async function attemptOnce(fetchImpl, url, options, timeoutMs) {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const callerSignal = options.signal || null;
  let timer = null;
  let onCallerAbort = null;
  if (controller) {
    timer = setTimeout(() => controller.abort(timeoutError(timeoutMs)), timeoutMs);
    if (callerSignal) {
      if (callerSignal.aborted) controller.abort(callerSignal.reason);
      else {
        onCallerAbort = () => controller.abort(callerSignal.reason);
        callerSignal.addEventListener('abort', onCallerAbort, { once: true });
      }
    }
  }
  try {
    return await fetchImpl(url, { ...options, signal: controller ? controller.signal : callerSignal });
  } catch (error) {
    // Our own timeout abort surfaces as AbortError in some browsers.
    if (controller?.signal?.aborted && controller.signal.reason?.name === 'ImaTimeoutError') {
      throw controller.signal.reason;
    }
    throw error;
  } finally {
    if (timer) clearTimeout(timer);
    if (callerSignal && onCallerAbort) callerSignal.removeEventListener('abort', onCallerAbort);
  }
}

// options: fetch options plus { attempts, timeoutMs, baseDelayMs,
// maxDelayMs, idempotencyKey, retrySafe, fetchImpl, sleep, random, now,
// onRetry }. Returns the final Response (even a retryable status after
// the last attempt) so callers keep their existing error handling;
// throws only on network/timeout failure after the last attempt.
export async function reliableFetch(url, options = {}) {
  const {
    attempts = DEFAULT_ATTEMPTS,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    baseDelayMs = DEFAULT_BASE_DELAY_MS,
    maxDelayMs = DEFAULT_MAX_DELAY_MS,
    idempotencyKey = null,
    retrySafe = null,
    fetchImpl = (...args) => fetch(...args),
    sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    random = Math.random,
    now = () => Date.now(),
    onRetry = null,
    ...fetchOptions
  } = options;
  const method = String(fetchOptions.method || 'GET').toUpperCase();
  const mayRetry = retrySafe !== null
    ? Boolean(retrySafe)
    : method === 'GET' || method === 'HEAD' || Boolean(idempotencyKey);
  const headers = { ...(fetchOptions.headers || {}) };
  if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;
  const total = mayRetry ? Math.max(1, attempts) : 1;

  let lastError = null;
  for (let attempt = 0; attempt < total; attempt += 1) {
    try {
      const response = await attemptOnce(fetchImpl, url, { ...fetchOptions, headers }, timeoutMs);
      if (!isRetryableStatus(response.status) || attempt === total - 1) return response;
      const wait = Math.min(
        maxDelayMs * 2,
        retryAfterMs(response, now()) ?? backoffDelay(attempt, { baseDelayMs, maxDelayMs, random }),
      );
      onRetry?.({ attempt: attempt + 1, status: response.status, waitMs: wait });
      await sleep(wait);
    } catch (error) {
      lastError = error;
      if (!isRetryableError(error) || attempt === total - 1) throw error;
      const wait = backoffDelay(attempt, { baseDelayMs, maxDelayMs, random });
      onRetry?.({ attempt: attempt + 1, error: error.name, waitMs: wait });
      await sleep(wait);
    }
  }
  throw lastError; // unreachable: loop returns or throws
}

// Keep-warm / cold-start handling, client side only: one deduped,
// fire-and-forget GET /health when she appears (entry / chat open), so a
// sleeping free-tier instance wakes while the person is still reading her
// greeting instead of on their first message. No interval pinging from
// the browser (that would burn the free tier and track presence); the
// server-side keep-warm design is in docs/IMA_RELIABILITY_CURRENCY_2026-12-22.md.
let warmUpPromise = null;
export function warmUp(apiBase, { fetchImpl, timeoutMs = 60000 } = {}) {
  if (warmUpPromise) return warmUpPromise;
  warmUpPromise = reliableFetch(`${String(apiBase).replace(/\/$/, '')}/health`, {
    cache: 'no-store', attempts: 2, timeoutMs, fetchImpl,
  }).then((response) => response.ok).catch(() => false)
    .finally(() => { warmUpPromise = null; });
  return warmUpPromise;
}
