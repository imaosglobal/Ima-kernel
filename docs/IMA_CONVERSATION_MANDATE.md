# IMA conversation & model-routing mandate

Truth state: IMPLEMENTED (module + tests), NOT live-wired, NOT
live-verified. Absorption 2026-12-27, domain conversation_and_models.
No superiority claim: IMA does not train a foundation model and does
not lead any benchmark; this mandate is about who decides, who
answers, and how honestly that is reported.

## Scan 2026-12-27 — what exists, who leads, measured evidence

- Frontier churn: Claude Opus 5.6 + Sonnet 5.6 (2026-12-21, $4/$20
  and $2/$10 per 1M tokens; Opus AA Intelligence Index 65 at max
  effort, ~$11.5/task), GPT-6.3 Astra (2026-12-11, $8/$40, 24 days
  after its predecessor), Gemini Helium (2026-12-18, $1.50/$7.50,
  index 55, free tier), Gemini 4 Neon ($3/$15). Best open-weights
  (Kimi K3.1 Pro) index ~47 — a real gap to closed frontier.
- Rankings disagree: BenchLeader vs BenchLM name different winners;
  AA index version changes (5.0.2 -> 5.1.1) break month-to-month
  comparison; vendor tables are vendor-reported. "Best model" is
  not a stable fact a person can rely on.
- Silent change is normal: deprecated model ids rerouted to other
  models (gemini-2.5-pro -> 3.8 Flash), introductory prices doubling
  on announced dates (Gemini 3.8/3.6 Flash 2027-01-01), long-context
  multipliers (Haiku x5 >100k, Astra x1.5 >272k).
- Cheap tier: $0.10/$0.50 (Claude Haiku 5.5, GPT-6 Luna). Main free
  tier (Gemini) trains on input — free is not free for private data.
- Memory everywhere, mostly on by default: ChatGPT updating summary
  (from 2026-06-04), Claude editable topics (free plan from
  2026-03-02; never saves gov IDs/financial numbers), Gemini from
  saved chats + opted-in Google apps (18+, personal accounts).
  "Private/temporary" chats still retained ~30 days (ChatGPT,
  Claude) to ~2 months (Gemini). Import exists partially (Claude,
  Gemini); no portable person-owned mandate across assistants.
- IMA's own history: audit 2026-12-17 found both providers failing
  live (429/401) while answers returned status answered/verified —
  failure dressed as success. Fixed slices since; the mandate makes
  honesty structural, not incidental.

## Missing in the world

One portable, revocable, person-owned conversation mandate: native/
free-first routing, a hard daily spend cap, allowed model tiers, no
silent model swap or price change, every answer labelled with who
actually answered and whether it is degraded, memory only with
consent, training only with opt-in, private data never to a
training tier, private-chat retention stated and minimised.

## IMA-native creation

`ima_conversation_mandate.py` (stdlib only, calls no model):
model registry with scan-reported prices/tiers/training flags,
fail-closed `evaluate()` (hard denies, cap/tier fallback to
ima_native instead of silent spend or silent swap),
`honest_answer_meta()` (degraded is never verified), hash-chained
content-free `receipt()`, secret-refusing export/import.
Tests 14/14 local.

## Deferred / gates

Wiring into ima_native_brain/gateway and the site chat; any provider
enrolment or spend (money gate, Ori); Hebrew conversation-quality
measurement per tier (UNKNOWN today); memory-portability import from
other assistants; counsel review of retention claims.

## Sources (read 2026-12-27)

- https://www.robotmunki.com/blog/frontier-models-december-2026
- https://www.redcastleps.com/blog/who-leads-ai-december-2026
- https://www.entagl.com/blog/ai-models-december-2026-gpt-6-3-claude-fable-gemini-neon
- https://axis-intelligence.com/llm-api-pricing/
- https://www.ryan-ops.com/en/guides/llm-api-pricing/
- https://taku.ai/blog/chatgpt-vs-claude-vs-gemini-memory
- https://surff.io/blog/ai-memory-compared-what-chatgpt-claude-gemini-and-copilot-actually-remember-about-you
