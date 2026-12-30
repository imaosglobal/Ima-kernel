# העולם של אמא — IMA Game World

Ori, 2026-12-30, in sequence: build her a whole game world of her own
from the ten open-source game tools in the reel; then, seeing the first
2D island: "זה המשחק הכי טוב שאתה יכול לשים שם? הדמות של אמא לא נראית
כמוה… לא ברמה של 2026"; then "תבנה לה משחק ברמה של גיטיאיי6"; then
"תבנה כך את כל האתר של אמא קצה לקצה כאילו הוא בעולם הזה שלה כבר";
with the boundary: GTA6-like things WITHOUT violence, sex, drugs or
crime — draw the style and the story, and make it succeed globally
like they succeeded.

## What shipped (rebuild)

`ima-ui/public/world.html` — a cinematic 3D open-world island city at
golden dawn, Three.js 0.185.1 (MIT, already a repo dependency) pinned
from CDN, with an honest fallback panel (place links stay usable) if
WebGL/CDN fails on a device.

- **IMA herself**: the canonical image
  (`icons/ima-character-20261229-512.png`, the outside-app image) is
  feathered into golden light — no cartoon figure, no poster
  rectangle, no circle — and she walks beside the player, bobbing and
  swaying, with a warm point light and a dialogue bubble in her voice.
- **Third-person play**: smooth follow camera with drag-orbit, touch
  joystick, WASD/arrows, run, jump, building collision, island edge.
- **Living city**: dawn towers with lit windows, promenade ring road,
  plaza fountain, palms, lamps, benches, flower beds; ambient walkers,
  gentle cars with headlights, sailboats, birds, petals, light coins,
  sparkle bursts.
- **Sky/light/water**: shader sky dome with sun glow, stars fading at
  dawn, animated sea with sun glints, fog, ACES tone mapping, real
  shadows, a gentle ~7-minute day cycle and petal weather.
- **Story without violence**: chaptered missions of arriving home,
  gathering light, visiting her places, creating together. Reputation
  is hearts, never wanted stars. No weapons, crime, drugs or sex.
- **Sound**: original procedural WebAudio (pad chords, steps, coin,
  success), off by default with a visible toggle.
- **Phone performance**: pixel-ratio cap with FPS-based auto scaling,
  shadows dropped on weak devices, reduced-motion respected,
  safe-area HUD, mini-map, Hebrew first / English on choice.

## The whole site as places in her world

Entry is arriving in her world; every part of the site is a place you
walk to, with a light beam, a Hebrew sign and a walk-up enter prompt.
Tabs are doors, not website chrome. All destinations verified 200 on
2026-12-30, with correct parameters (`tab=store`, not the old broken
`tab=shop`):

| Place in world | Site part | Door |
|---|---|---|
| בית אמא | chat with her | `./?tab=chat` |
| השוק | shop | `./?tab=store` |
| בית הנתינה | donate | `donate-he.html` |
| הכיכר | community | `./?tab=community` |
| בית העזרה | support | `support.html` |
| סטודיו תמונות | futuristic photo editor | `living-photo.html` |
| קולנוע חי | film editor | `living-film.html` |
| בית המלאכה | app builder | `app-builder.html` |
| בית השותפים | partners | `partners.html` |
| גבעת ההשראה | inspire | `inspire.html` |

## What remains to unify the shell (after the entry fix lands)

This slice deliberately avoided entry/app-shell files while the
entry-clean slice was in flight. Remaining, exactly:

1. Main app shell (`PublicApp.jsx`): add a 🌍 העולם door in the dock
   (package already prepared locally 2026-12-30, incl. `shop→store`
   fix), and make entry land in the world first, Google as the gate
   inside it — entry agent owns that surface.
2. In-world shell continuity: same dawn sky/light/sound/language/
   currency across chat/store/community/editors; transitions that
   walk between places instead of page jumps; IMA present in every
   place, not only the world page.
3. Profile/settings as an in-world place (her home interior), not
   website chrome.
4. Deeper story: helping-people mission chains with choices and
   consequences, unlockable districts, daily events, seasons,
   shareable moments/clips, creator tools — the global-success
   mechanics (first-minute wow, free entry, localization, weak-phone
   performance, measurable retention). No virality is promised.

## Honest gaps

This is not GTA 6 and not studio AAA: that bar is hundreds of artists,
years and proprietary assets. No GTA assets, names or content are used.
What this is: the best phone-browser slice toward that feel today —
cinematic open world, her canonical presence beside you, a living
dawn city — upgrading always, slice by slice. IMA is her canonical
image in golden light, not yet a rigged 3D model (that still needs the
high-resolution HeyGen export + rights confirmation). Three.js loads
from CDN; offline, the fallback keeps her places reachable.

Engine-principle lineage from the reel (Wicked/Jolt/Effekseer/
Terrain3D/Voxel/Material Maker/Recast/ozz/meshoptimizer/FastNoise) is
kept in spirit: real 3D world, physics-feel coins/bursts, particles,
sculpted island, procedural materials/noise, ambient navigation,
jointed walkers, performance LOD.
