# IMA Language & Culture Mandate — absorption 2026-12-24

Truth state: IMPLEMENTED (`ima_language_culture_mandate.py` + tests 10/10
local), NOT live-wired, NOT live-verified. No superiority claim.

## Scan — languages_and_cultures (2026-12-24)

What exists, who leads, measured evidence:

- **Coverage counts inflate.** Nine MT systems together list 464 distinct
  languages, ~6.3% of 7,021 ISO 639-3 living languages; deployed systems
  alone ~209 (Google Cloud Translation 187, Microsoft 130, DeepL 114,
  Amazon 71, Firefox 57; research MADLAD-400 416, NLLB-200 194).
  Source: https://mousse-project.org/machine-translation-language-coverage/
- **Breadth ≠ usable quality.** Meta Omnilingual MT (2026-03-17) reaches
  ~1,600 source / ~1,200 target languages, but "understands sufficiently
  well" only ~400 (vs ~200 before); human evaluation covered 57
  directions; "far from completely solving" the long tail.
  Source: https://slator.com/meta-1600-languages-ai-translation/
- **Speech is narrower than text.** Seamless: 101 languages speech-in,
  96 text, 35 speech-out; MMS-TTS covers 1,100+ in small per-language
  models. Source: https://agentgid.com/assets/seamless-communication/
- **Dialect erasure is measurable.** Grammar correction retains 26.0% of
  South Asian English markers, formalization 14.0%; a dialect-aware
  prompt raises retention to 92.0% (ACL 2026 diagnostic, 500 sentences).
  Source: https://aclanthology.org/people/shibam-mandal/unverified/
- **Cultural competence lags fluency.** CulturALL (2,610 tasks, 14
  languages, 51 regions): top model 44.48%, best open 23.68%; answering
  in English translation drops accuracy 8.08%. AMD Silo AI cultural-
  robustness set (18 models, 23 languages): bigger ≠ more culturally
  competent. Sources:
  https://lacuna.dev.tiptreesystems.com/work/culturall-benchmarking-multilingual-and-multicultural
  https://www.amd.com/en/blogs/2026/amd-silo-ai-develops-an-evaluation-set-to-test-cultural-robustne.html
- **Community ownership is the bar for endangered languages.** FLAIR at
  SFU (2026-10-27) co-develops with four Indigenous communities;
  everything co-developed remains community property; curriculum first,
  community-curated data second, ML third; UNESCO: >40% of languages
  endangered. CARE/OCAP principles govern consent and access.
  Source: https://www.sfu.ca/sfunews/stories/2026/10/flair-project-at-sfu-harnesses-ai-to-revive-indigenous-languages.html

Cost/license: research models (NLLB, MADLAD, Seamless, OMT) are openly
released in varying terms — per-model license check required before any
use; cloud APIs are paid per character. Nothing was bought or enrolled.

## What is missing in the world

One portable, revocable, person/community-owned language & culture
mandate: my language, dialect, script, formality and code-switching
preserved (never silently normalized); an honest evidenced quality tier
per language instead of a count; consent tiers separating learning from
me vs learning from my community vs training vs publishing; sacred /
protocol-restricted material never used; fallback disclosed and asked,
never silently forced to a majority language.

## IMA-native creation

`ima_language_culture_mandate.py` (provider-neutral, stdlib only):
`default_mandate`, `evaluate` (ALLOW/DENY/CONFIRM, fail-closed; hard
denies: restricted material, quality claim exceeding evidence, community
language without confirmed community authority), `resolve_language`
(disclosed fallback, never silent Hebrew/English), `quality_claim_allowed`,
hash-chained `consent_receipt`, secret-refusing export/import that cannot
weaken hard rules. Extends `ima_language_registry.py` (tiers/fallback) and
`ima_languages.py` (25 full languages) — duplicate check 2026-12-24:
no mandate module in local clone (stale vs main, recheck at ship).

Deferred: live wiring into chat/voice, per-language evidenced-tier
measurement (BOUQuET-style), dialect-retention audit of IMA's own
corrections, community-authority verification process, sign-language
tier (not scanned deeply today — UNKNOWN), license review before any
research-model use.
