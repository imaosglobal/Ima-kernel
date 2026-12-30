# העולם של אמא — IMA Game World

Ori, 2026-12-30: "תהפוך את אמא למשחקית יותר בעזרת מנועים אלו תבנה לה עולם
שלם משל עצמה" — after a Facebook reel presenting 10 open-source game tools
(Wicked Engine, Jolt Physics, Effekseer VFX, Terrain3D, Voxel Tools,
Material Maker, Recast Navigation, ozz-animation, meshoptimizer,
FastNoise Lite).

## What shipped

`ima-ui/public/world.html` — one self-contained page, no downloads, no
copied assets or audio. A guest can play immediately; the photo editor
keeps its own Google gate. Chat stays primary: the world is her home and
its quests lead into chat, shop, community, both editors and the app
builder.

How to play, in one sentence: tap the island to walk, wave to IMA,
collect bouncing coins, build blocks, follow the bird to the flag, and
enter her places.

## Each engine principle -> what the player feels

| Tool in the reel | Principle | In IMA's world |
|---|---|---|
| Wicked Engine | a real 3D game world | one living island home instead of menus; depth-sorted houses, trees, characters |
| Jolt Physics | falling, bouncing, stacking bodies | bouncing balls and coins with gravity, squash of shadows, jump landing burst |
| Effekseer VFX | particle effects | success bursts, walk trails, build puffs, fireflies at dusk |
| Terrain3D | sculpted terrain | height-shaded island: water, sand, grass, hills, rock, cliff edges |
| Voxel Tools | dig/build blocks at runtime | build/dig button places blocks, remembered on the device |
| Material Maker | procedural materials | per-tile speckle and grass strokes generated from parameters, no textures |
| Recast Navigation | characters find paths | the bird A*-pathfinds around houses/trees/blocks to the flag, recomputes when you build |
| ozz-animation | skeletal animation | jointed IMA and player: walk swing, wave, victory arms, smooth bob |
| meshoptimizer | performance/LOD | frame-time guard drops tile detail on weak phones; reduced-motion respected |
| FastNoise Lite | procedural worlds from noise | seeded value-noise heightmap shapes the island |

Sound is original and synthesized live (WebAudio): soft click, coin rise,
success arpeggio, whoosh, steps, build thud, gentle generative notes.
Off by default until the player taps the visible sound toggle.

## Honest gaps

This is not an AAA engine and does not embed the ten tools themselves —
they are desktop/native engines; their principles are reimplemented
lightweight for a regular phone. IMA here is a jointed drawn figure in
her canonical look (long brown hair, golden dress, smiling), not a
rigged 3D model. One island, six places, six quests.

## Next upgrade slice

Tab wiring in the main app shell (a 🌍 העולם tab beside chat/shop/
community) once the entry-overlap slice lands; then a second island
(seed by day), IMA walking with you between zones, and quest rewards
that open real chat prompts with her.

## Rendered-defect fixes (2026-12-30, shared-browser check)

- IMA is drawn by a dedicated figure: a woman with long brown hair
  beside her face and behind her shoulders (never over her chin),
  a flowing golden dress, rosy cheeks and a teeth smile in golden
  light, with a 💛 אמא name tag. The earlier orange-shirt/beard read
  is gone.
- Hebrew is the default; English only when selected (`?lang=en` or
  the stored site language). Every string follows the selector,
  including jump/build/wave buttons and aria labels.
- Tabs scroll in an LTR container centered by auto margins, so the
  last tab (app builder) is always reachable and never cut.
- House labels draw in a final top pass above the roof, clamped
  inside the canvas, never hidden by characters or coins.
