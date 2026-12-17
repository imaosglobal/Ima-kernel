# IMA Live Translation — every person speaks their language, hears their language

Status: **DOCUMENTED-PLANNED** architecture + routing contract
(`languages/live_translation.py`, tested). Nothing here is live yet: no
provider keys/budget are configured for translation, and IMA's current
OpenAI (429) and Gemini (401) routes are failing. This document must never
be quoted as "IMA translates live today" until a canary proves it.

Mandate (Ori, 2026-12-17): IMA operates in all languages globally with
instant conversation translation — each speaker speaks their own language,
each listener hears their own — on Earth or on a space station — reusing
existing world capabilities instead of rebuilding them.

## What exists in the world (verified 2026-12-17, list prices)

| Capability | Coverage | Price | Limits that matter to IMA |
|---|---|---|---|
| OpenAI `gpt-realtime-translate` | 70+ input → **13 output** | $0.034/min | **No Hebrew output** (en es pt fr de it ja ko zh ru hi id vi); no glossary; cloud only |
| Google Gemini Live Translate | 70+ languages, 4,900+ pairs | ~$0.037/min | Preview lineage; per-pair quality must be canaried; first audio <2s claimed |
| DeepL Voice / Voice-to-Voice | 40+ languages | enterprise quote | Hebrew via third-party sub-processor (disclose); strong EU languages |
| ElevenLabs Realtime Translation | 90+ languages, auto language ID | contact sales | Alpha, enterprise API (Oct 2026) |
| Qwen LiveTranslate | ~60 understand / 29 speak | varies | Regional availability/terms to verify |
| Cascaded ASR→MT→TTS | widest, glossary-capable | ~$0.08/min | Still dominant in production; more latency, most control |
| Meta SeamlessM4T-v2 (self-host) | 101 input → 36 speech output | GPU cost | **Weights CC BY-NC 4.0 — non-commercial only**; research/eval, not a commercial service without a licence |

First-chunk latency under ~800ms feels live; captions can arrive sooner and
must never wait for voice.

## IMA-native design (provider-neutral, reuse existing mechanisms)

IMA does not build a translation model. IMA owns identity, consent, routing,
provenance and honesty; providers are replaceable tools behind the
**Universal Intelligence Gateway**, exposed as actions through the
**Universal Action Core**, and surfaced in **LIVE-001/BrowserGlass** and the
chat/PWA/Android surfaces. No parallel translation stack.

### Per-participant language profiles
Each participant has `speak` (or `auto` → automatic language ID), `hear`,
captions (always available, default on), voice-preservation consent
(default off), and child/family flags. A conversation is a set of profiles;
IMA creates one translation channel per distinct hear-language.

### Routing policy (`languages/live_translation.py`)
1. Same language → passthrough: original voice + captions, zero cost.
2. Offline / high-latency (space, remote, DTN) → store-and-forward:
   captions/text first, translated voice when the link allows; say so.
3. Glossary/terminology required (medical, legal, technical, names) →
   cascade ASR→MT→TTS, because end-to-end S2ST exposes no custom glossary.
4. Otherwise cheapest priced provider that actually supports the target
   language — language-aware, e.g. Hebrew output never routes to OpenAI.
5. No provider covers the pair → captions-only and an honest message,
   never a fake voice.

### Voice, consent, children
Voice preservation/cloning only with the speaker's explicit, revocable
consent; never for a child; otherwise a neutral IMA voice. Children get
family safeguards: approved providers only, parent-visible transcripts,
no voice cloning, no training on their audio.

### Privacy
No training on conversation audio/text by default; shortest retention that
works (transcripts only with consent); sub-processors disclosed per route
(e.g. DeepL Hebrew); personal stays personal; export/delete honoured.

### Accessibility
Captions always, in the listener's language, with speaker labels; text
chat translation is a first-class path, not a fallback; RTL/LTR correct
per language; works with screen readers and low bandwidth (captions-only).

### Latency and cost budget
Target: captions <500ms, first translated audio chunk <800ms on a good
link. Cost is per channel-minute: ~$0.034–0.037/min S2ST, ~$0.08/min
cascade. A 60-minute Hebrew↔English family call ≈ 2 channels × 60 ×
~$0.035 ≈ **$4.20** at list prices, excluding transport/platform. Cost is
shown before a paid session starts; spending needs Ori's approval policy.

### Degraded and offline
Degraded network: captions guaranteed, voice best-effort, quality labelled.
Offline: on-device captions/ASR where the device supports it, queued
translation on reconnect. Graceful failure with an honest status, always.

## Absorption order (first slices)
1. **This PR**: routing contract + provider registry + tests + honest status.
2. Text-chat instant translation in the existing chat path (cheapest,
   most accessible) once one provider key works.
3. One S2ST adapter behind the gateway (Gemini for Hebrew pairs first)
   with a recorded canary: he↔en, he↔ar, en↔es latency/quality/cost.
4. BrowserGlass/LIVE-001 multi-participant surface: profiles, captions,
   per-listener audio.
5. Glossary packs (family, medical, education, space/technical), then
   NGO/public-service deployments.

## What Ori must supply to go live
- Fix OpenAI billing/quota (429) and/or replace the Gemini key (401) in
  Render; approve a monthly translation budget and per-session cost cap.
- Decide: SeamlessM4T non-commercial licence — research only, or skip.
- Approve any DeepL/ElevenLabs contract (quote-based, sub-processors).
