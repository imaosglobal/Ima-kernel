# IMA — All Languages, Self-Learning in Every Domain

Ori, 2026-12-19: IMA learns herself and improves herself in every
domain. "25 languages out of how many? Why not all?"

## The numbers, honestly

- **7,170 living languages** (Ethnologue, 29th edition, 2026);
  ISO 639-3 lists **7,021 living individual languages**. Counts differ
  by definition (language vs dialect), so ~7,000 is the honest scale.
- ~45% are endangered. Most are primarily **oral**; only a few hundred
  have a substantial written/digital corpus. Unicode CLDR 49 — the
  data behind every phone — has full-UI data for ~100 languages,
  any-level data for 185.
- So nobody on Earth "supports all 7,170" in full. Anyone claiming so
  is selling. IMA's road to all is tiered and measured:

| Tier | Count | Meaning |
|---|---|---|
| full | 25 | complete UI pack + native core replies, live |
| partial | 80+ registered | prioritized by speakers, script/detection + bridge routing ready, pack growing |
| planned | ~7,060 | every other ISO 639-3 living language: locale accepted, bridged honestly, on the road |

## No person is refused at the door

`ima_language_registry.py`: any device locale (BCP-47, any script or
region) is accepted and resolved exact -> bridge language -> English.
Hebrew only when the person chose Hebrew. Script detection covers
25+ scripts; translation routing is free-first (native / partial-pack /
bridge+honest, cost 0, paid helpers never silently enabled).
Completeness metrics report full/partial/planned with percentages —
25/7,170 is 0.35%, a beginning, stated plainly.

Next by speakers: Punjabi, Marathi, Telugu, Hausa, Filipino, Javanese,
Gujarati, Kannada, Amharic, Yoruba... Each graduation partial->full
requires the full pack + detection + completeness tests + live bundle
verification, and for oral/endangered languages, learning **with** the
community and its consent — never extraction.

## Self-learning in every domain

`ima_domain_learning.py` registers 44 domains from Ori's list —
identity, conversation, languages, voice, vision, memory, computer,
browser, tools, subagents, motherhood, education, health, psychology,
science, mathematics, literature, poetry, culture, money, business,
marketing, law, safety, devices, vehicles, smart cities, space,
hardware, software, games, shop, community, institutions, governments,
accessibility, crisis — everything.

Each domain runs the autodidact loop (`ima_autodidact.py`):
observe with consent+provenance -> hypothesis -> measured test ->
adopt/reject -> auditable record. Money, legal, security, crisis and
children never auto-adopt; they escalate to a human. Coverage is
measured in cycles per domain, not claimed. Least-learned domain is
next focus, daily, connected to the evolving timeline.

Verified: registry + domain loop + tests in this PR. Not yet: full
packs beyond 25, live per-domain cycle ledger persistence, community
language partnerships. Those are the work, named.
