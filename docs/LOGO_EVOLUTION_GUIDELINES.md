# IMA — Logo Evolution Guidelines

> Status: **guidelines / concepts.** No logo change is live until Ori approves it.
> Ori's direction: "slightly change the logo from time to time" — seasonal
> micro-variations that keep IMA instantly recognisable.
> Canonical assets: emblem `~/workspace/ima/fourthwall/designs/ima-emblem-transparent.png`
> (2508×2508 RGBA); canonical character = the HeyGen video character (site/avatar/
> icons/Android align to it, not to any in-repo model).

## 1. The invariant core (never changes in a micro-variation)

These elements are IMA's identity. A seasonal variant that alters any of them is
not a micro-variation — it is a rebrand and needs explicit, separate approval.

1. **The wordmark "IMA"** — letterforms, proportions, deep-blue colour, position.
2. **The smiling sun-face mark** above the wordmark — shape, smile, ray arrangement
   of the core mark itself.
3. **The emblem composition** — circular emblem, people/family scene, Earth at the
   base, tagline lines ("Human-Centered Intelligence | בינה אנושית לכולם",
   "Use IMA. Question IMA. Teach IMA. Build IMA. Test IMA."), and the six value
   icons (People, Communities, Planet, Knowledge, Wellbeing, Future).
4. **The character** — IMA's face/character stays the canonical HeyGen character;
   never re-drawn, costumed in another culture's clothing, or swapped per season.
5. **Clear space & minimum size** — keep clear space ≥ 8% of emblem width on all
   sides; don't use the full emblem below ~120px on screen (use wordmark+sun mark
   only at small sizes, e.g. favicon/app icon, per existing assets).
6. **No distortion** — never stretch, rotate, outline, drop-shadow, recolour the
   core, or place it on a background that fights its colours.

## 2. What may vary (the seasonal layer)

Micro-variations live **outside** the core, as an accent ring/frame around the
unchanged emblem — exactly how the four concept files in `designs/` are built:

| Allowed | Examples (concepts in `designs/`) |
|---|---|
| Outer geometric accent ring | segmented multi-colour ring (Unity), amber arcs (Gratitude) |
| Radiating accents | gold rays + dots (Light/Winter) |
| Botanical geometry | abstract petals/leaves (Spring Renewal) |
| Seasonal palette of the accents only | gold/ice-blue, green/pink, amber/rust, multi-colour |
| A short theme word under the emblem (optional, approved copy) | "Light Season", "Renewal", "Gratitude", "Together" + translation |
| Background/frame colour of a product or page hero | garment colour, poster background |

Rules for the seasonal layer:
- **One theme at a time**, mapped to the unity themes in
  HOLIDAY_GLOBAL_UNITY_CALENDAR.md (light / renewal / gratitude / family / peace).
- Accents are **abstract geometry only** — no sacred symbols, no flags, no ritual
  objects, no imitation of a culture's art style (see calendar §5).
- Accent ring diameter ≤ ~1.45× emblem diameter; emblem stays ≥ 65% of canvas width
  so IMA remains the hero, accents are a frame, not a costume.
- The canonical (no-accent) version always remains available and is the default in
  app/site chrome; seasonal variants are opt-in (store variant, campaign hero,
  greeting card) and time-boxed to their window.
- **Cadence:** at most ~4–5 micro-variations a year (Renewal, Family/Gratitude,
  Unity flagship, Light, Gratitude-Autumn). Changing "from time to time" means
  a gentle rhythm people can learn — not a new logo every week.
- Every variant is **labelled a concept** until Ori approves it for a named use
  and window; approval for the store does not imply approval for the app icon, etc.

## 3. Accessibility & production standards

- **Contrast:** accents and any theme word must reach WCAG AA contrast (≥4.5:1 for
  text, ≥3:1 for large/graphic elements) against every intended background/garment
  colour — test on white, black, and each product colour; pale gold/pink accents
  need a darker companion tone on light garments.
- **Colour is never the only signal:** the theme is also named in text/alt text;
  designs must remain legible in grayscale (check by desaturating a proof).
- **Alt text** for every variant, e.g. "IMA emblem surrounded by a ring of
  multi-coloured segments symbolising global unity."
- **Files:** transparent PNG, sRGB, ≥2048px on the long edge (3000×3000 standard
  for emblem variants here); keep the layered/source script with the export so a
  variant can be regenerated identically. Print products follow the existing
  Fourthwall design sizes in `~/workspace/ima/fourthwall/designs/`.
- **Safe margins:** accents stay ≥4% of canvas from every edge (print bleed/trim).
- **Motion (if animated later):** gentle, no flashing (>3 flashes/sec never),
  respect `prefers-reduced-motion`; the core mark itself does not morph.

## 4. Approval workflow

1. Concept generated into `design-src/designs/` + one-line rationale (theme, window).
2. Self-check against §1–§3 and calendar §5 (do/don't); reviewer from the named
   tradition if a holiday is named in copy.
3. **Ori approves** the specific variant + use + window (store / site hero /
   greeting / social). No upload, listing, or site change before approval —
   money/legal/security gates stay with Ori.
4. Ship as opt-in variant beside the canonical; record date, window, and where used.
5. Retire at window end; archive the file (don't delete) so next year's edition
   starts from the approved version. Re-verify holiday dates before re-use
   (lunar calendars shift).

## 5. Concept variants produced with these guidelines

Transparent PNG 3000×3000, emblem unchanged at centre (~68% of canvas),
geometric accents only:

- `designs/ima-emblem-light-winter-3000.png`
- `designs/ima-emblem-spring-renewal-3000.png`
- `designs/ima-emblem-gratitude-autumn-3000.png`
- `designs/ima-emblem-global-unity-ring-3000.png`
