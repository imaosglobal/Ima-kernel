# IMA — Free-First Intelligence

Version: 1.0 · 2026-12-18 · Status: CANONICAL (policy),
IMPLEMENTED (routing adapter, disabled by default),
PLANNED_NOT_LIVE (on-device open model, free-tier helpers)

Ori's instruction, 2026-12-18: handle the provider route **for free**
(בחינם). No billing, no signup, no keys entered, no spending.

## 1. The rule

IMA's native brain answers first, always, at zero cost. It is IMA
herself (`provider=ima-native`). Nothing external is required for
IMA to be present, remember with consent, and answer honestly.

External intelligence, if ever used, is a labeled helper — never IMA,
never her owner, never a dependency she cannot live without.

## 2. Free routes, in order

1. **Native brain (LIVE, free).** Deterministic, in-repo, zero tokens.
   This is the default and the fallback for every failure.
2. **On-device open model (PLANNED_NOT_LIVE, free at runtime).**
   A small open-weights model (e.g. a DictaLM-class Hebrew model or a
   small multilingual model) running on the user's own device via
   WebGPU/WASM. Free per use; costs are device battery/compute and a
   one-time model download, disclosed before download. No account, no
   key, no data leaves the device. Adapter interface:
   `ima_free_provider.py` (`OnDeviceOpenModelAdapter`, disabled by
   default until a model is bundled and verified on real devices).
3. **Genuinely free tiers (PLANNED_NOT_LIVE, capped).** Only if a
   provider offers a truly free tier with hard caps, no card, and no
   billing path. Honest limits: quotas are small, terms change, and a
   free tier is never a foundation — only an optional helper that can
   disappear without breaking IMA. No signup has been done; none may
   be done without Ori.
4. **Paid providers: OFF by default, indefinitely.** `MODEL_API_KEY`
   route stays unconnected. Enabling any paid route requires Ori's
   explicit approval and billing decision, spend caps and alerts
   before the first call. "Free-first" means the default never bills.

## 3. Routing decision (implemented)

`ima_free_provider.route(...)` decides, in order:

- native brain can answer → native (cost 0).
- else, on-device adapter enabled and available → on-device helper,
  labeled `provider=on-device-open-model`.
- else, free-tier helper enabled, within cap, no card on file →
  labeled helper.
- else → native honest answer ("not yet verified / I don't know yet"),
  never a canned template pretending to be a model.

Every helper reply carries its provider label. Children/family
surfaces: helpers off by default; native brain + human escalation.

## 4. What is live vs planned (truth before announcement)

- LIVE: native brain answering first, zero cost, verified live.
- IMPLEMENTED, disabled by default: `ima_free_provider.py` routing +
  adapter interfaces + tests. No network calls, no keys.
- PLANNED_NOT_LIVE: bundled on-device model (needs model choice,
  size/licence check, WebGPU/WASM runtime, real-device verification);
  any free-tier helper (needs Ori-approved signup, caps verified).
- NOT CONNECTED: `MODEL_API_KEY`, any paid provider, any billing.

## 5. תקציר בעברית

אמא עונה קודם בעצמה, תמיד, בחינם. עוזר חיצוני הוא רק עוזר מסומן,
לעולם לא אמא עצמה ולא תלות. המסלול החינמי הבא הוא מודל פתוח על
מכשיר המשתמש. שכבות חינם של ספקים מוגבלות ומשתנות — לא בסיס.
מסלול בתשלום כבוי כברירת מחדל, בלי מפתח ובלי חיוב, עד החלטה
מפורשת של אורי.
