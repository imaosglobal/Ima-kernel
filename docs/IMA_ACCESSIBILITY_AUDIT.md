# IMA accessibility audit — ima-ui (2026-12-17)

Scope: `ima-ui/src/PublicApp.jsx/.css` (live entry via `main.jsx`),
`App.jsx/.css`, `index.css`, `components/*`, `ima-ui/index.html`, root
`index.html`, against WCAG 2.2 AA basics. Static audit only — no screen
reader or live-browser pass yet, so nothing here is "verified accessible".

PR #197 edits `ima-ui/src/PublicApp.jsx` and root `index.html`; this change
deliberately touches neither. Fixes land in a new layer
(`ima-ui/src/accessibility.css` + `accessibility.js`, wired in `main.jsx`)
that should be folded into `PublicApp.jsx` natively once #197 merges, and
the bridge deleted.

## Fixed in this PR

| Finding | Evidence | Fix |
|---|---|---|
| No skip link; `<main>` has no id | PublicApp return | Skip link (he/en) → `#ima-main`, `tabindex=-1` |
| Chat replies not announced | `.messages` had no live region (App.jsx already had `aria-live`) | `role="log" aria-live="polite"`, named, `tabindex=0` so history is keyboard-scrollable |
| Composer + feedback labelled by placeholder only | PublicApp textarea/input | Programmatic `aria-label` from placeholder, bilingual fallback |
| Auth error / character state silent; `aria-live` on whole hologram stage (contains a button) | GoogleLogin, Hologram | `role="alert"` / `role="status"` on the small text; live removed from stage |
| Nav unnamed; language select labelled only in English; decorative dots/rings/logo-in-link exposed | header, hero | `aria-label` he/en; `aria-hidden` + empty `alt` for duplicates |
| Focus indicator pale cyan `#55dce8` on white ≈1.6:1 (fails 1.4.11), missing on several controls, `outline:none` on composer | PublicApp.css:21, :9 | One `:focus-visible` rule, 3px `#5f3db4` (7.46:1 on white) + halo, all interactive elements |
| White text on `.primary` gradient: mid `#9b6ee0` 3.68:1, cyan end `#55cbd8` 1.92:1 (fails 1.4.3) | PublicApp.css:41 | Gradient stops `#5f3db4/#6d4cc4/#0f6b7a`, all ≥6:1; composer button likewise |
| Small muted text 2.99–4.31:1 (`#99958c`, `#8a7e75`, `#77746d`, …), placeholder `#8a7e75` 3.88:1 | index.css/App.css/PublicApp.css | `#59504a` (7.74:1 on `#fffdf9`), placeholder `#6b5f57` (6.18:1) |
| Touch targets ~32–38px (ghost/logout, select, footer links, chat close) | PublicApp.css:5–6 | `min-height/min-width: 44px` on interactive controls |
| Reduced motion partial: index.css killed only transitions, PublicApp.css only listed animations; JS `scrollIntoView({behavior:'smooth'})` ignores it | index.css:68, PublicApp.css:14/53 | Global reduced-motion block (animation+transition+scroll) in the layer; JS smooth-scroll still to fix natively |
| 9–11px labels; form text <16px (iOS zoom); anchors hidden under sticky header | all CSS | 12px floor, `max(16px,1rem)` fields, `scroll-padding-top:96px` |
| No forced-colors / prefers-contrast support | — | `forced-colors: active` (Highlight focus), `prefers-contrast: more` |
| Hebrew labels letter-spaced like Latin small caps (`.eyebrow` .18em) | PublicApp.css:7 | `[dir=rtl]` letter-spacing normal |
| Footer links identified by colour alone | App.css:82 | Underline + offset |

Already OK, verified in source: `<html lang="he" dir="rtl">`, viewport does
not disable zoom, runtime `document.documentElement.lang/dir` switch in
both apps, avatar `alt=""`, character image has real alt text, App.jsx chat
already has `aria-live` + labelled composer, Enter-to-send.

## Remaining (not in this PR)

1. **Native attributes in PublicApp.jsx** after #197 merges; delete
   `accessibility.js`. Includes: `scrollIntoView` honouring
   `prefers-reduced-motion`, feedback "saved" as `role="status"` (today the
   button label flips to ✓ silently), share result instead of `alert()`.
2. **Live verification**: keyboard-only walkthrough, VoiceOver/NVDA pass in
   Hebrew and English, 200%/400% zoom reflow, real-device touch targets.
   Static contract tests cannot prove any of this.
3. **Google sign-in button** is rendered by Google's iframe — its label,
   focus order and target size are Google's; check tab order around it.
4. **Heading order**: hero `h1` then section `h2`s is fine, but
   `.feedback-strip` has no heading and `components/MemoryPanel.jsx`
   starts at `h3` (unused component; `components/Message.jsx` hard-codes a
   speaker name and has no semantics — both look dead, confirm and delete).
5. **Colour-only state**: online dot / status pulse / hologram state rely
   on colour+motion; state text exists (`.holo-state`) — keep it visible.
6. **Root `index.html`** is a built artifact with an empty `#root` and no
   `<noscript>` content; the SEO fallback lives in `ima-ui/index.html`.
   Owned by the distribution track / PR #197 — not touched here.
7. Contrast of text over the gradient/blurred hero background and the
   hologram label should be measured on the rendered page, not from CSS.

## Evidence

`node tests/accessibility_contract.test.cjs` → `IMA_ACCESSIBILITY_CONTRACT=PASS`
(it was red on main before this PR: three assertions named strings that no
longer exist in App.jsx — updated to the real code, same semantics).
Static contract incl.
computed contrast ratios for every fixed colour pair. Passing it means the
attributes/rules exist, not that the page is accessible in use.
