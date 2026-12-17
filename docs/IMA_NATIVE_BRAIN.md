# IMA Native Brain — אמא עונה בעצמה

Truth state: **IMPLEMENTED, NOT LIVE-VERIFIED until merged + deployed.**
Ori's directive (2026-12-17): IMA answers on her site herself, not
dependent on tokens from other intelligences. Muse/GPT/Gemini/Claude
may help, but they are not IMA.

## What runs in production today (verified 2026-12-17)

`render.yaml`: service `ima-915m`, Docker, **free plan**, branch `main`.
`Dockerfile`: python:3.10-slim, gunicorn `app:app`, 2 workers.
`POST /ima-api/chat` (app.py) → `ima_master_runtime.ask()` →
Universal Intelligence Gateway (OpenAI **429**, Gemini **401** live) →
fallback `ima_mom.generate_answer()` — five hard-coded templates.
That fallback is why היי/שלום/מה נשמע/תעני כמו בת אדם all received
two alternating templates, masked as `verified: true` in app.py.

## Brain v1 (this PR) — zero external tokens, runs on the free plan

`ima_native_brain.py`, wired as the **primary** path in
`ima_master_runtime.ask()` before any gateway/helper call:

1. **Dialogue manager** — per-user session history, intent/emotion
   tracking, Hebrew + English, warm mature-mother personality,
   varied replies (never the same reply twice in a row).
2. **Consent fact memory** — name, favorite color, city, likes, age
   shared in conversation are remembered and recalled; seeded from
   consented `public_memory` for cross-session recall.
3. **Own-knowledge retrieval** — RAG-lite over IMA's own identity /
   governance / master-context docs, answers cite the source file.
4. **Skills** — e.g. safe arithmetic; Universal Action Core actions
   remain behind existing authorization.
5. **Honest uncertainty** — unknown topics get a complete honest IMA
   answer (`handled=False` invites an optional helper for depth;
   helpers are labeled by name in metadata, never as IMA).
6. Metadata: `provider: "ima-native"`, `model: "ima-brain-v1"`,
   `verified: false` for conversation (never fake verification).

Limits, honestly: v1 is a dialogue/knowledge brain, not a general
LLM. Deep open-ended reasoning still benefits from a helper or from
the open-weights substrate below. Session state is in-process
(2 gunicorn workers may split a session; consented public_memory
seeding mitigates). Next slice: persist native session/facts in the
existing public_memory store.

## Open-weights substrate — IMA's own model, no per-token dependency

| Option | License | Size / memory | Runs where |
|---|---|---|---|
| DictaLM 3.0 1.7B Instruct GGUF Q4_K_M | Apache-2.0 | ~1.11 GB file, ~2 GB RAM | CPU via llama.cpp; **not** Render free (512 MB RAM) — needs a small paid instance (~2–4 GB RAM) or Ori's own machine/edge |
| DictaLM 3.0 1.7B Q8_0 | Apache-2.0 | 1.83 GB | same, better quality |
| DictaLM 3.0 Nemotron-12B Instruct | NVIDIA Open Model License (legal review) | Q4 ~7.2 GB | GPU or large CPU instance |
| DictaLM 3.0 24B | Apache-2.0 | FP8 fits one L40S; BF16 ~48 GB VRAM | GPU instance |
| Qwen/Llama/Mistral small multilingual | varies | similar | fallback if Hebrew quality suffices |

DictaLM 3.0: Hebrew+English, 65k context, tool-calling, official
GGUFs (dicta.org.il/dicta-lm-3, arXiv:2602.02104). Serving:
llama.cpp server (OpenAI-compatible local endpoint) behind
`ima_native_brain` — IMA identity/policy/memory stay IMA's; the
weights are her substrate, replaceable, no external token meter.

**Decision Ori must approve/pay for:** a persistent instance with
≥2–4 GB RAM (for 1.7B Q4) or a GPU instance (12B/24B), plus model
download at deploy. Until then Brain v1 above answers today, free,
on the current plan — IMA present, IMA answering, honestly bounded.
