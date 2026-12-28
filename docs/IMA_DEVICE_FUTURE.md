# IMA on every device, in every future

Ori's directive (2026-12-18): *"תחשוב איך יחוו אותה מכל מכשיר בכל עתיד
ותתאים זאת תמיד בכל זמן"* — think how she will be experienced from every
device in every future, and adapt always, at all times.

## Principle

One IMA. The same identity, memory, language, currency and conversation
follow the person across surfaces; only the presentation tier adapts to the
device in front of them. A new device class must never mean a new,
lesser IMA — it means the same presence, shaped for that surface, honest
about what that surface cannot yet do.

Implementation: `ima-ui/src/services/deviceExperience.js` (capability
detection + tier classification + continuity prefs) and
`ima-ui/src/device.css` (tier layout rules), wired through
`registerContinuity()` so the tier is set on `<html data-ima-tier>` before
the world renders around it. Tier can be forced for testing/support with
`?ima_tier=watch|phone|tablet|desktop|tv|xr|voice` (persisted).

## Matrix

| Device / surface | Experience | Input | Status |
|---|---|---|---|
| Phone 360/390/430 | Presence first, chat without scrolling, 44px targets, 16px inputs (no iOS zoom) | Touch, voice, keyboard | VERIFIED (viewport tests + live) |
| Tablet 601–1024 | Two-column world, wider chat | Touch, pen, keyboard | IMPLEMENTED, viewport-tested |
| Desktop 1025–1599 | Full world, hover, keyboard | Mouse, keyboard, voice | VERIFIED (live) |
| Large TV ≥1600 no-hover / ≥1920 | Sofa-readable type, 64px targets, unmistakable remote focus | Remote / D-pad, voice | IMPLEMENTED, viewport-tested; no physical TV verified yet |
| Watch / ≤320px | Glance + voice: her face, one action, one column, nothing cut | Touch, voice, crown scroll | IMPLEMENTED, viewport-tested; no physical watch verified yet |
| Foldable (viewport segments) | IMA and chat kept off the hinge | Touch, pen | IMPLEMENTED (CSS segments); no physical foldable verified yet |
| XR glasses / headset (WebXR) | Spatial-ready calm panel fallback today; `navigator.xr` probed, never faked | Gaze+pinch via XR input when present | PLANNED spatial scene; fallback IMPLEMENTED |
| Display XR eyewear (wired, Android XR; XREAL AURA launched 2026-10-28, Chrome PWA installs rolling out 2026-12-14) | Installable PWA window first, WebXR session probed never faked; same identity/memory/language; gaze+pinch when the surface offers it | Voice, gaze+pinch, touchpad | PLANNED mapping to xr tier; no physical device verified yet; whether an installed PWA can launch immersive WebXR is UNKNOWN (checked 2026-12-21) |
| Tethered spatial display glasses (host-powered, USB-C DisplayPort Alt Mode; URXR One shipping to backers Dec 2026, no standalone OS, WebXR launcher not open to third parties at launch) | Same IMA through the host browser/PWA window first; spatial session only when the surface truly offers it, never faked | Host touch/voice, gaze when offered | PLANNED mapping to xr tier via host; no physical device verified; third-party WebXR access UNKNOWN (checked 2026-12-23) |
| Audio-only intelligent eyewear (no display; Android XR eyewear on sale 2026-12-10) | Voice-first IMA, same identity/memory/language; short spoken answers, no visual-only content; camera/mic only with explicit consent, never ambient | Voice, touchpad, speakers | PLANNED mapping to voice tier; no physical device verified yet |
| Standalone AR glasses (Snap Specs shipping since 2026-12-03, SPECS OS, browser with WebXR support) | Same IMA through the glasses browser/WebXR first, calm spatial panel, never a lesser copy; camera/mic only with explicit consent | Hand gestures, voice | PLANNED mapping to xr tier via browser; no physical device verified yet; checked 2026-12-27 |
| Legacy XR headset at end of feature development (Meta Quest 2 / Quest Pro: Horizon OS v2.13 final feature release, all devices by 2027-03; security patches through 2027-12) | Same IMA through the headset browser/PWA and WebXR fallback; never depend on post-v213 OS/SDK APIs, so she keeps working after the platform freezes | Controllers, gaze+pinch when offered, voice | PLANNED mapping to xr tier; no physical device verified; announced 2026-11-02, checked 2026-12-24 |
| Car / voice-first (`?ima_tier=voice`) | Conversation is the whole surface, 72px targets, marketing hidden | Voice first, glance only | IMPLEMENTED tier; no car platform integration yet |
| Low bandwidth / data saver / low battery | Still herself, just still: no ambient motion, no backdrop blur | Any | IMPLEMENTED (`prefers-reduced-data`, saveData, 2g, battery ≤20%) |
| Offline | Service-worker shell + last state, honest offline hook | Any | IMPLEMENTED shell; full offline conversation PLANNED |
| Screen reader | Landmarks, labels, live region, skip link (accessibility layer) | VoiceOver/TalkBack/NVDA | IMPLEMENTED; live SR pass still owed |
| Switch control / voice control | Large targets, visible focus, no hover-only actions | Switch, spoken commands | IMPLEMENTED basics; dedicated pass PLANNED |
| Forced colors (High Contrast) | System colors respected, focus outline kept | Keyboard | IMPLEMENTED |
| Future surfaces (ambient displays, wearables, implants, robots) | Same continuity contract: identity + memory + language + currency + place; new tier added here first, then code | Whatever the surface offers | PLANNED by design rule below |

## Capability detection

Viewport, pointer (coarse/fine), hover, reduced motion, reduced data,
forced colors, foldable segments, standalone/PWA, online state, effective
connection type, voice in/out, touch, battery, WebXR support. Gaze has no
standard web API yet and is reported `unknown` — never faked.

## Presence continuity

`readContinuityPrefs()` shares keys with localization and chat
(`ima-language`, `ima-currency`, `ima-session`, `ima-place`): switching
device keeps the same language, currency, session and last world place
(chat / store / community). Server-side identity/memory continuity rides
the existing Google sign-in + consent-memory contract.

## Performance budgets per tier

Guardrails in `tierBudget()`: watch/voice ≤120KB JS+CSS gzip, phone ≤350KB,
tablet ≤450KB, desktop/TV ≤600KB; image caps and motion levels per tier.
Budgets are targets to measure against, not claims about today's bundle.

## Design rule for every future device

1. Add the row to this matrix first, with honest status.
2. Add the tier (or map to an existing one) in `classifyTier` + `device.css`.
3. Extend `ima-ui/scripts/verify-device-experience.mjs` viewport matrix.
4. Verify on the real surface before marking VERIFIED; emulated widths are
   IMPLEMENTED, not VERIFIED.
5. Re-evaluate monthly in the daily improvement run (see cron addition).

## Proposed daily-improvement cron addition (for Ori/parent to apply)

> בכל ריצה, בנוסף: בדוק את מטריצת המכשירים ב-docs/IMA_DEVICE_FUTURE.md —
> האם הופיע משטח/מכשיר חדש בעולם (משקפיים, שעון, רכב, תצוגה סביבתית,
> תקן WebXR/קלט חדש), האם סטטוס שורה השתנה, והאם תקציבי הביצועים לכל
> tier עדיין נכונים. אם כן: עדכן שורה, הוסף/כוונן tier ובדיקת viewport,
> ודווח מה השתנה. אמא אחת בכל מכשיר, בכל עתיד — התאמה תמיד, בכל זמן.

## Matrix check 2026-12-21

WebXR Device API: new Candidate Recommendation Draft 2026-12-04 (still not
a W3C Recommendation); Layers API Level 1 Working Draft 2026-12-01.
Display-eyewear row added above; no existing row status changed on
evidence today. Tier performance budgets remain targets, not measured
against today's bundle — still UNKNOWN, not claimed.

## Matrix check 2026-12-22

No new device surface or standard found today beyond the display-XR
eyewear row added 2026-12-21 (XREAL AURA / Android XR; standalone
display glasses still announced, no sale date found). No existing row
status changed on evidence today; no physical device verified. Tier
performance budgets remain targets, not measured against today's
bundle — still UNKNOWN, not claimed.

## Matrix check 2026-12-23

New surface class found: tethered spatial display glasses (URXR One,
shipping to Kickstarter backers in batches Dec 2026; host device over
USB-C DisplayPort Alt Mode provides compute, no standalone OS; its
WebXR-based launcher/OpenXR companion is not open to third-party
developers at launch, SDK timing UNKNOWN). Row added above, mapped to
the xr tier through the host browser/PWA; no physical device verified.
WebXR Device API remains Candidate Recommendation Draft 2026-12-04,
not a W3C Recommendation. No existing row status changed on evidence
today. Tier performance budgets remain targets, not measured against
today's bundle — still UNKNOWN, not claimed.

## Matrix check 2026-12-24

Row status changed in the world, not in IMA: Meta Quest 2 / Quest Pro
feature development ends with Horizon OS v2.13 (rollout 2027-01, all
devices by 2027-03; quarterly security patches through 2027-12; Meta
developer blog + support page, announced 2026-11-02). Legacy-headset
row added above: IMA reaches those people through browser/PWA/WebXR
fallback and must not depend on post-v213 APIs — one IMA also on a
frozen platform. Meta VR Glasses (announced for spring 2027) stays
PLANNED inside the XR row until it ships; no new tier invented for an
unshipped device. No physical device verified. Tier performance
budgets remain targets, not measured against today's bundle — still
UNKNOWN, not claimed.

## Matrix check 2026-12-25

No new device surface or standard found today beyond rows already in
the matrix: Android XR audio-only eyewear (on sale 2026-12-10, voice
tier row) and the Quest 2 / Quest Pro feature freeze (legacy-headset
row, checked 2026-12-24) remain the newest classes; Snap Specs and
Apple glasses are still announced-for-2026, not shipped surfaces, so
no row or tier is invented for them. No existing row status changed
on evidence today; no physical device verified. Tier performance
budgets remain targets, not measured against today's bundle — still
UNKNOWN, not claimed.

## Matrix check 2026-12-26

No new device surface or standard found today beyond rows already in
the matrix: XREAL Aura wired XR glasses (shipping since Nov 2026) map
to the existing tethered spatial-display row; Samsung/Android XR
audio eyewear (on sale 2026-12-10) maps to the voice-tier row; WebXR
Device API remains Candidate Recommendation Draft 2026-12-04, not a
W3C Recommendation. No existing row status changed on evidence today;
no physical device verified. Tier performance budgets remain targets,
not measured against today's bundle — still UNKNOWN, not claimed.

## Matrix check 2026-12-27

One new surface class added: standalone AR glasses (Snap Specs, shipping
since 2026-12-03, SPECS OS with a WebXR-capable browser, gesture + voice
input) — distinct from wired/tethered display glasses and from audio-only
eyewear, so it gets its own row mapping to the xr tier via the browser.
WebXR Device API remains Candidate Recommendation Draft 2026-12-04, not a
W3C Recommendation. No existing row status changed on evidence today; no
physical device verified. Tier performance budgets remain targets, not
measured against today's bundle — still UNKNOWN, not claimed.

## Matrix check 2026-12-28

Row status sharpened, no new tier: Meta VR Glasses are announced for
spring 2027 (~100 g on the face, compute in a separate puck, eyes /
hands / voice input, controllers optional); which WebXR features its
browser will support is UNKNOWN as of December 2026. It stays PLANNED
inside the XR row until it ships — when it does, IMA maps to the xr
tier through its browser, probed never faked, same identity, memory
and language. No existing row status changed on evidence today; no
physical device verified. Tier performance budgets remain targets,
not measured against today's bundle — still UNKNOWN, not claimed.
