# IMA site cleanup — duplicate sections + character definitions inventory

Audit date: 2026-12-17, against `main`. This document is a plan, not a
rewrite: every step below is a small, reversible PR, sequenced **after**
PR #197 (site UX / hero / guest chat — touches `ima-ui/src/PublicApp.jsx`,
`index.html`, `en/index.html`, `sitemap.xml`) and PR #199 (character truth —
creates `ima-ui/src/imaCharacter.js` as the single source, HeyGen character
canonical, `mother_character.glb` duck non-canonical) are merged. Editing
`PublicApp.jsx` before #197 lands would conflict; defining another character
module would duplicate #199.

Evidence tool: `node ima-ui/scripts/audit-public-sections.mjs` (read-only).

## 1. Competing character identity definitions (inventory)

Live entry point is `ima-ui/src/main.jsx` → `PublicApp.jsx` only.
`App.jsx`, `avatar_engine/`, `experience/` and `components/avatar/` are not
imported by it.

| Definition | What it claims | Consumers in `ima-ui/src` | Verdict |
|---|---|---|---|
| `ima-ui/src/imaCharacterDNA.js` | Name אִימָא, voice rule, YouTube baselines, states | `PublicApp.jsx` (only live one) | Input to `imaCharacter.js` (#199) |
| `ima-ui/src/imaHeyGen.js` | HeyGen avatar/voice IDs, reference image | none yet | Input to `imaCharacter.js` (#199); signed video URL removed there |
| `ima-ui/src/imaCharacter.js` | **Single source** (HeyGen canonical, provenance, states) | — | Created by PR #199; all surfaces migrate to it |
| `ima-ui/src/avatar_engine/identity/imaIdentity.js` | "universal-human", values list | `avatar_engine/model/AvatarModel.jsx` (dead tree) | Superseded; delete with `avatar_engine/` |
| `ima-ui/src/identity/persona.json` | "adaptive-human-interface", 3D-ready avatar | none | Superseded; delete |
| `ima-ui/src/state/imaPersona.js` | Avatar source = `mother_character.glb` (the duck) | none | Superseded + wrong asset; delete |
| `ima-ui/src/experience/PersonaEngine.js` | "adaptive-human", customizable avatar | itself only | Superseded; delete with `experience/` |
| `ima-ui/src/platform/ima-character-adaptation.v1.json` | Adaptation schema, "prepared-not-active" | none | Keep as spec or archive; not an identity source |
| `ima-ui/src/components/avatar/IMAAvatar.jsx` | CSS face (eyes divs) | none | Superseded; delete |
| `ima-ui/src/experience/IMAAvatar.jsx` | three.js canvas rendering `mother_character.glb` | none | Superseded + renders the duck; delete |
| `PublicApp.jsx` `IMA_LOGO` constant | Hardcoded HeyGen CDN image URL | header, chat, campaign strip | Migrate to `imaCharacter.js` (step A below) |

Lowest-risk migration order (each its own PR, after #197 + #199 merge):

- **A. `PublicApp.jsx`**: replace hardcoded `IMA_LOGO` URL and the
  `imaCharacterDNA` import with `imaCharacter.js`. One file, live surface,
  no visual change. Audit script target: hardcoded HeyGen URLs 1 → 0.
- **B. Delete zero-consumer definitions** (`identity/persona.json`,
  `state/imaPersona.js`, `components/avatar/IMAAvatar.jsx`) — nothing
  imports them, so deletion cannot break the build; verify with
  `npm run build` + `git grep` returning no references.
- **C. Delete dead trees** (`avatar_engine/`, `experience/`) once B is in,
  or keep behind a documented "not live" note if Ori wants the 3D work
  preserved for a future real model matching the HeyGen character.

## 2. Duplicate marketing sections in `PublicApp.jsx`

Rendered order (audit script output): `hero` → `locked-chat`/`chat-section`
→ `experience` → `why` → `return-loop` → `campaign-strip` →
`feedback-strip` → footer. The duplication is in the three consecutive
card grids plus the campaign strip:

| Section | Content | Overlap |
|---|---|---|
| hero signature chips | "Human first · Multilingual · Voice + conversation" | "Human first" repeats `whyItems[0]` verbatim (he: אדם קודם) |
| `experience` (3 cards, inline ternaries) | Presence / Ability to act / For everyone | Same value-prop ground as `why`; copy bypasses the `COPY` dictionary |
| `why` (3 cards, `whyItems`) | Human first / Learns with people / More than a wrapper | See above |
| `return-loop` (4 cards, `returnItems`) | Continue / **Learn** / Build / Teach IMA | "Learn" duplicates chat quick-card "Learn" (ללמוד) exactly; Build ≈ Create (ליצור); Teach IMA ≈ feedback strip |
| chat quick cards (`cards`, 4) | Think / Learn / Create / Solve | The actionable version of `return-loop` — keep this one |
| `campaign-strip` | `campaign` + `campaignSub` + link | `campaign` (en) is byte-identical to hero `title`; he is a near-duplicate ("IMA — בינה אנושית לכולם" vs title "אמא — בינה אנושית לכולם") |

Also: 32 inline `lang==='he' ? … : …` ternaries bypass `COPY`, so he/en
copy lives in two mechanisms and drifts.

### Cleanup steps (each reversible, one PR each, after #197 merges)

1. **Merge `experience` + `why` into one 3-card section** (`why` id kept,
   since nav links to `#why` and `#experience`). Keep the stronger copy per
   card; move surviving strings into `COPY`. Remove the other section and
   its CSS classes. Acceptance: audit shows 7 sections; nav anchors resolve.
2. **Drop `return-loop`** (its jobs are covered by chat quick cards +
   feedback strip) or fold "Teach IMA" into the feedback strip label.
   Acceptance: audit shows 6 sections; `returnItems`/`returnTitle` removed
   from both locales.
3. **Campaign strip**: either delete it (hero already carries title + CTA)
   or give it distinct copy (what the campaign is, deadline, proof).
   Acceptance: audit duplicate-literals count drops; no `title = campaign`.
4. **Hero chips**: keep only chips not repeated below (Multilingual,
   Voice + conversation), or drop the row if step 1 keeps "Human first".
5. **Copy mechanism**: move remaining inline ternaries into `COPY`
   (audit target 32 → 0). Mechanical, do last, locale by locale.

Do not combine steps: each changes visible marketing copy and deserves its
own review and its own revert.

## 3. What this PR does / does not do

Does: adds this plan + the read-only audit script. Touches no live code, so
it cannot conflict with #197/#199 and is trivially reversible.

Does not: edit `PublicApp.jsx`, delete any definition, or change copy.
Those wait for #197/#199 merge decisions by Ori.
