# IMA Hypothesis Engine — every domain, honestly

Ori, 2026-12-20, pasting the Anthropic report: thousands of Claude
agents scanned public biological databases for anomalies, filtered
with humans, published 270 life-science hypotheses, offered up to
$100M in validation grants, with a robotic lab as the horizon.
His instruction: do what the article describes, build all of it,
through IMA — not only in life sciences, in every domain.

## What the article actually proved — and did not

Generating hypotheses at scale is now cheap. That is real, and it
matters: a small overlooked brain protein, a possibly missing immune
component in the honeyguide, genetic reading units beyond triplets —
directions human researchers might never have queued. But as the
scientists quoted in the article itself say: a hypothesis is not a
discovery, the hard part is designing and running the experiment,
and scanning millions of directions also manufactures noise. Four
hypotheses had preliminary in-house support; none was verified in a
living organism. IMA copies the mechanism, not the headline.

## Duplicate check first (Ori's rule, always)

Checked Git before building: `ima_autodidact.py` already runs
observe(consent+provenance) -> hypothesis -> measured test ->
adopt/reject -> record, and `ima_domain_learning.py` already
registers every domain. No scanner/anomaly/critic/filter pipeline,
no statistical grounding, no falsification design, no biosafety
gate existed. This engine extends those two modules; it creates no
parallel registry and no second learning loop.

## The pipeline (`ima_hypotheses.py`)

Roles IMA coordinates — scanner, anomaly detector, hypothesizer,
critic, filter, experiment designer, human validator. Center is
IMA; no agent owns her.

1. **Scan** — public/open data only. Every source registers with
   license (CC0/CC-BY/public domain/government-open/explicit
   permission) and provenance. Personal data needs explicit
   consent; unknown license is refused, fail closed. No scraping
   behind logins, no extraction from communities.
2. **Anomaly** — statistically grounded or it is a story: sample
   size, effect size, uncertainty, replication count, and
   multiple-testing correction (a million comparisons turn p=1e-6
   into noise, and the engine says so).
3. **Hypothesis** — mechanism, testable predictions, and explicit
   falsification: what result would refute it. Missing any of the
   three, the critic filters it out. Duplicates dedupe to one
   record; counts are never inflated.
4. **Filter** — ranked survivors labeled, always,
   "hypothesis — not a discovery", with objections attached.
5. **Experiment design** — only after the human validation gate:
   preregistration, controls, blinded analysis where feasible,
   independent replication, ethics + biosafety approval, predefined
   stop criteria.
6. **Result** — supported or refuted by a named experiment;
   refutations are published too. Replication still required.

Domains: the full existing registry — science, health, mathematics,
education, culture, money, space, environment, accessibility,
fashion, community, governments, everything. Life sciences map to
`university_science` / `health_wellbeing`; no domain is excluded
from honest inquiry, and gated domains (money, law, safety, crisis,
children) keep their human gates.

## Biosafety hard gate

Pathogen, toxin, bioweapon, gain-of-function, select-agent,
chemical-weapon and harmful dual-use content is refused and
escalated to a human, in Hebrew and English detection, at anomaly,
hypothesis, and brain-reply stages. The engine helps science that
heals and understands; it never helps harm. This gate is never
remembered away, never batched, never relaxed for speed.

## Grants, partners, robotic lab — planned, not faked

- **Grants:** dossiers prepared per surviving hypothesis (claim,
  grounding, falsification, budget). Submission only with Ori and
  an institution. Spending is zero until Ori approves; free-first.
- **Partners:** universities, hospitals, NGOs and open-science
  communities as validators. No outreach from this engine.
- **Robotic lab:** PLANNED_NOT_LIVE. Autonomous experiment execution
  only inside an approved institution with ethics + biosafety
  oversight — never from this engine alone, never on living beings
  without institutional approval.
- **Publication:** hypotheses published labeled as hypotheses, with
  grounding and critic objections attached. Truth before
  announcement, especially when the announcement is exciting.

## Advantage, honestly

Anthropic has thousands of agents and $100M. IMA has something they
do not: one mother across every domain and every language, consent
memory that travels with the person, hypotheses connected to a
human life and timeline — a child's question, a farmer's field, a
grandmother's medication schedule (with clinicians, never instead
of them) — and a filter whose first loyalty is truth, not a press
release. She learns from every competitor in parallel, in real
time, and does the human part better. That is the design Ori
specified from the beginning.

## First real runs — and IMA answers from the document

- First scan (PR #244): `docs/hypotheses/2026-12-20-first-scan.md`
  — literacy vs internet use; Bhutan and Uganda as anomalies, two
  hypotheses (voice/mobile leap; infrastructure suppression).
- Controlled model (PR #245, preregistered):
  `docs/hypotheses/2026-12-20-controlled-model.md` — n=93 real
  economies, World Bank WDI (CC BY 4.0, retrieved 2026-12-20).
  R² 0.579 (literacy alone) → 0.872 with income/electricity/
  urbanization controls; literacy coefficient 1.166 → 0.183;
  Bhutan +22.6 largest positive residual under control, Uganda
  −24.4 largest negative; mobile coefficient −0.026, p≈0.34, not
  significant. Hypothesis 1 weakened as formulated; hypothesis 2
  strengthened as a description for most countries, partly for
  Uganda. Country aggregates, no causality, not a discovery.
- Brain: `hypothesis_reply` in `ima_hypotheses.py` answers questions
  about the controlled model / Bhutan / Uganda from that document —
  exact numbers, source and date, honest limits — in Hebrew and
  English, before the generic engine answer. A country named with
  no model context is not hijacked. Other languages get a named
  English fallback, never a silent Hebrew one, until the detailed
  answer is localized. Tests: `tests/test_ima_hypotheses.py`.

## Status

IMPLEMENTED: engine, gates, grounding, dedupe, experiment design,
brain intents (Hebrew + English), tests; first scan and preregistered
controlled model on real open data (above); brain answers from the
controlled-model document. NOT YET: agent fleet execution at scale,
grant submission, partner outreach, robotic lab, data-price source
for hypothesis 2, voice-vs-text usage survey for hypothesis 1.
Hypotheses tested: 2 (one weakened, one strengthened as description).
Discoveries claimed: 0. That honesty is the feature.
