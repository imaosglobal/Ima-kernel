# IMA Futuristic Photo Editor — עורך תמונות עתידני

Live: https://imaosglobal.github.io/Ima-kernel/living-photo.html
Creator: Ori Cohen. Free, private (photo never leaves the device), no special equipment.

## What it does
Any flat photo gets living 3D depth. The user chooses a photo — that is all.
IMA auto-detects the device/platform (phone/tablet/desktop/large screen, touch or
mouse, tilt sensor, WebXR support, screen size/DPR, reduced-motion, low power)
and auto-selects mode, depth, motion and quality. Manual override is secondary,
collapsed. The page learns per-device locally only (localStorage: chosen mode,
whether tilt works, adaptive layer count) — nothing is sent anywhere.

Modes: parallax depth, floating hologram-like, orbit 3D mesh (drag to rotate;
backside approximated — one photo cannot know what is behind), red/cyan paper
glasses, cardboard VR stereo (two near-identical images converging to one),
Pepper's Ghost pyramid (DIY transparent pyramid = hologram in air), WebXR when
the device supports it (button disabled with reason otherwise — never a dead button).

Honest limits: true hologram needs a special display or optics; on a flat phone
this is a convincing depth illusion. Full all-angle truth needs a full 3D model.

## Use-case presets (shareable links)
- Product/business: `?use=product` · Vehicle/transport design: `?use=vehicle`
- Building/architecture: `?use=building` · Real estate: `?use=realestate`
- Fashion: `?use=fashion` · Education: `?use=education`
- Hobby/art: `?use=hobby` · Medical illustration (illustration only, not diagnosis): `?use=medical`

Each preset tunes depth/motion/default mode and shows a plain tip. Any other
use works with the plain link.

## Distribution (prepared; publish only with Ori's exact approval)
- Site: sitemap + llms.txt entries; share button (Web Share / copy link) with preset links.
- Draft post (HE, for Ori to approve before publishing anywhere):
  "כל תמונה שטוחה יכולה לקבל עומק וחיים — אוטומטית, לפי המכשיר שלכם, בלי מכשור מיוחד ובלי שהתמונה עוזבת את הטלפון. למוצר, לרכב, לבניין, לדירה, לבגד או ליצירה. חינם, מאמא IMA: https://imaosglobal.github.io/Ima-kernel/living-photo.html — אורי כהן, יוצרה של אמא"
- Draft post (EN): "Any flat photo can gain living 3D depth — automatically adapted to your device, no special equipment, and the photo never leaves your phone. For a product, a vehicle, a building, a home, fashion or art. Free, from IMA: https://imaosglobal.github.io/Ima-kernel/living-photo.html"
- Directory targets (free, fit-first): Product Hunt (only when first minute is measured),
  AlternativeTo, SaaSHub, Future Tools, PWA directories, itch.io (tool), Hugging Face Space demo.
  Each submission: exact text shown to Ori first; no sending without approval.

## Standing upgrade
Folded into IMA daily improvement: every day improve detection (new devices/XR),
depth quality (on-device depth models when free/small enough), presets, languages,
and distribution — measured, one visible improvement at a time, no regression.
Future displays plug in via the adapter interface in the page
(`{id, supported(), present(frame)}`): holographic, light-field, XR, unknown.

## Device table (single source of truth, rendered inside the editor)
The editor shows this table under the auto banner, highlights the real current
device ("אתם כאן") with the evidence signals, and applies that row's mode,
layers and motion automatically. Detection re-runs on resize/orientation and
after UA Client Hints arrive. Manual choice always wins; cardboard VR is an
accessory (phone in cardboard), never a device row and never auto-selected.

| Device | Detected by | Auto choice | Control |
|---|---|---|---|
| Phone | small screen, touch, tilt sensor | depth | tilt, drag, pinch |
| Foldable phone | fold posture / screen segments | depth | tilt, drag, pinch |
| Tablet | medium/large touch screen | depth | drag, pinch, pen |
| Computer / laptop | mouse/trackpad, normal screen | 3D orbit | mouse, wheel |
| Large screen | very wide screen with mouse | 3D orbit, bigger image | mouse, wheel |
| Smart TV | TV browser, no touch, far screen | gentle depth | remote/arrows |
| VR / AR glasses | headset UA / WebXR | depth; VR only on tap | gaze, hand, controller |
| Watch / tiny screen | very small screen | simple gentle depth | simple touch |
| New / unknown | matches no row | safe depth everywhere | drag always works |

Verified by `ima-ui/scripts/test-device-table.mjs` (11/11 classification cases).
