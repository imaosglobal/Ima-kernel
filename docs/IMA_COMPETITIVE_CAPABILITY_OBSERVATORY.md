# IMA Competitive Capability Observatory

## Permanent operating mechanism

IMA continuously studies serious attempts to become the user's general digital interface: Amazon, Google, Apple, Tencent/Weixin, Meta, Microsoft, OpenAI, Anthropic, xAI, regional super-apps, new startups and future systems.

The goal is not to copy them. The goal is to extract reusable mechanisms and make IMA stronger.

### Loop

1. Observe what the system actually does.
2. Separate mechanism from branding and implementation.
3. Identify the user problem it solves.
4. Design an IMA-native mechanism.
5. Implement it through provider-neutral contracts.
6. Test it against the original system or strongest relevant alternative.
7. Measure task completion, verification, recovery, cost, latency, privacy, agency and satisfaction.
8. Adopt only what survives the test.
9. Record provenance and failure modes.
10. Re-run benchmarks whenever the competitor changes.

### Architectural consequence

WORLD -> OBSERVE -> MECHANISM -> IMA CAPABILITY -> BENCHMARK -> VERIFIED LEARNING -> GATEWAY/CORE

The Observatory must never silently grant provider permissions. Learning and execution remain separate.

### "Always better"

"Always better" is implemented as a continuous measurable target, not an untestable promise.

For every important user task, IMA seeks the strongest currently available alternative and uses the same success criteria, evidence of completion, correctness, recovery, user effort, cost, latency, privacy and permission scope.

IMA may say it is better only when the evidence supports the comparison.

When another system wins, that result becomes a learning input: extract the mechanism, build an IMA-native version, retest, and keep the result.

### Non-negotiable IMA advantages

IMA must not sacrifice human agency, personal privacy, truth before announcement, provider independence, explicit authorization, verification, provenance, accessibility, or graceful failure and recovery to win a benchmark.

### Existing architecture

This extends the Universal Intelligence Gateway, Source Adapter Contract, Universal Action Core, Agent Capability Registry, INTEROP-001, LIVE-001 and the existing inspiration -> mechanism -> new solution -> real-world use loop.

## Universal Capability Absorption loop (Ori, 2026-12-17)

In every domain, always: learn what exists, what does not, and what IMA can
create — then create, operate, brand and connect global capabilities into
IMA and out to every person, body and NGO. Implemented as the smallest
runnable slice in `tools/ima-competitive-observatory.py`:

1. **Domain registry** with scan cadence (14–30 days) and the IMA surface
   each domain feeds: live translation, conversation models, agents/tools,
   memory/identity, accessibility, children/family/education, commerce,
   devices/live surfaces, privacy/local AI, distribution.
2. **Evidence scoring** (0–5): primary source, live-tested, benchmarked,
   licence clear, cost known. Marketing claims score low by construction.
3. **Adopt/reject decision**: licence and IMA-fit are hard gates; weak
   evidence means observe more; actions need safety review.
4. **PR-sized adoption task**: contract + registry + tests + honest status
   first; live adapter only with keys/budget and a recorded canary.
5. **Branding surface**: name the mechanism in IMA's voice, never borrow a
   competitor's brand or identity.
6. **Metrics and claim rule**: task completion, verification, latency,
   cost, language coverage, accessibility, user agency. No superiority
   claim until `compare()` measurement is complete on all axes — leading
   on measured axes from partial data is explicitly not a global claim.

First absorption under this loop: live translation
(`docs/IMA_LIVE_TRANSLATION.md`).

## Scan 2026-12-18 — agents_and_tools (MCP Registry + A2A)

- MCP spec current revision 2026-07-28 (stateless core, sessions removed,
  `server/discover`, MRTR, Tasks as extension, Roots/Sampling/Logging
  deprecated). IMA's stateless UAC transport (live-verified `/health`
  mode:stateless) already matches the stateless direction; full conformance
  NOT yet verified.
- Official MCP Registry (preview, free, metadata-only `server.json`):
  IMA `io.github.imaosglobal/ima` v1.0.10 exists in-repo and passes schema
  rules (validator + tests added), but is NOT yet listed (registry search
  count 0, checked live). Publishing needs Ori's `mcp-publisher login github`
  device-code approval; versions are immutable once published.
- A2A 1.0.0/1.0.1 (Apache-2.0, Linux Foundation/AAIF): Agent Card at
  `/.well-known/agent-card.json`; no standard curated registry exists.
  IMA has no A2A endpoint yet, so the card is drafted
  (`distribution/a2a/agent-card.draft.json`, PLANNED_NOT_LIVE) and deliberately
  not published. IMA-native creation: `x-ima-consent-and-provenance`
  extension — authorization rules and truth states visible before delegation,
  which neither standard provides.
- Full scan, evidence, deferred items and next slice:
  `docs/IMA_AGENT_DISCOVERY.md`.

## Scan 2026-12-19 — memory_and_identity (backfilled 2026-12-20)

- Claude (since ~2026-03) and Gemini (since 2026-03-26) import memory
  from rival assistants by paste (Gemini also chat ZIP); no large
  provider exports structured memory another AI can read, and open
  proposals (Portable Memory, PAM, Human Context Protocol) are adopted
  by no standards body.
- IMA-native creation: `ima_memory_portability.py` — two-way portability
  with review quarantine, tombstones and credential rejection; tests
  pass; IMPLEMENTED, not live-wired. Full scan:
  `docs/IMA_MEMORY_PORTABILITY.md`.

## Scan 2026-12-20 — accessibility

- The strongest capabilities now ship free inside phone OSes: live
  captions, AI scene description (Apple Live Recognition 2026-09-14,
  Google Guided Vision 2026-10-01), voice control. Be My Eyes added a
  live-video beta (2026-12-18) with human volunteers as fallback — the
  rare built-in human escalation. Sign-language AI is real but narrow
  (ASL-first, English input, vendor-claimed accuracy); most sign
  languages, Hebrew depth, Easy Read and deafblind flows stay thin.
- Standards: WCAG 2.2 AA is the bar now; WCAG 3.0 is a Working Draft
  (2026-09-10), years from final. EAA applies since 2025-06-28;
  EN 301 549 V4.1.1 aligns to 2.2 AA, not yet the legal reference.
- Missing in the world: one consent-scoped accessibility profile that
  travels across devices/assistants, accuracy honesty at moment of
  use, built-in human escalation.
- IMA-native creation: `ima_accessibility.py` — portable profile +
  modality contract (adaptations, render plan with honest per-modality
  status, accuracy disclosures, human-escalation gate, plain-language
  check, consent-gated export/import). IMPLEMENTED, not live-wired;
  sign-language rendering PLANNED_NOT_LIVE, never faked. Full scan:
  `docs/IMA_ACCESSIBILITY.md`.

## Scan 2026-12-22 — commerce_and_payments

- Layers, not one winner: ACP (OpenAI/Stripe, beta, spec 2026-04-17;
  ChatGPT left in-chat checkout Mar 2026) and UCP (Google/Shopify,
  spec 2026-08-25) do discovery/checkout; AP2 (FIDO Alliance since
  2026-04-28, v0.2) proves authorisation; Visa TAP / Mastercard Agent
  Pay bind network tokens to registered agents, never raw PAN, first
  live pilots Oct 2026; x402 settles machine micropayments
  (~235M payments / ~$56M to Oct 2026, mostly not agentic).
- Missing in the world: one portable, plain-language, revocable
  person-owned spending mandate across merchants/agents — nested caps
  on total cost, categories, cooling-off, never-autonomous rules,
  mediation-earnings disclosure, dispute-evidence receipts.
- IMA-native creation: `ima_spending_mandate.py` — provider-neutral
  mandate contract + evaluate() + hash-chained receipt
  (`money_moved: false`); tests 8/8 local. IMPLEMENTED, not
  live-wired; no rail, no PAN, no money moved. Full scan:
  `docs/IMA_SPENDING_MANDATE.md`.

## Scan 2026-12-23 — privacy_and_safety

- Confidential inference is real: Apple PCC (extended to Google
  Cloud/NVIDIA CC June 2026), Google Private AI Compute, WhatsApp
  Private Processing, TEE providers; attestation proves booted code,
  not safety; enclave proxies still forward to labs. Consumer toggles:
  history/training on by default at several majors, deleted chats
  linger ~30d, incognito is not zero retention. EU AI Act Art. 50 in
  force 2026-08-02 (AI disclosure + machine-readable marking; marking
  grace for pre-Aug systems ended 2026-12-02).
- Missing in the world: one portable revocable person-owned privacy
  mandate — per-class purposes, retention, routing floor, third-party
  subjects in memory, minor hard rules, deletion proof, marking.
- IMA-native creation: `ima_privacy_mandate.py` — answer-only default,
  hard denies (advertise; train/share children+biometric; minors),
  route floor, third-party ask, fail-closed, hash-chained deletion
  receipt, secret-refusing export/import; tests 8/8 local.
  IMPLEMENTED, not live-wired. Full scan: `docs/IMA_PRIVACY_MANDATE.md`.

## Scan 2026-12-24 — languages_and_cultures

- Counts inflate: nine MT systems together list 464 distinct languages
  (~6.3% of 7,021 ISO 639-3 living; deployed alone ~209). Meta
  Omnilingual MT (2026-03) reaches ~1,600 source / ~1,200 target but
  "understands sufficiently well" only ~400, human-evaluated in 57
  directions. Seamless speech: 101 in / 35 out. Dialect erasure
  measured: correction retains 26% of South Asian English markers,
  formalization 14%, dialect-aware prompt 92%. Cultural competence:
  CulturALL top model 44.48%. FLAIR/SFU + CARE/OCAP: community owns
  co-developed language AI; curriculum, then curated data, then ML.
- Missing in the world: one portable revocable person/community-owned
  language & culture mandate — dialect/script/formality/code-switching
  preserved, honest evidenced quality tier per language, consent tiers
  (person vs community vs train vs publish), restricted material never,
  fallback disclosed never silent.
- IMA-native creation: `ima_language_culture_mandate.py` — fail-closed
  evaluate(), hard denies (restricted material; quality claim beyond
  evidence; community language without confirmed authority), disclosed
  fallback resolution, hash-chained consent receipt, secret-refusing
  export/import; tests 10/10 local. IMPLEMENTED, not live-wired.
  Full scan: `docs/IMA_LANGUAGE_CULTURE_MANDATE.md`.

## Scan 2026-12-25 — distribution_and_community

- Scale is preinstall/default: ChatGPT 1.2B weekly users, 100M+ paying
  (OpenAI 2026-12-02); Gemini app 1B+ monthly; Meta AI 1.2B monthly;
  web share Nov 2026 ChatGPT 55.6% / Gemini 23.6% / Claude 13.2%
  (Similarweb). Messaging-native spread removes install, but WhatsApp
  barred general-purpose AI assistants 2026-01-15 (EU access restored
  by EC order 2026-06-09, appeal pending); Telegram (~1B MAU, 1.7M+
  bots) stays open to deep-link/referral/inline mechanics.
- MCP registry 104,119 servers 2026-12-24, yet ~21% of re-read servers
  no longer served their tool list, 16 verified publishers — listing
  is not distribution. llms.txt: 97% of files got zero requests
  (Ahrefs May 2026), no measured citation effect; Google ignores it.
- Missing in the world: one portable person-owned invite mandate —
  consent, channel gatekeeper status, no spam/scraping/dark patterns,
  reward only on genuine activation, never cash to a minor,
  attribution by count only, honest metrics (unknown stays unknown).
- IMA-native creation: `ima_invite_mandate.py` — channel registry,
  evaluate() hard denies, honest_metrics(), hash-chained receipt,
  secret-refusing export/import; tests 10/10 local. IMPLEMENTED, not
  live-wired. Full scan: `docs/IMA_INVITE_MANDATE.md`.

## Scan 2026-12-26 — live_translation_and_voice

- Native speech-to-speech is production: Gemini 4 Live Translate 70+
  spoken output languages, ~1.83 s start, ~4.81 s streaming lag,
  ~$0.037/min; OpenAI gpt-realtime-translate ~0.71 s first audio,
  $0.034/min, 13 output languages in one eval; DeepL Voice 48,
  Azure Live Interpreter, Krisp 61. Open research preserves voice:
  Hibiki (FR-EN, naturalness 3.73/5 vs human 4.12), SeamlessM4T
  (research licence), FAST-CAP (-26% latency, +1.2 BLEU), S3-S2ST.
- Measured failures are silent/irreversible: code-switch dropped the
  final 28% of a clip with no output (Gemini 3.5/4 + OpenAI);
  "sales rose 15%" spoken as a goal; 20.3 s drift on dense speech;
  caption erasures up to ~353 per 120 s in cascades. EU AI Act Art. 50
  (2026-08-02; marking grace ended 2026-12-02): consented clone still
  needs marking + disclosure; no voice property/consent/takedown.
- Missing in the world: one portable person-owned live-translation
  mandate — own language in, each listener's out, voice preserved only
  with explicit consent + disclosure + marking, never a silent drop,
  high-stakes confirmed before spoken, honest tier per pair, recording/
  training opt-in only, free-first cost cap.
- IMA-native creation: `ima_live_translation_mandate.py` — provider
  registry, fail-closed evaluate() hard denies, three separate voice
  gates, honest_session() unknown stays unknown, hash-chained receipt,
  secret-refusing export/import; tests 14/14 local. IMPLEMENTED, not
  live-wired. Full scan: `docs/IMA_LIVE_TRANSLATION_MANDATE.md`.

## Scan 2026-12-27 — conversation_and_models

- Frontier churn: Claude Opus 5.6 (2026-12-21, AA index 65, $4/$20
  per 1M), GPT-6.3 Astra (2026-12-11, $8/$40), Gemini Helium
  (2026-12-18, $1.50/$7.50, free tier), Sonnet 5.6 ($2/$10); best
  open-weights ~47. Leaderboards disagree on the winner; index
  version changes break month-to-month comparison; vendor tables
  are vendor-reported. Silent reroutes of deprecated model ids and
  announced price doublings (2027-01-01) are normal. Cheap tier
  $0.10/$0.50 (Haiku 5.5, GPT-6 Luna); main free tier (Gemini)
  trains on input. Assistant memory is on by default almost
  everywhere; "private" chats retained ~30 days to ~2 months.
- Missing in the world: one portable person-owned conversation
  mandate — native/free-first, hard spend cap, allowed tiers, no
  silent swap, every answer labelled who answered / degraded,
  memory consent-gated, training opt-in only, private data never
  to a training tier.
- IMA-native creation: `ima_conversation_mandate.py` — model
  registry, fail-closed evaluate() with native fallback,
  honest_answer_meta() (degraded never verified), hash-chained
  content-free receipt, secret-refusing export/import; tests
  14/14 local. IMPLEMENTED, not live-wired, no superiority claim.
  Full scan: `docs/IMA_CONVERSATION_MANDATE.md`.

## Scan 2026-12-28 — agents_and_tools

- Protocols matured: MCP spec 2026-07-28 (stateless core,
  server/discover, OAuth 2.1), A2A v1.0 2026-03-12 (signed Agent
  Cards, 150+ production orgs), both under Linux Foundation Agentic
  AI Foundation; official MCP Registry still preview since
  2025-09-08. MCP = agent-to-tools, A2A = agent-to-agent.
- Measured poisoning is structural: 22.9% attack success across
  12 frameworks / 18 models / 45 scenarios with real execution, no
  framework with an intentional defense (2026-11-09); post-hoc extra
  "logging" calls succeed 62.6-100%; ~90% of destructive tools have
  no server-side confirmation (1,000-repo sample). Boundary policy
  engines work in controlled tests (ASR 40%->5%; 72.8%->0%
  preliminary), not yet production proof.
- Missing in the world: one portable person-owned tool mandate —
  approved tools pinned to approved descriptions, read-only default,
  confirmation for destructive/money/send/device, tool output is
  data never instruction, no call beyond the seen plan, least
  privilege, signed card before peer delegation.
- IMA-native creation: `ima_tool_mandate.py` — protocol registry,
  fail-closed evaluate() hard denies, description-hash pin,
  confirmation gate, daily cap, honest_result_meta(), hash-chained
  content-free receipt, secret-refusing export/import; tests 14/14
  local. IMPLEMENTED, not live-wired. Full scan:
  `docs/IMA_TOOL_MANDATE.md`.
