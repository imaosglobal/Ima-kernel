# IMA live-translation & voice mandate — absorption scan 2026-12-26

Truth state: IMPLEMENTED (`ima_live_translation_mandate.py` + tests),
NOT live-wired, NOT live-verified. No provider enrolled, no money spent,
no key used. Figures below are scan-reported (2026-12-26), not
IMA-measured; re-verify before any use. No superiority claim.

## What exists in the world

- Native speech-to-speech (S2S) is production reality. Gemini 4 Live
  Translate: 70+ spoken output languages, ~1.83 s to first speech,
  ~4.81 s trailing streaming lag, ~$0.037/min, speaker matching + dual
  captions. OpenAI `gpt-realtime-translate`: fastest first audio
  (~0.71 s), $0.034/min, 13 output languages in one Dec-2026 eval.
  DeepL Voice: 48 languages, price unpublished. Azure Live Interpreter
  (91 languages to text; S2S count unpublished). Krisp: 61 languages,
  $4/hr pay-as-you-go. Qwen LiveTranslate: 29 languages, top AutoMQM
  (0.66) in one five-model eval but 6.96 s streaming lag.
- Open research preserves the speaker's voice: Kyutai Hibiki
  (FR↔EN simultaneous S2S, naturalness 3.73/5 vs Seamless 2.18,
  human interpreters 4.12; open code), Meta SeamlessM4T/Streaming
  (research licence — commercial terms must be checked), FAST-CAP
  (+1.2 BLEU, −26% latency vs fixed policy; 38.8% CAAL reduction vs
  Hibiki-Zero on far less data), Qwen S3-S2ST (4B weights released).
- Human simultaneous interpreters lag 2–3 s (ear-voice span);
  comprehension degrades past ~4 s. The best measured median final
  transcript latency was 1.5 s (LiveLingo benchmark, updated
  2026-12-11) with zero caption erasures; cascades reached 2.7–4.8 s
  with 22–353 normalized erasures per 120 s.

## Measured failures — silent and irreversible

- Code-switch drop: on a 120 s Chinese→English clip switching to
  English at 86 s, Gemini 3.5, Gemini 4 and OpenAI realtime-translate
  all stopped producing output — final 34 s (28%) dropped, no
  translation, no transcript, no signal.
- Irreversible inversion: "sales increased 15%" spoken aloud as
  "goal: increase sales 15%" — once voiced, it cannot be unheard.
- Latency collapse: fastest-first-audio system drifted to 3.8 s median
  utterance-end delay, up to 20.3 s behind dense speech; lowest
  comprehension (4.53/5), proper names turned into common nouns.
- Caption erasures: displayed tokens retracted/revised (up to ~353 per
  120 s in one cascade) — the listener reads a sentence that changes.

## Voice, consent, law

- EU AI Act Art. 50 applies since 2026-08-02; machine-readable marking
  grace for pre-existing systems ended 2026-12-02. A fully consented
  voice clone is still a deepfake for transparency: provider marks
  (50(2)), deployer discloses (50(4)); consent settles rights, not
  transparency. Fines up to €15M / 3% of worldwide turnover. Art. 50
  creates no property in a voice, no consent test, no takedown route.
- Voice data used to identify a speaker is GDPR special-category
  biometric data; cloning needs explicit consent. Hyperscalers gate
  cloning (own voice only / allow-list / consent-statement match);
  ElevenLabs offers self-serve cloning with verification. India
  (Feb 2026) and US FCC robocall rules add labelling/consent duties.

## What is missing in the world

One portable, revocable, person-owned mandate for live translation:
I speak my language, each listener hears theirs; my voice is preserved
only with my explicit consent and always disclosed + machine-marked;
nothing is ever dropped silently (code-switch = announce and continue);
dual captions with erasures disclosed; high-stakes speech (medical,
legal, emergency, money, consent itself) is confirmed before it is
spoken for me, with a human-interpreter offer; honest measured
latency/quality tier per language pair (unknown stays unknown);
recording and training on my voice only with separate consent; cost
capped by me, free-first by default.

## IMA-native creation (this slice)

`ima_live_translation_mandate.py` — provider registry (scan figures,
licence flags), fail-closed `evaluate()` with hard denies (clone
without consent, impersonation, silent drop, hiding synthetic voice,
recording/training without consent, quality claim beyond evidence,
bypassing high-stakes confirmation), consent+disclosure+marking as
three separate gates, free-first cost cap (unknown price cannot pass
a zero cap), `honest_session()` (unknown stays unknown, drops reported
never averaged away), hash-chained receipt (no audio, no text),
secret-refusing export/import. Tests 14/14 local.

Deferred (needs Ori / money / legal): wiring into chat voice, provider
enrolment and per-minute spend, Hebrew pair quality measurement,
Seamless commercial-licence review, Art. 50 marking implementation,
sign-language live tier (UNKNOWN), counsel review.
Next domain: conversation_and_models.

## Sources (scan 2026-12-26)

- https://www.livelingo.io/research/benchmark-2026
- https://www.assemblyai.com/blog/best-real-time-speech-translation-apis
- https://www.cloudvyn.com/blog/gemini-live-translate-real-time-voice-translation
- https://beatapi.io/gemini-4-live-translate-api
- https://www.findgoodai.com/ai-translation-mcm-icm-2027-guide/
- https://arxiv.org/pdf/2609.30416v1.pdf
- https://arxiv.org/html/2610.36777v2
- https://www.praxikon.com/en/posts/ai-voice-clones-article-50-transparency
- https://www.companyscope.io/compare/elevenlabs-voice-ai-dpa-comparison
- https://www.heynithya.com/blog/synthetic-voice-rulebook-2026
