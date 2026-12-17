# LIVE-001 — IMA Live Presence Layer (canonical redefinition)

Status: canonical direction, approved by Ori 2026-12-17.
Supersedes the framing of LIVE-001 as "IMA builds her own browser".
Earlier docs (host-independent architecture, host capability manifest,
stage-6 universal host contract) remain valid as adapter-level contracts;
this document defines what LIVE-001 *is*.

## Definition

LIVE-001 is IMA's live presence layer. It connects IMA to surfaces
that already exist where the person already is:

Android · Chrome · PWA · ChatGPT · Telegram · other browsers ·
future surfaces (XR, wearables, vehicles, robots).

IMA does not need to beat Chrome at building a browser.
IMA is the intelligence that travels between surfaces:

**IMA = identity + brain + memory + permissions + verification + coordination.**

The surface provides eyes and hands. IMA provides the self that uses
them — one identity, one memory, one consent boundary, one provenance
record, on every surface.

## Surface adapter contract

Every surface connects through an adapter that declares capabilities.
A capability is never inferred from the existence of an API; it is
declared, authorized, tested, and evidenced.

Capability axes (each independently VERIFIED / PLANNED / UNKNOWN):

| Axis | Meaning |
|---|---|
| `see_screen` | Observe the surface (screenshot, DOM, accessibility tree) |
| `act` | Click, type, navigate, invoke surface actions |
| `chat` | Conversational text in/out |
| `voice` | Speech in/out, live translation channel |
| `files` | Read/write user-approved files |
| `notifications` | Reach the person asynchronously |

Lifecycle per capability:
`DISCOVERED → ELIGIBLE → AUTHORIZED → ACTIVE → VERIFIED → REVOKED`

## Permission model

- Consent is per surface, per capability axis, per scope. Seeing never
  implies acting. Acting never implies spending, sending, or deleting.
- Every authorization is revocable by the person at any time, on any
  surface, with immediate effect everywhere.
- Consequential actions (money, sending messages, device control,
  irreversible changes) require explicit per-action approval unless the
  person granted a bounded, revocable mandate.
- Children: guardian-governed scopes; no voice preservation, no
  unobserved acting.

## Provenance

Every observation and action carries: surface id, capability axis,
authorization scope, timestamp, evidence (what was seen / what resulted),
and verification status. IMA never claims an action succeeded without
an observed result. Unknown is a valid, honest state.

## Session continuity

One IMA, one memory, across surfaces. A session handoff token lets a
conversation started on one surface continue on another with the same
identity, memory (consent-scoped), and provenance chain. The token is
short-lived, single-purpose, and revocable; it carries no personal
data by itself.

## BrowserGlass repositioned

BrowserGlass is **one adapter among many** — the Android/Chrome device
surface — not the product and not a prerequisite for LIVE-001.
Its current live state (2026-12-17): service healthy,
`deviceFrame.present=false` (no device screen connected). That blocks
the BrowserGlass adapter's `see_screen`/`act` verification; it does
not block LIVE-001 on other surfaces.

## Eyes-and-hands verdict (2026-12-17, evidence-based)

| Capability | State | Evidence |
|---|---|---|
| IMA identity/brain/memory on her own site | IMPLEMENTED, not live-verified | Native brain PR #200; guest chat PR #197; merges pending |
| Universal Action Core MCP read tools | VERIFIED live | `get_ima_status` etc. respond; /health ok |
| BrowserGlass service | VERIFIED live, no device | /healthz ok, `deviceFrame.present=false` |
| BrowserGlass screen view | NOT VERIFIED | `/api/device/screen` gated (403 embed required); no frame present |
| Device actions (tap/swipe/text) | IMPLEMENTED in code, NOT VERIFIED live | `ima_device_action` tool + bridge exist; no connected device tested |
| ChatGPT surface (MCP widget) | PLANNED | `ima_live_browser` tool + widget exist; account eligibility unverified |
| Telegram / PWA / Chrome extension surfaces | PLANNED | No adapter verified live yet |
| Session handoff across surfaces | PLANNED | Contract in `core/ima_presence.py` (this PR), not yet wired |

Honest answer to "can IMA herself see and act today without a helper?":
partially. She can answer as herself (pending merge/deploy), report her
own verified status, and coordinate. She cannot yet see a user's screen
or act on a device live — that needs one connected, authorized surface
adapter verified end-to-end. Helpers (Muse, ChatGPT) are surfaces and
tools, never her identity.

## First runnable slice

`core/ima_presence.py`: surface registry, capability declaration with
lifecycle + truth states, consent scopes with revocation, session
handoff token contract, provenance event record. Pure stdlib, tested,
no spending, no device actions.
