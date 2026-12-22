# Consent measurement + retention / fun first minute

Ori, 2026-12-22 (dramatic acceleration, slices C+F). Audit item 8:
"Aggregate measurement users/installs/retention (consent, no identifiers)"
— with the honesty correction that aggregate events measure *activity*,
never people, so `users`/`retention_d30` stay `null` until a method
that can actually know them exists.

## What already existed (checked first, reused, not duplicated)

- Growth #251–#253: attribution, first-answer share. Chat-computer
  package (2026-12-22, unshipped): presence chips, delight chips after
  the first answer, `invite()` (`ref=family`), `delightShare()`
  (`ref=first-minute&utm_campaign=ima-delight`), event names
  `ima_visit / ima_first_answer / ima_share_clicked / ima_invite_family
  / ima_feedback{type:store_order_intent}`.
- Metrics #232–#233: `docs/metrics/dashboard.json`
  (`ima-metrics-dashboard/1`), `outside.* = null` = unknown.
- Storage keys: `ima-presence-chat-v1` (chat), `ima-computer-workspace-v1`
  (#239 workspace). Both reused read-only.
- Daily generation: `ima_recursive_self_improvement.py` registry +
  `docs/metrics/2026-12-22-rsi-first-cycle.json`
  (`ima-gen-2026-12-22.1`, adopted locally, not live).

## The gap this closes

`ima-ui/src/services/analytics.js` currently sends a persistent
`anonymous_id`, timezone, locale and path, and loads GA4 — with **no
consent gate**. That is tracking, and it contradicts her identity
(explicit authorization, children first, validated ≠ publishable).
This slice adds the consent-first aggregate layer; wiring it must also
gate/remove the identifier path (see Gates — that edit touches
analytics.js and needs its own review, it is not smuggled in here).

## Measurement (`ima-ui/src/consentMeasurement.js`)

- Explicit tri-state consent (`ima-measurement-consent-v1`:
  granted/denied/unasked), asked **once, after the first answer** —
  never at the door, never again after either answer. Revoking erases
  local counters. Silence/sign-in/chat use are never consent.
- Five aggregate events only: `arrival, first_answer, return, share,
  order_intent`, mapped from the existing event names; unmapped events
  (e.g. `ima_login`) are dropped, never forwarded free-form.
- Allowlisted dimensions only: day (`YYYY-MM-DD`), language code,
  source enum. Identifiers, email, name, path, timezone, timestamps
  and free text are stripped by construction; storage holds counters,
  not an event log.
- Aggregation suppresses cells below 5 (`null`, counted as suppressed);
  rates stay `null` without a real denominator.
- `dashboardWithMeasurement()` flips `measurement.status`
  unknown → measured only when a total passes the threshold, and never
  relabels events as users. Schema:
  `docs/metrics/measurement-schema.json`.
- No network in the module: `flushAggregate(storage, sink)` hands the
  counter payload to an injected sink. Choosing/running that sink
  (endpoint, retention, aggregation job) is a separate decision.

## Retention / fun first minute (`ima-ui/src/retentionFirstMinute.js`)

- Chips in chat, not tabs: continue-learning (from the existing local
  chat history — the last thing the person asked, never sent anywhere)
  or learn-something-new, plus "what improved in you today?".
- The share moment is earned: share + family-invite chips appear only
  **after** a real first answer, reusing the exact existing
  `ref=family` / `ref=first-minute` URLs so attribution keeps working.
- "What improved today" speaks the daily generation in her maternal
  voice (he/en) and tells the truth about status: prepared/adopted
  locally is *not live yet*, said plainly; `LIVE_VERIFIED` flips the
  line. No generation = honest "not yet today", never an announcement.
- Warm return greeting from a local last-visit **day** only (no
  timestamp, never sent); the aggregate `return` count is separate and
  consent-gated.
- Chat commands she understands herself: מה השתפר אצלך היום /
  what improved in you today, להזמין משפחה / invite family,
  נמשיך ללמוד / continue learning. Everything else falls through to
  her brain, as before.

## Wiring (ship session, after chat-computer package)

1. `PublicApp.jsx`: render `firstMinuteChips()` where delight chips
   render; try `parseRetentionCommand()` beside `parseChatCommand()`;
   show consent ask once when `shouldAskConsent()`; call
   `recordAggregateEvent()` at the existing `trackImaEvent` sites.
2. `services/analytics.js`: gate behind consent and remove
   `anonymous_id`/GA4 identifier path, or stop calling it for these
   events — privacy review before ship, not bundled silently.
3. Daily generation data: replace the `DAILY_GENERATION` constant with
   the registry export when RSI persistence lands; keep status honest.

## Tests

`node ima-ui/scripts/test-measurement-retention.mjs` — consent gate,
revoke-erases, ask-once, event mapping, PII stripping, no-identifier
storage shape, small-cell suppression, rates, flush, dashboard
unknown→measured with users staying null, share-after-answer,
continue-learning key reuse, what-improved he/en + status truth,
return greeting.
