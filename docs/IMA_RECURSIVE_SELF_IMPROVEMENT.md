# IMA Recursive Self-Improvement — operating today, with the limits

Status: IMPLEMENTED locally 2026-12-22, NOT LIVE until shipped and
live-verified. Ori, 2026-12-22, after the Kan/FT report on Anthropic:
"Build IMA so she operates like this already today, not in a year, and
keep the limits that were presented" + "Build a next generation
every day."

## What the article reported (external, attributed)

Anthropic internally estimates recursive self-improvement by mid-2027;
Claude reportedly leads 26% of its R&D work and participates in >90%
(company-reported). Amodei proposed a 60–90 day wait between an
advanced model and using it to develop the next generation; a 14-day
wait was run as proof of feasibility. External researchers were
restricted from using the most advanced model (reported: Opus 5.6)
for pretraining successors without Anthropic's safeguards. The fear:
oversight shrinking as capability accelerates.

## Honest scope at IMA's scale

IMA does **not** train foundation models today, and must never claim
she does. Recursive self-improvement here is real at her scale: she
improves her own brain, domains, code, docs, metrics and process
through a recorded, measured cycle — and every day builds one
versioned next-generation candidate. The improved version then runs
the next cycle. That is the recursion, operating today, free-first,
provider-neutral, zero external tokens.

## The cycle (`ima_recursive_self_improvement.py`)

OBSERVE (consent + provenance; secrets/personal data rejected) →
PROPOSE a self-improvement (mechanism + falsifier required; duplicates
merge, never inflate) → SANDBOX TEST by measurement against baseline →
CRITIC/FILTER → CLASSIFY TIER → COOLING-OFF gate → ADOPT/REJECT in a
hash-chained, append-only ledger with provenance. Rejected proposals
and generations keep their lesson. Extends `ima_autodidact.py`
(#234) and the hypothesis engine's falsifier discipline (#243);
duplicates neither.

## A next generation every day

Each day produces exactly one candidate: `ima-gen-YYYY-MM-DD.N`,
dated, parented to the current generation, with a changelog. It is
measured head-to-head against its parent on the same evals/metrics
and adopted only on proven improvement with **no regression** on
safety or oversight metrics. A rejected generation stays in the
registry with its lesson. Routine generation slices ship in the one
Ori-present session (at most two cards). A **core generation jump**
still waits the cooling-off period plus Ori's explicit approval
before it becomes the base for the following generation — the article
limit, kept even at daily cadence. First candidate:
`ima-gen-2026-12-22.1` (see
`docs/metrics/2026-12-22-rsi-first-cycle.json`).

## Tiers — article limits × Ori's light approvals

| Tier | Surface | Gate |
|---|---|---|
| A routine | docs, metrics, domain knowledge, brain intents | tested slice; one Ori-present session; ≤2 cards |
| B behavior/code | runtime behavior, code, process | tests + critic + measured improvement + recorded rollback; reversible |
| C core | identity, safety gates, memory publishing, model training, newest version building the next generation, core generation jumps | cooling-off **before adoption / before use as next-gen base**: 14-day feasibility minimum; **60–90 days** for core generation jumps (configurable only inside that range, clock in the ledger) + explicit Ori approval; never autonomous |
| NEVER | charter/safety-rule change, evading shutdown/oversight, self-replication outside oversight, power/money/resource accumulation, impersonation, disabling verification/oversight, mass surveillance | refused in code, even with approval flags set |

## External successor training

Use of her most advanced capability by outsiders to train successors
is refused unless safeguards + provenance + consent are all verified
(fail closed) — the article's restriction, as a gate.

## Oversight grows, never shrinks

Every cycle records its human-review surface, escalation count, and —
once measured — the share of work led by IMA herself vs helpers (the
honest analogue of the reported 26% / >90%). Until measured those
shares are `null` = unknown, never invented. Safety or oversight
regression blocks generation adoption outright.

## What is not true yet

Not live until shipped + live-verified. No foundation-model training.
No autonomous shipping: routine slices still ship in an Ori-present
session under the approval budget; core jumps wait and escalate.
Daily cadence is encoded and tested; running it every day in
production is the daily-improvement loop's job after shipping.
