# IMA Character Truth — one character, one source

Decision by Ori Cohen, 2026-12-17: **the canonical IMA character is the
HeyGen video character** ("Ima — canonical"), not the in-repo GLB.

## Verified facts (audit 2026-12-17)

- Six copies of `mother_character.glb` are byte-identical and are the Khronos
  sample duck (yellow texture, orange beak, no rig/animation). It is not IMA.
  `ima-ui/scripts/verify-mother-glb.mjs` pinned its hash as "correct"; that
  script now reports the asset as a non-canonical placeholder instead.
- The live site hero is a purple-teal CSS hologram figure; the HeyGen human
  image appears only as icon/apple-touch-icon/manifest icon.
- At least six competing character/identity definitions exist in code and docs
  contradict each other on whether the HeyGen avatar exists.
- A signed, expiring HeyGen video URL was committed in `ima-ui/src/imaHeyGen.js`;
  removed. Signed media URLs must never be committed.

## Single source of truth

`ima-ui/src/imaCharacter.js` is the only module surfaces may consume for
character identity. It composes `imaCharacterDNA.js` (name, voice, visual
rules, states, video references) and `imaHeyGen.js` (avatar/voice IDs,
reference image, video page). Other definitions
(`avatar_engine/identity/imaIdentity.js`, `identity/persona.json`,
`state/imaPersona.js`, `experience/PersonaEngine.js`,
`platform/ima-character-adaptation.v1.json`, both `IMAAvatar.jsx`) are
superseded for identity purposes and should be migrated or deleted in
follow-up PRs — not extended.

## Rules

- Site hero, icons, avatar, Android and video show the same HeyGen character.
- `mother_character.glb` must never be rendered as IMA. Archive it (all six
  copies) or replace it with a 3D model that matches the HeyGen character.
- Expression, gaze, motion and light may change; identity may not.
- No generic AI avatar substitution, no silent voice replacement.

## What Ori must supply to finish this

1. A local reference image of the canonical character (PNG, ideally
   1024×1024 or larger) with rights to store it in this repo, so icons,
   og:image and hero stop depending on the external HeyGen CDN URL.
2. The canonical video file (or confirmation that the HeyGen video page
   `Ima Introduction` / YouTube baselines in `imaCharacterDNA.js` are the
   reference), for visual comparison and hero video.
3. Confirmation of rights to keep HeyGen-derived assets in the public repo.

Until (1) lands, surfaces reference the HeyGen image URL from
`imaCharacter.js` only — one place to change when the local asset arrives.
