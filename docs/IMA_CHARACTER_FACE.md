# Her face — root cause and rule (2026-12-22)

Ori, live in the shared browser after PR #258: "איפה הדמות?"
The interactive avatar rendered the campaign poster — many faces around
the IMA logo — not her.

## Root cause (verified, not cache)
`imaHeyGen.js` `avatarImageUrl` pointed to
`dynamic.heygen.ai/image/f057cd08143342f2994f85d847572fa8/original.png`.
Fetched and viewed 2026-12-22: that file (1254×1254) IS the campaign
poster. Every surface consuming `IMA_CHARACTER.referenceImageUrl`
(hero, brand, presence bar, chat avatar) therefore showed the poster.
The live bundle after #258 contained that URL — not a stale service
worker. The same poster was also mislabeled locally as
`ima-heygen-original.png` in the Fourthwall source folder.

## Her real face
Canonical HeyGen video `4c4eba442cf94308b6548091b9d4a23d`
("Ima Introduction") og:image thumbnail, fetched 2026-12-22 from the
public video page; square face crop (watermark excluded) committed as
`ima-ui/public/ima-character-face.jpg` (+ `@2x`). The signed source URL
is never committed. Rights: Ori's own HeyGen avatar/video; commercial
rights confirmation remains an Ori/HeyGen gate, and a higher-resolution
export from his HeyGen account should replace the 405px crop when he
supplies it.

## Rule
- Her face (`faceImageUrl`) is the only character image: hero, avatar,
  presence, chat, icons.
- The campaign emblem (`campaignEmblemUrl`) is brand/merchandise only.
- Never logo, duck, orb or initials in her place. If her face fails to
  load: one retry, then her name in her voice — honest, not a substitute.
- User avatar fallback is the user's initial, never her face or logo.
