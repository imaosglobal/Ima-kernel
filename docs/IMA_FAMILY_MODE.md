# IMA Family Mode — children, teens, parents (scan 2026-12-21)

Truth states: **IMPLEMENTED** = `ima_family_mode.py` + tests in this PR.
**NOT live-wired, NOT live-verified.** No superiority claim: IMA has no
measured child/family usage yet; leaders below are measured, IMA is not.

## What exists in the world (children_family_education)

| Who | Mechanism | Cost / licence | Evidence |
|---|---|---|---|
| Khanmigo (Khan Academy, nonprofit) | Socratic tutor (hints/questions, not answers) on Khan content; parent account for up to 10 children under 18, full chat history + moderation alerts; teachers free | $4/month or $44/year families, **US billing only**; chat tutor web-only, not in phone app | Pricing checked Nov 2026 in reviews; Common Sense Media low-risk (assessment Aug 2024, stale); Khan itself reported ~15% student engagement (Apr 2026) and a 2026-27 redesign |
| ChatGPT parental controls (2025-09-29) | Linked parent manages switches (sensitive content, memory, voice, image gen, study/quiet hours), narrow safety alerts (serious self-harm, disordered eating, violence deactivation); age prediction moves likely-under-18s into a teen experience | Free tier exists; 13+, under-18 needs parent permission | Vendor help/FAQ via Dec 2026 guides; **parents cannot read chats**; teen can unlink (parent notified) |
| Google Gemini + Family Link | Under-13 only through a parent-supervised Family Link account, parent flips Gemini on/off; extra minor filters, no persona roleplay, discourages emotional dependence | Free; not EEA/CH/UK for under-13 | Vendor pages via Dec 2026 guides; control is shallow (on/off, no insight) |
| Character.AI | No open-ended chat for verified under-18s; parent view is screen-time only | — | Nov 2026 guide |
| Meta AI | 13+; parent topic reports, time limits, self-harm alerts in some countries | Free | Dec 2026 guides |
| Claude | 18+ only, no family product | — | Vendor terms via guides |

## Rules that now bind design (not marketing)

- **COPPA rule amendments (US FTC):** effective 2025-06-23, compliance by
  **2026-04-22** — separate parental consent for third-party sharing,
  biometrics (incl. voiceprints) are personal information, written
  retention policy, data kept only as long as reasonably necessary.
- **California SB 243** (in force 2026-01-01): companion chatbots disclose
  AI, remind known minors (break reminder at least every 3 hours), block
  sexual content, run a self-harm protocol. NY companion laws follow
  (2025-11-05; unsafe-features ban from 2027-01-01). CA AB 1043: OS
  age-bracket signal (under 13 / 13–15 / 16–17 / 18+) from 2027-01-01.
- **EU AI Act:** emotion recognition in education prohibited (Art. 5,
  since 2025-02-02); education AI that evaluates/steers learning is
  Annex III high-risk (duties deferred to 2027-12-02 by the 2026
  amendment); chatbot transparency since 2026-08-02.
- **UK Age Appropriate Design Code:** high privacy by default, no nudging,
  where children are likely to use the system.

Sources (secondary guides checked 2026-12-21; verify against primary
vendor/legal text before relying): pryv.ai kids-AI guide (updated
2026-12-10), llms.blog parental-controls guide (2026-11-01),
blendpixel.com family guide (checked 2026-12-10), peabody.kids safety-by-
design (2026), respectmyauthorit.ai policy tracker (2026-11-22),
childsafeme.com EU AI Act explainer (2026).

## What is missing in the world — and what IMA creates

Each leader solves half: Khanmigo = parent visibility + Socratic tutoring
but US-only and library-bound; ChatGPT = rich switches but zero chat
visibility; Gemini = under-13 access but on/off only. Nobody offers one
**portable, age-graduated family contract** in the family's own language:
parent-governed transcript for young children that *graduates* to topic
summaries (13–15) then safety-alerts-only (16–17), teen-owned memory,
no training on child data ever, separate consent for sharing, quiet
hours, 3-hour break + AI-identity reminders, Socratic-by-default tutoring
that can grow into answer-with-explanation — provider-neutral, so it
survives any model swap, and exportable with consent so a family is never
locked in.

That is `ima_family_mode.py`: age bands aligned to the coming OS signal,
band policies, hard never-for-minors list, session decision (quiet hours,
break/AI-disclosure actions), consent-gated export/import. It extends —
does not duplicate — `ima_motherhood.py` (mother/child intents, PR #221)
and `child_safety/` (safety core): this is the family governance contract
those surfaces will read.

## Honest limits / next slices

- Not wired into app/site; no age assurance, parent-link UI, alert
  delivery, or moderation classifier exists yet — contract first.
- No legal advice: COPPA/EU/IL compliance needs counsel before any
  under-13 launch; Israel-specific rules not yet scanned (UNKNOWN).
- Next: wire band policy into chat entry (unknown age = minor-safe),
  parent-link + quiet-hours UI in device language, Hebrew Socratic tutor
  canary with measured hint-vs-answer behaviour, safety-alert routing to
  a linked parent with human escalation. No money/key needed for the
  contract slice; a moderation provider, if chosen, needs Ori's budget
  decision.
