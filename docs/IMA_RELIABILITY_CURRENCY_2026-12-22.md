# Brain reliability + ILS/currency + embed languages — 2026-12-22

## Diagnosis (live, read-only, 15:10–15:17 IST)

Audit reported brain-chat session disconnects ×2 at 15:10 with `/health`
OK. Reproduced independently minutes later against
`ima-915m.onrender.com` (gunicorn behind Cloudflare/Render, chunked):

| Check | Result |
|---|---|
| `GET /health` ×2 | 200, ~0.55s, `{"status":"ok","api":"chat-v2"}` |
| `GET /ima-api/session` ×4 | RemoteDisconnected; 200 (132B); **IncompleteRead after full 132B body**; 200 |
| `POST /ima-api/chat` (he) ×1 | RemoteDisconnected, 0.54s |

Honest root cause: **unknown server-side**. Failures are fast (~0.5s),
intermittent, and hit session/chat while health stays green — not a
cold-start timeout shape. Candidates needing Render logs (Ori's account):
gunicorn worker crash/restart, worker timeout killing in-flight
requests, connection handling under chunked responses. What is verified:
the client turned every drop into a user-visible failure — `imaChat.js`
had no timeout and retried only on 401; the embed retried only on 401.
That half is fixed here; the server half needs logs, not guesses.

## What changed

- `ima-ui/src/services/reliableFetch.js` (new): bounded retry (3–4
  attempts), exponential backoff + jitter, 45–60s per-attempt timeout
  (covers free-tier cold start), `Retry-After` honoured on 429/503,
  retryable = network drop / timeout / 408/425/429/500/502/503/504.
  Non-idempotent requests retry **only** with an `Idempotency-Key`
  reused verbatim across attempts; Google credential exchange is
  explicitly never retried. Caller aborts are never resurrected.
- `ima-ui/src/services/imaChat.js`: session/auth-config/chat/feedback/
  memory go through reliableFetch; one idempotency key per logical
  call; 401 token-refresh behaviour preserved; `warmUpIma()` exported.
- Keep-warm, client side: `warmUp()` = one deduped fire-and-forget
  `GET /health` when she appears, so a sleeping instance wakes while
  the person reads her greeting. No browser interval pinging (burns
  free tier, tracks presence). **Wiring still needed**: one line in
  `PublicApp.jsx` entry effect (`warmUpIma()`) — sequenced after the
  chat-computer package that owns that file.
- Keep-warm, server side (design, not built — needs Ori): (1) check
  Render logs/metrics for worker restarts around 15:10 IST 2026-12-22;
  (2) honour `Idempotency-Key` server-side for chat/feedback (dedupe
  window ≥10 min) so client retries are provably single-post;
  (3) if sleep is confirmed, a 10-minute external `GET /health` cron
  or a paid always-on instance — money/account decision, Ori's gate;
  (4) alert on session/chat 5xx + disconnect rate, not only `/health`.
- `ima-ui/src/localization.js`: `₪` is now a literal glyph in the
  bundle (live bundle 2026-12-22 had 0 `₪`, ILS only via Intl at
  runtime) and is forced into ILS price text if a WebView's Intl omits
  it. `formatPrice` returns `fxAsOf`, `fxStale`, `checkoutCurrency:
  'USD'`; the USD base always rides beside a conversion and the dated
  `priceNote` (all 25 packs) states estimate + USD checkout. Stale FX
  (>14d, i.e. from 2026-12-31 for the 2026-12-17 table) now **keeps**
  the ₪ estimate flagged `fxStale` instead of silently dropping a
  Hebrew user to USD; only >180d refuses conversion, still flagged.
  Refreshing the rate table itself stays a dated, sourced edit.
- `ima-ui/public/embed/ima-embed.js` v1.1.0: 25 languages (was
  he/en/ar with silent English fallback). New 22 reuse site locale-pack
  keys verbatim for open/close/title/placeholder/send/thinking
  (drift-guarded by test); subtitle/greeting/you/consent/fallback/
  empty authored per language. Unsupported language → English **with
  an explicit notice** in the widget, never silent. Session/chat get
  the same bounded retry + idempotency key; timeout 30s→60s.

## Tests

`ima-ui/scripts/test-reliability-currency.mjs` — 19 checks, offline
(injected fetch/sleep): disconnect-then-success, 503/400 handling,
429 Retry-After, POST idempotency rules, never-retry credential
exchange, backoff cap, warm-up dedupe, he-IL ₪ + USD base, stale/
ancient FX honesty, priceNote date in 25 packs, embed 25-language
completeness + no English leak + locale drift guard + explicit
fallback + RTL set. Not verified: live rendered ₪ / Google sign-in
(Ori's eye), server idempotency dedupe, Render log root cause.
