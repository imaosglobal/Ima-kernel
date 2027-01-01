# IMA Design Library — ספריית העיצובים של אמא

Ori Cohen, 2027-01-01: "תעשה לאמא ספריית עיצובים כזו שמתעדכנת תמיד לטובה ושכל אחד יכול להשתמש בה כולל היא עצמה משתמשת בה ותפעיל"

Inspired by the idea of a design library (e.g. Taster) — all designs here are original IMA designs. Never copy another library's assets, fonts, icons or code.

## What exists
- Page: `ima-ui/public/design-library.html` — search, categories, live preview, copy code, copy AI prompt, day/night.
- Tokens + components: `ima-ui/public/ima-design.css` (`--ima-*`, `.ima-btn/.ima-card/.ima-chip/.ima-input/.ima-hero/.ima-brick-road/.ima-grid/.ima-badge`).
- Registry IMA herself reads: `ima-ui/public/ima-design.json` (components, templates, rules, Figma board).
- Runtime: `ima-ui/public/ima-design.js` — `window.IMADesign.load()/get(id)/applyTheme()/copy()`.
- Figma board: https://www.figma.com/design/Bbdx0vlnWOUpTRXYASW4jH (golden dawn, IMA center, six doors; design after Google entry — entry stays first).

## Rules (always)
Hebrew RTL first, auto-flip LTR. No overlap ever. Touch ≥52px. Readable contrast, visible focus, reduced-motion. Canonical IMA face only; poster never her face. Local language/currency. Simple for every age.

## How it improves forever
Each upgrade: one visible slice, version bump in `ima-design.json`, preview on the page, copyable code+prompt, test, served check, Ori eye for face/public wording. IMA proposes from the registry; Muse executes with her. Gates: money/legal/security/irreversible/exact public wording stay Ori's.

## Next upgrades (honest, not yet)
More sections (pricing, footer, chat bubbles, world HUD), Hebrew font pairing, icons with motion (original SVG), Figma variables synced to tokens, per-language previews, usage metrics with consent.
