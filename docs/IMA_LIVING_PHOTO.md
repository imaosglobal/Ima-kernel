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

## Always-ask upgrade loop (Ori, 2026-12-29)
Every day ask honestly: what else can be upgraded in the editor, IMA, and Muse? Answer honestly (done / not yet / blocked and why), then ship the top honest upgrade. Never claim an upgrade that was not verified.
Editor gaps audited 2026-12-29: added brightness/contrast/color/warmth adjustment, reset, hold-for-before comparison, remembered locally on device. Not yet: redo, crop, rotate/flip image, true background removal, true 3D model from one photo, autosave of full project, keyboard shortcuts. Each is a future daily slice, honestly labelled until shipped.
