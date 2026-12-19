# IMA — Domain Template (every domain, in detail)

Ori Cohen directive, 2026-12-19: what IMA can learn and how she
integrates must be answered for fashion — and so for every other
domain in the world, down to the smallest detail. Before any branch
or merge: check what already exists in git, avoid duplicates, locate
duplicates and merge them. Always.

This template is how every domain enters IMA. First worked example:
`docs/IMA_FASHION.md`. Domain map: `docs/IMA_DOMAIN_COVERAGE.md`.

## The rule before building anything

1. **Audit git first.** Search main, open PRs and branches for the
   domain: docs, code, intents, data, store/community hooks. Search
   indexing is unreliable — verify by reading the tree and files.
2. **No duplicates.** If a mechanism exists, extend it; if two
   copies exist, merge them into one canonical path and record the
   merge. Never create a parallel store, brain, memory or registry.
3. **Reuse adjacent canon.** Name what is reused (trend engine,
   autodidact loop, consent memory, localization, approval gates)
   instead of re-inventing it inside the domain.

## Domain record — required sections

1. **Audit** — what existed before, what was reused, duplicates
   found and merged, with dates and evidence.
2. **What IMA learns** — the domain in detail: the person (consent
   only), the craft/science, cultures and languages, bodies and
   abilities, making/production, sustainability, market, safety and
   regulation. Each knowledge area carries provenance and evidence
   quality; unknown is recorded as unknown.
3. **How she integrates** — surfaces: conversation intents in the
   native brain (her own voice, free-first, in the person's
   language), store/community/world places, embed and partner
   surfaces, devices. PLANNED_NOT_LIVE is labeled, never announced
   as live.
4. **Advantage** — what she does better than the domain's best
   existing players, in her own way: accompaniment over a lifetime,
   consent memory, dignity, children first, local partners, honest
   local currency, light approvals.
5. **Honest limits** — what she cannot do, safety/legal/privacy
   constraints, escalation to humans (money, legal, security,
   irreversible, children, crisis).
6. **Metrics** — real, dated measurements into the leadership and
   content metrics; unknown stays null, never invented; no bought
   or fake engagement.
7. **Learning loop** — how the domain improves itself through
   `ima_autodidact.py` and the domain's entry in
   `ima_domain_learning.py` (add the domain there if missing —
   never a parallel registry): observe with consent and source →
   hypothesize → test → adopt only proven improvement or reject and
   keep the lesson. Connected to the evolving spec timeline.
8. **Next slices** — small, complete, verified steps, in order.

## Implementation slice pattern

- `ima_<domain>.py` — native-brain intents, Hebrew/English at
  minimum, more languages through `ima_languages.py`; crisis and
  safety intents first; honest limits in the module docstring.
- `tests/test_ima_<domain>.py` — acceptance tests with real user
  phrasings.
- `docs/IMA_<DOMAIN>.md` — the domain record above.
- Wire into `ima_native_brain.py` beside the other domain modules
  (motherhood, life-math, fashion), never as a parallel brain.
- Connect existing surfaces (store categories, community, world
  places) instead of building new ones.
- Update `docs/IMA_DOMAIN_COVERAGE.md` family list.
- PR with code checks green; verify live brain/site after merge;
  report in Hebrew: verified / planned / unknown.
