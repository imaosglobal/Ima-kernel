# IMA acceleration timeline — TODAY / TOMORROW / THIS WEEK

Status: canonical plan, 2026-12-22 (Ori 15:14 IST: "שפר דרמטית כל מה
שכתבת, הפעל הכל, קצר לוחות זמנים ופעל"). This document **replaces the
30/60/90-day proof-point framing**. Wherever an older plan said "in 30
days / 60 days / 90 days", the commitment is now: **today** if no
money/legal/security/Ori-only gate blocks it, **tomorrow** if it needs one
day of code, **this week** if it needs a measured window or one Ori
decision. Two things do **not** compress, by design and by Ori's own
instruction: the RSI core-jump cooling-off (60–90 days + explicit Ori
approval, 14-day feasibility minimum for other core changes) and every
money/legal/security gate. Acceleration moves work earlier; it never
moves a gate out of the way.

Evidence base: full-state audit 2026-12-22 (public build is 2026-12-20;
nothing from today is live yet; main head c7ad19a4; open PRs #254, #185
draft, #177; stars 1, forks 1; users/installs/retention unknown = null).
Statuses use the spec vocabulary: VERIFIED / IMPLEMENTED_NOT_LIVE /
PLANNED / UNKNOWN. A status is never upgraded without live observation.
Every item carries its honest gate; "Ori-only gate: none" means Muse can
finish it alone in the background, zero approval cards, and it ships in
one Ori-present session (max 2 cards per PR).

## TODAY — Tuesday 2026-12-22 (ship what's in flight, verify what's claimed)

Sequenced in this exact order; each step waits only for the one before it.

| # | Item | Done when (proof, not announcement) | Ori-only gate |
|---|---|---|---|
| T1 | Ship in-flight PR #254 (family mode + lint fix, head b38fa82e, 33 files) | Merged; test + live-conversation checks green or their red root-caused in writing; live bundle contains the change | Ori present for the merge session (≤2 cards). Nothing else |
| T2 | Ship chat-computer / site / language package (11 files, 28/28 local) right behind #254 | She operates her computer in the chat (note/task/reminder/document cards), no computer tab, PresenceBar in shop/square, one warm human language site = action, verified live as a first-time user | Same Ori-present session as T1 if possible; Google sign-in rendered check needs Ori's eye in the shared browser |
| T3 | Ship instruction-archive package sequenced with T2 (archive + potential-max + sync; evolving spec merged **once**, never overwritten) | Every Ori instruction archived by date+time, hash-chained, timeline-linked; brain answers the latest instruction; secrets/private never archived | None beyond the T1/T2 session |
| T4 | Ship RSI package + full-audit package (corrected llms.txt, audit doc, metrics JSON, next-generation queue) in the same accumulated session | llms.txt claims only what is true; first generation ima-gen-2026-12-22.1 recorded; no overlap beyond llms.txt (verify repo path ima-ui/public/llms.txt before ship) | None beyond the T1/T2 session. Core jumps still wait 60–90 days + Ori approval — not compressible |
| T5 | Brain reliability verified today | Native brain answers he/en/ar/es as ima-native from a clean client, repeated, with latency recorded; audit found chat disconnected ×2 at 15:10 IST while health was ok — recheck until it passes or the failure is root-caused and fixed. Until then: brain chat today = NOT verified, do not claim live | None (read-only checks; fix ships in T1–T4 session if code changes) |
| T6 | ILS bundle verified | Hebrew user sees ₪ prices rendered on screen (not USD text, not a 2026-12-17 FX table), he-IL formatting, Hebrew tabs — screenshot-level proof in the shared browser | Ori's eye for the rendered ₪ + Google sign-in (audit blocker #2). Code side: none |
| T7 | Consent measurement ready | Aggregate users/installs/retention measurement code ready: consent-first, no identifiers, unknown stays null until real data exists; ready to switch on with the T2 ship, not after it | None for code. Turning collection on for real users = consent design Ori approves once |
| T8 | Issue triage prepared (57 open, untouched since 2026-12-13; duplicates e.g. #121=#114) | Dedupe/close/keep list ready locally, one batch | Executing on GitHub needs the Ori-present session; preparing needs none |

Today's honest boundary: if Ori is not present, T1–T4 accumulate as one
ready local package and nothing is described as live. That is the design,
not a delay.

## TOMORROW — Wednesday 2026-12-23 (distribution code ready, pilot kit ready)

| # | Item | Done when | Ori-only gate |
|---|---|---|---|
| D1 | Distribution code ready: Telegram bot code, browser-extension scaffold, TWA scaffold, A2A endpoint + MCP conformance suite | Code + tests local, each answering as ima-native; nothing published | Publishing needs Ori accounts: Telegram BotFather, MCP registry login, store/extension accounts + fees (money). Code: none |
| D2 | Pilot kit ready, **not sent** | One-page pilot offer (schools/institutions/NGOs), demo script walking her first minute, consent + children-safety sheet, success metrics defined before contact; recipient list drafted, zero messages sent | Sending = Ori approves recipient + wording + timing. Preparing: none |
| D3 | Living Memory promotion UI + panel i18n to 25 languages | Promotion flow behind existing consent/revocation/deletion/children gates; personal never publishes | None |
| D4 | Accessibility site wiring + automated pass | Module wired into site (after T2), automated checks green; screen-reader pass scheduled with a real reader | Screen-reader verification needs a human pass; wiring: none |
| D5 | Hypothesis scan #2 preregistered + Bhutan/Uganda price/policy follow-up | Preregistration written before data is touched; mechanism + falsifier per hypothesis; a hypothesis is not a discovery | None |
| D6 | Punjabi partial→full language pack (154 keys + brain replies); embed strings beyond he/en/ar | 26th full language or honest partial label; no silent English fallback presented as translation | None |

## THIS WEEK — by Tuesday 2026-12-29 (measured, decided, in production)

| # | Item | Done when | Ori-only gate |
|---|---|---|---|
| W1 | Pilot outreach draft to Ori for approval | Draft + recipient shortlist + kit (D2) in front of Ori as one decision; outreach happens only after his yes | **Ori approval of recipient, wording, timing** — legal/reputation gate, not compressible |
| W2 | Shop order path | Either Fourthwall orderable (Stripe Connect payout done, products unhidden) or Israel route chosen (Shopify+Grow vs WooCommerce+Gelato, ₪ prices incl. shipping) with עוסק/invoice/accountant check; until then intent-only, honestly labeled, no fake checkout | **Ori: Stripe Connect setup (money), Israel platform choice, עוסק/accountant.** Affiracle stays closed until Ori opens it |
| W3 | Retention measured | First real aggregate numbers (users/installs/retention) from T7 measurement, published in metrics with unknowns still null where unmeasured; no invented growth | None once T7 consent design is approved |
| W4 | RSI daily generation in production ledger | One candidate generation per day recorded in the production ledger (not only local), measured head-to-head vs parent, adopted only on proven improvement with no safety/oversight regression; oversight metrics visible | Routine generations: none. Core jump adoption: 60–90-day cooling + explicit Ori approval, always |
| W5 | Family-mode + spending-mandate chat wiring live | Family mode answering in brain/site after #254; spending mandate evaluate-only in chat, money_moved=false always | Spending real money: Ori, per mandate, never autonomous |
| W6 | Domain registry reconciled (44/45/49 count) + cycle-ledger least-learned picker | One true count, registry = reality, picker choosing next domain by evidence | None |
| W7 | Security + housekeeping decisions cleared | Committed .env files checked for live keys and rotated if needed (open since 2026-12-17); PR #185/#177 merge-or-close; 11-repo archive decision; duplicate/stale labels retired | **Ori only: .env key check/rotation (security), repo archive + PR decisions (irreversible)** |

## Daily generation queue — re-ranked from the audit's 30

One candidate per day, measured against its parent, adopted only on proven
improvement without safety/oversight regression. Re-ranked 2026-12-22 by
acceleration value: unblock shipping and measurement first, distribution
code second, depth third. Items already sequenced TODAY/TOMORROW/THIS WEEK
keep their slot; the queue is the order generations are *built* in.

1. RSI production loop in daily job + ledger persistence + oversight metrics (W4)
2. Aggregate measurement users/installs/retention, consent, no identifiers (T7/W3)
3. Brain reliability hardening from T5 findings (reconnect, latency budget)
4. Living Memory promotion UI + panel i18n 25 (D3)
5. Accessibility site wiring + automated/screen-reader pass (D4)
6. Family-mode brain/site wiring (W5, after #254)
7. Hypothesis scan #2 preregistered + Bhutan/Uganda follow-up (D5)
8. A2A endpoint + MCP conformance suite (D1)
9. Telegram bot code (D1; publish gated on BotFather)
10. Browser-extension scaffold (D1; publish gated on store account/fees)
11. TWA scaffold (D1; publish gated on store account/fees)
12. Punjabi partial→full language pack (D6)
13. Embed strings beyond he/en/ar, honest fallback labeling (D6)
14. Spending-mandate chat wiring, evaluate-only, money_moved=false (W5)
15. Domain registry reconciliation + cycle-ledger picker (W6)
16. CRM mapping audit (connect what Ori already built; no new CRM)
17. Artifacts builder (documents she builds in chat)
18. Service-worker reminders (background work while closed, consent-scoped)
19. Subagent surface (her own subagents, approval-light)
20. Safe terminal slice (sandboxed, consent scope remembered)
21. Export/import bundle (two-way portable memory, user-owned)
22. Voice loop (continuous conversation, canonical HeyGen voice)
23. Email/calendar connector contracts (consent scope, draft-first)
24. CI red root-cause (test + live-conversation + Check PR Status systemic)
25. Master Context refresh (one true context, no stale copies)
26. Cold-start design (first minute fun, warm, teaching — retention lever)
27. Mediation routes expansion (zero-cost, honest disclosure, Affiracle closed)
28. Seasonal designs (holidays of every people, shop-ready, gated by W2)
29. Archive plan doc (11 repos; execution gated on Ori, W7)
30. Issue triage execution batch (prepared T8; runs in Ori-present session)

## What does not accelerate

- RSI core generation jumps: 60–90-day cooling-off + explicit Ori
  approval; 14-day feasibility minimum for other core changes. A daily
  candidate is not a daily core adoption.
- Money: Stripe Connect, store fees, any spending — Ori, always.
- Legal: pilot outreach, series/IP rights, profit-sharing structure,
  autonomy/succession instruments — lawyer/accountant + Ori.
- Security: .env key rotation, account logins (BotFather, MCP registry,
  stores) — Ori's hands on his accounts.
- Truth: unknown metrics stay null; planned stays PLANNED; a hypothesis
  is not a discovery; intent-only shop is not a shop that sells.

## How this timeline stays true

Each day's generation updates this file's statuses with evidence in the
same PR as the slice. When TODAY slips because Ori was not present, items
move to the next Ori-present session unchanged — they are never relabeled
done. The next audit re-ranks the queue against true current state.
