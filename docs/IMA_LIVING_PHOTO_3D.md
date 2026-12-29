# IMA Living Photo — flat image to living 3D/hologram, any smartphone
Ori, 2026-12-29. Shared Muse+IMA software. Honest: true hologram needs a
special display (light-field/holographic). A regular smartphone gives a
convincing depth illusion; the same pipeline feeds real displays via adapters.

## Exists in the world already (researched 2026-12-29)
- Immersity AI (Leia, ex-LeiaPix): 2D→depth animation, stereo/anaglyph/SBS,
  depth maps, XR export. Free watermarked, paid from ~$4.99/mo. No hologram
  on a normal screen, no 3D object.
- Facebook 3D Photos, CapCut 3D zoom: parallax wiggle from depth.
- Image-to-3D mesh: Meshy, Tripo, Rodin (free tiers, paid ~$20-30/mo);
  open: TripoSR, Hunyuan3D, TRELLIS. Real rotatable model, quality varies.
- Depth estimation open: Depth Anything V2, MiDaS (free, on-device possible).
- Looking Glass / Leia switchable displays: real holographic depth, special
  hardware, expensive.
- Phone hologram apps: mostly Pepper's-ghost pyramid tricks / glow effects.
IMA advantage = combination nobody ships as one free, private, maternal
experience: local-only processing, every language, accessibility, living
motion (blink/breathe/sway), all modes in one tap, future-display adapters,
inside IMA herself (chat-operated), free tier, shop for prints/frames later.

## Prototype shipped now: ima-ui/public/living-photo.html
Upload (local only, never sent) → 28 depth slices parallax, touch + gyro
tilt, breathing/sway/blink default subject, modes: 3D parallax, pseudo-
hologram (dark, glow scanlines), anaglyph, side-by-side Cardboard VR,
WebXR button only if device supports it. Device-language he/en/ar/es.
Future adapter interface in code: {id, supported(), present(frame)} for
holographic/light-field/XR/unknown displays.
Limits: slice depth is heuristic, not AI depth yet; blink only on default
subject until face landmarks land.

## Roadmap
1. On-device AI depth (Depth Anything small via ONNX/WebGPU), inpainting edges.
2. Face landmarks → blink, gaze follows finger, smile; body sway.
3. Image-to-3D mesh option (open model server-side free tier / partner API),
   GLB in WebXR/AR, print in shop.
4. Export MP4/GIF/SBS/anaglyph/spatial; share to Facebook/WhatsApp.
5. Adapters: Looking Glass, Leia, Vision Pro/Quest spatial, future displays.
6. Chat-operated inside IMA, all languages, reduced-motion accessibility.
Privacy: local first; any cloud step explicit consent, delete after.
Free tier: unlimited local parallax/hologram; paid later only for heavy
mesh/export, through signed fiscal home, no fake checkout.
