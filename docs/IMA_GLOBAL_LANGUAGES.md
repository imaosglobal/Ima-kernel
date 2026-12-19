# IMA Global Languages

Ori correction, 2026-12-19: IMA must work in all languages. She is
global. Hebrew is her origin, not her limit — she is not stuck on
Hebrew, and no surface may treat Hebrew as the default person.

## Verified state (this PR)

- **UI: 25 languages**, complete key packs, device-language detection
  before and after sign-in, explicit picker persisted, RTL for
  he/ar/fa/ur, LTR otherwise: he, en, ar, es, fr, de, pt, it, ru, zh,
  ja, ko, hi, nl, pl, uk, tr, fa, ur, bn, ta, th, vi, id, sw.
  Pre-paint script sets lang/dir for all 25 so no device flashes the
  wrong direction.
- **Brain answers in the person's language** (`ima_languages.py`):
  script + stopword detection across the 25, core replies (greeting,
  thanks, identity, honest general) in each, free-first, zero external
  tokens. Before this, the brain answered only Hebrew/English and
  every other language fell back to English — that was the stuck point.
- **Currency**: region/language resolution extended (NL→EUR, PL→PLN,
  TR→TRY, ta→INR, nl→EUR). Currencies without a verified FX rate in
  the table show honest USD rather than an invented conversion; adding
  a currency requires a sourced rate and date.
- **Fallback is honest**: an unsupported device language falls back to
  English UI (never silently to Hebrew), and the picker offers all 25.

## Instant conversation translation

Goal: each speaker in their language, each listener hears their own.
Routing slice: detect per-message language (done, native), answer in
the speaker's language (done for core intents), translate a reply into
a listener's language on request. Full live voice translation remains
DOCUMENTED-PLANNED (provider landscape in the translation architecture
doc; Hebrew output limits noted there). No paid provider is enabled
without Ori's decision; free-first native answers come first.

## Adding a language

1. `ima-ui/src/locales/<code>.js` with every key from `en.js`.
2. Register in `LOCALES` + `MESSAGES` (localization.js) and the
   pre-paint list (index.html); set dir/speech.
3. Brain: detection + core pack in `ima_languages.py`.
4. Currency only with a sourced FX rate.
5. Completeness + detection tests must pass; verify live bundle.

## Toward all ~7,170 (2026-12-19)

25 full is 0.35% of 7,170 living languages (Ethnologue 2026) — a
beginning, not "all done". `ima_language_registry.py` tiers every
language full/partial/planned, accepts any device locale, resolves
exact -> bridge -> English (Hebrew only if chosen), and prioritizes
the next packs by speakers. Self-learning across 44 domains:
`ima_domain_learning.py`. Full account:
`docs/IMA_ALL_LANGUAGES_AND_SELF_LEARNING.md`.
