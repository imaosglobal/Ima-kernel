# IMA Privacy & Safety Mandate — absorption 2026-12-23 (privacy_and_safety)

Truth state: IMPLEMENTED (`ima_privacy_mandate.py` + tests), NOT live-wired,
NOT live-verified. No data moved, nothing deleted by this module, no
superiority claim. Extends `ima_memory_consent.py` (per-scope memory
consent/export/delete/tombstones); duplicate check 2026-12-23: no
privacy-mandate module in local clone (stale vs main — recheck at ship).

## What exists in the world (scan 2026-12-23, sources below)

- Confidential inference: Apple Private Cloud Compute (2024; extended to
  Google Cloud/NVIDIA confidential computing June 2026), Google Private AI
  Compute (Nov 2025, Pixel features), WhatsApp Private Processing, and
  TEE providers (Tinfoil, Privatemode, NEAR AI, Phala) — attested enclaves,
  stateless processing, published software. NVIDIA measured 96.1–98.2% of
  normal throughput for confidential DeepSeek-R1 on 8×B200 (Sep 2026).
  Attestation proves which code booted, not that it is safe; enclave
  proxies in front of lab APIs still forward prompts to the lab.
- Product toggles: history/memory persist by default at major chatbots;
  training opt-outs vary (ChatGPT data-sharing on by default on consumer
  tiers, Claude opt-in, Gemini training setting on by default 18+);
  deleted chats may linger ~30 days; temporary/incognito modes are not
  zero retention (30 days–~2 months safety copies).
- Regulation: EU AI Act Art. 50 in force 2026-08-02 — disclose AI
  interaction, machine-readable marking of generated audio/image/video/
  text (pre-Aug-2026 systems' marking grace ended 2026-12-02), emotion/
  biometric notice, deepfake disclosure; fines to €15M/3%. Digital
  Omnibus (2026-07-27) added bans on AI CSAM and non-consensual intimate
  imagery from 2026-12-02. GPAI duties since 2025-08-02.
- Personal agents 2026: approval layers and audit logs are the strong
  axis; where memory rests and who holds keys is the weak axis — mostly
  vendor cloud, policy (not cryptography) barring vendor reading.

## What is missing in the world

One portable, plain-language, revocable person-owned mandate that travels
across assistants/providers: per-data-class purposes (answer / remember /
train / share / advertise / research), retention per class, a routing
floor (on-device → confidential TEE → no-train provider), rights of third
parties described in memory who never consented, minor hard rules,
deletion proof (not just a delete button), and transparency marking.

## IMA-native creation (smallest slice, today)

`ima_privacy_mandate.py`: default answer-only (remember/train/share opt-in
per class); hard denies no mandate overrides (advertise always; train/
share of children and biometric data; minors: no train/share/advertise/
research); route-floor enforcement; third-party ask/never/notice;
consequential purposes confirm each time; revoked/expired/unknown fail
closed; per-class retention-due check; hash-chained content-free deletion
receipt; portable export/import refusing secret markers.

Deferred (need Ori / money / legal): wiring into brain+site, real TEE
provider enrolment and cost, Art. 50 marking implementation for generated
media, counsel review (GDPR/Israel privacy law, children), deletion across
real stores with receipts shown to the person.

Sources: pryv.ai/guides/confidential-ai-explained (updated 2026-12-22);
jazz.security confidential-inference explainer; blockwest.co private-AI
Dec 2026; communityofbots.com chatbot privacy guide (checked Dec 2026);
zk-f.com/ai-act-article-50; paulweiss.com Art. 50 guidelines alert
(2026-07-20); dataisource.com EU AI Act 2026-12-09; resources.rework.com
private personal agents ranking; newsroom.sgit.ai personal-agent secrets
(2026-10-06). Vendor/press claims as reported there, not independently
live-verified by IMA.
