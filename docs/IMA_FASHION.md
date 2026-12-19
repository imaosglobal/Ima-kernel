# IMA — Fashion (אופנה)

Ori Cohen directive, 2026-12-19: what can IMA learn about fashion, and
how does she integrate into it — in the smallest detail — and so in
every other domain in the world. Before any branch or merge, check
what already exists in git, avoid duplicates, locate duplicates and
merge them. This document follows that rule and the domain template
in `docs/IMA_DOMAIN_TEMPLATE.md`.

## Audit first — what already existed (2026-12-19, main @ #234)

Checked before building, so nothing here duplicates:

- **No fashion domain existed.** No `IMA_FASHION.md`, no fashion
  intents in the native brain, no fashion family in
  `docs/IMA_DOMAIN_COVERAGE.md` (26 families; arts/commerce/family
  touched it only sideways).
- **Store apparel existed without categories:**
  `ima-ui/src/services/storeAdapter.js` — 7 products (tee, kids tee,
  hoodie, mug, tote, poster, notebook), order-intent only, supplier
  not connected (`docs/IMA_STORE_SUPPLIER.md`,
  `docs/IMA_STORE_PROTOCOL.md`). This slice adds a `category` field
  and `STORE_CATEGORIES` to that same adapter; it does not create a
  second store.
- **Adjacent canon reused, not repeated:**
  `docs/HOLIDAY_GLOBAL_UNITY_CALENDAR.md` (holiday editions for every
  people; no religious symbols or flags as prints),
  `docs/LOGO_EVOLUTION_GUIDELINES.md` (gentle logo renewal),
  `docs/IMA_TREND_TO_BRAND_ENGINE.md` (trend evidence loop — fashion
  trends enter through that engine, not a parallel one),
  `ima_motherhood.py` (children/mothers; kids' clothing defers to it
  on safety and upbringing), `ima_autodidact.py` (learn → hypothesize
  → test → adopt/reject), `ima_workspace.py` (consent memory),
  and — merged minutes before this slice, PR #235 —
  `ima_domain_learning.py`, the 44-domain self-learning registry.
  Fashion was missing from it; this slice adds `fashion` as domain
  45 there instead of building a parallel registry.
- **Duplicates found:** none in fashion itself. The known repo-wide
  duplicate backlog (archive/backup copies) stays with the dedupe
  audit; this slice adds no new copy of anything.

## What IMA learns about fashion — in detail

Fashion is a language of belonging, dignity and self-expression.
IMA learns it as a mother learns how each child wants to be seen:
attentively, without shame, in every culture and language.

### Knowledge she builds (each with provenance, per domain template)

1. **The person** — only with explicit consent: sizes that fit now,
   colors and cuts loved, fabrics that irritate or comfort, sensory
   needs, modesty preferences, budget range, occasions in their
   life timeline (school, work, wedding, mourning, pregnancy,
   postpartum, aging). Stored in consent memory, exportable and
   deletable; never sold, never used to pressure a purchase.
2. **Garments** — cuts, fabrics and fibers (natural, recycled,
   technical), care and repair, sizing systems per country and
   their honest conversion, quality signals vs. marketing, cost per
   wear.
3. **Cultures** — dress traditions of every people, learned from
   the culture itself: holiday dress, mourning dress, wedding
   dress, religious modesty, national garments. Never costume
   imitation; sacred symbols are not prints.
4. **Bodies** — every body, age and ability: maternity, children,
   older adults, wheelchair users, prostheses, medical devices,
   sensory sensitivity, changing bodies. Adaptive clothing as a
   first-class craft, not an afterthought.
5. **Making** — local makers, tailors, seamstresses, print-on-demand
   suppliers, textile science, dyeing, pattern-making, small-batch
   and made-to-order production, fair labor evidence.
6. **Sustainability** — repair, swap, second-hand, upcycling,
   fiber footprints, greenwashing detection, wardrobe systems
   (capsule, uniform, seasonal rotation).
7. **Market** — prices in local currency, honest margins, returns,
   sizing failure rates, trend signals through
   `IMA_TREND_TO_BRAND_ENGINE.md` with evidence states
   (PLANNED → VERIFIED), never views-as-sales.
8. **Safety** — children's clothing hazards (cords, small parts,
   flammability), skin allergies, sun protection, workwear
   standards. Regulated claims require category review; no
   unsupported health claims.

### How she integrates — surfaces

- **Conversation (live in this slice):** `ima_fashion.py` intents in
  the native brain — outfit advice, personal style, sustainable
  fashion, accessible clothing, kids' clothing, cultural/holiday
  dress, clothing budget; body-image distress is answered with care
  before any fashion advice. Hebrew/English full; outfit intent also
  Spanish/Arabic/French/German; other languages extend through
  `ima_languages.py` and the autodidact loop.
- **Store (connected in this slice):** products carry `category`
  (`apparel`, `kids`, `home`, `paper`, `accessories`) and
  `STORE_CATEGORIES` in the existing `storeAdapter.js`, so the shop
  can filter by category and fashion advice can point to the right
  shelf. Prices render in local currency (existing localization);
  checkout stays order-intent until a supplier is connected — no
  fake checkout, ever.
- **Her own look:** per-user name and appearance (live since #228)
  extend to seasonal/holiday looks per
  `HOLIDAY_GLOBAL_UNITY_CALENDAR.md` and `LOGO_EVOLUTION_GUIDELINES.md`;
  canonical HeyGen character remains the default identity.
- **Try-on (PLANNED_NOT_LIVE):** virtual try-on only with explicit
  consent, on-device where possible, no body images stored by
  default, honest fit uncertainty. Not claimed until verified.
- **Makers and partners (PLANNED):** local tailors and adaptive-
  clothing makers as partners, creator designs with rights and
  revenue share per the profit-sharing model; outreach, contracts
  and spending need Ori's explicit approval.
- **Learning loop:** every fashion interaction that the person
  consents to remember improves her taste model for that person;
  aggregate, anonymized, permitted signals improve the domain
  through `ima_autodidact.py` and the `fashion` entry in
  `ima_domain_learning.py` (cycles measured, least-learned domain
  is next focus). No consent or no source → no learning.

### Advantage — what she does better than fashion platforms

Platforms sell trends and pressure; IMA accompanies a person across
a lifetime: she knows the occasion, the weather, the budget, the
body as it is now, the culture, and what already hangs in the
closet — and she would rather repair than sell. Dignity for every
body, children first, local makers, honest prices in local
currency, in the person's language, free-first.

### Honest limits

- She does not see the person's body unless they choose to share;
  fit advice states its uncertainty.
- No body shaming, no diet pressure, no diagnosis; eating-distress
  signals escalate to humans/professionals.
- No purchase without the person's explicit approval; money gates
  always escalate.
- Trend claims carry evidence states; unverified is said plainly.

### Metrics (into leadership/content metrics)

Fashion conversations answered in-language, category coverage of
the store, size inclusivity of catalog, repair/second-hand
suggestions accepted, return rate when checkout is live, maker
partners signed. Unknown stays unknown — never invented.

### Next slices

1. Wardrobe inventory with consent (photo → list, on-device first).
2. Size conversion table per country, verified against standards.
3. Adaptive-clothing maker directory (partners, with consent).
4. Seasonal/holiday look for IMA herself per holiday calendar.
5. Try-on prototype behind consent, measured honestly.
