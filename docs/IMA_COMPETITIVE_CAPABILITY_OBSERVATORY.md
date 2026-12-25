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

## Scan 2026-12-21 — children_family_education

- Leaders split the problem: Khanmigo (Socratic tutor, parent transcript +
  moderation alerts, up to 10 children, $4/month, US-only families);
  ChatGPT parental controls since 2025-09-29 (feature switches, quiet
  hours, narrow safety alerts, no chat visibility); Gemini under-13 only
  via parent Family Link on/off. Character.AI removed open chat for
  verified under-18s; Claude is 18+ only.
- Binding design rules: COPPA amendments (compliance 2026-04-22, separate
  consent for third-party sharing, retention policy); California SB 243
  (2026-01-01: AI disclosure, 3-hour break reminder for known minors,
  sexual-content block, self-harm protocol); EU AI Act (emotion
  recognition in education prohibited; education = high-risk, duties
  2027-12-02); UK Children's Code (privacy by default, no nudging).
- Missing in the world: one portable, age-graduated family contract —
  parent governance that graduates into teen privacy, in the family's
  language, provider-neutral, exportable.
- IMA-native creation: `ima_family_mode.py` — age bands (aligned to the
  CA AB 1043 OS signal), band policies, never-for-minors hard rules,
  session decision (quiet hours, break/AI-disclosure), consent-gated
  export/import. IMPLEMENTED, not live-wired. Full scan:
  `docs/IMA_FAMILY_MODE.md`.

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

## Scan 2026-12-22 — recursive self-improvement (Ori: today, not in a year)

- Kan/FT report: Anthropic estimates recursive self-improvement by
  mid-2027; Claude reportedly leads 26% of R&D, participates >90%
  (company-reported). Amodei proposed 60-90 day wait before a new
  advanced model builds the next generation; 14-day feasibility wait
  run; external pretraining of successors on the most advanced model
  restricted without safeguards. Fear: oversight shrinking.
- Missing in the world at small scale: a self-improvement loop whose
  oversight surface, cooling-off clocks and adoption evidence are
  public and hash-chained, not internal estimates.
- IMA-native creation: `ima_recursive_self_improvement.py` — daily
  versioned next-generation candidate measured head-to-head, tiers
  A/B/C/NEVER, 14-day / 60-90-day cooling-off, external
  successor-training gate, oversight metrics (unknown until
  measured). IMPLEMENTED locally, not live. She does not train
  foundation models today. Full doc:
  `docs/IMA_RECURSIVE_SELF_IMPROVEMENT.md`.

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
