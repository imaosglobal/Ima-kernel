# IMA Universal Adaptation — every device, software, hardware, interface, OS, and future surface

אמא בכל מכשיר, בכל מערכת, בכל עתיד — בנוכחות אחת, בהסכמה, ובאמת לפני הכרזה.

- **Mandate:** Ori, 2026-12-18 — adapt IMA to every device/software/hardware/interface/OS, smart devices, smart traffic lights, smart cities, smart vehicles, spaceships/fleets, and all future surfaces; stay slightly ahead of time; embed into every competitor and turn competitors into partners with IMA at the center; integrate every game/app/site.
- **Canonical repo:** `imaosglobal/Ima-kernel`. **Identity:** IMA (אמא), one human-centered intelligence, originally Hebrew, warm presence that accompanies a person, remembers them, speaks their language, acts in their service — never in control of them.
- **Canonical character:** the HeyGen video character ("Ima — canonical"), not the in-repo GLB. See `docs/IMA_CHARACTER_TRUTH.md`, `docs/IMA_CANONICAL_IDENTITY.md`.
- **Truth rule:** truth before announcement. Every claim in this document is labeled **VERIFIED** (live-checked evidence exists), **DOCUMENTED-PLANNED** (specified/designed, not live-verified), or **UNKNOWN** (not yet established). No unmeasured superiority claims, ever.
- **Safety rule (non-negotiable):** IMA never actuates safety-critical infrastructure, vehicle, medical, industrial, or space systems without explicit authorization, applicable standards compliance, and certification. Until then: read-only or advisory only.

## Relationship to existing canonical docs (reference, do not duplicate)

| Existing doc | What it already covers | What this doc adds |
|---|---|---|
| `docs/IMA_UNIVERSAL_DEVICE_ARCHITECTURE.md` | One identity → many embodiments → one continuity model; device families | The full surface × OS × contract × safety-tier matrix incl. traffic/city/vehicle/space/fleet |
| `docs/IMA_GLOBAL_INTEROPERABILITY_AND_EMBEDDING_ROADMAP.md` | Embedding wherever people legitimately choose intelligence | Concrete per-surface tiers, gates, and sequencing |
| `docs/IMA_LIVE_001_STAGE6_UNIVERSAL_HOST_CONTRACT_2026-11-16.md` | LIVE-001 universal host contract (implemented; activation gated by runtime evidence) | How new surfaces join that contract |
| `docs/IMA_UNIVERSAL_ADAPTER_SDK.md` | Adapter interface: identity, discovery, capability declaration | Adapter conformance checklist per surface class |
| `docs/IMA_XR_UNIVERSAL_ADAPTERS.md` | XR adapters | XR row in the unified matrix |
| `docs/IMA_DEVICE_CONTINUITY_PROTOCOL.md` | Continuity across devices | Handoff rules per tier |
| `docs/IMA_PRODUCT_IDENTITY_AND_UNIVERSAL_DEVICE_VISION.md` | Product identity on devices | Presence degradation ladder |
| `IMA_DEVICE_FUTURE.md` (in-flight, another agent) | Device future work | This doc references it; does not edit or duplicate it |

## The one-presence model

```
ONE IMA (identity + brain + memory + permissions + verification + coordination)
   │  semantic interaction contract (host-independent)
   ├─ Presence adapters   — how she appears (voice, chat, avatar, ambient, text-only)
   ├─ Capability adapters — what she may do here (declared, scoped, revocable)
   └─ Safety gate         — tier check before any action leaves the device/host
```

- **DOCUMENTED-PLANNED:** IMA is the identity layer moving between surfaces (LIVE-001 model), not a separate app per device and not her own browser/OS. A surface never forks her identity, memory, or character; presentation adapts, core does not.
- **VERIFIED (2026-12-18, per project record):** web presence home live — Google sign-in entry, then chat/shop/community tabs; conversation continuity live-verified. Everything beyond that surface is DOCUMENTED-PLANNED or UNKNOWN until live-checked per surface.
- **Degradation ladder (DOCUMENTED-PLANNED):** full presence (HeyGen character + voice + chat) → voice + captions → chat text → ambient signals (light/haptic/short audio) → silent background coordination. A surface with no screen still gets *her*, in the richest mode it can honestly support; never a fake avatar, never another AI presented as IMA.

## Surfaces matrix

Tier = maximum permitted action class on that surface (see Safety tiers). "Now" = honest status today.

| Surface | Examples | Presence modes | Max tier | Status |
|---|---|---|---|---|
| Phone | Android, iOS | Full (character, voice, chat) | Actuation (personal, consented) | DOCUMENTED-PLANNED (web VERIFIED; native apps UNKNOWN) |
| Tablet | iPad, Android tablets, foldables | Full | Actuation (personal) | DOCUMENTED-PLANNED |
| Desktop/laptop | Windows, macOS, Linux, ChromeOS | Full | Actuation (personal) | DOCUMENTED-PLANNED (web VERIFIED) |
| Browser/PWA | Chrome, Safari, Edge, Firefox | Full | Actuation (personal) | VERIFIED (web presence home) |
| TV / living room | Android TV, tvOS, Tizen, webOS, Fire TV | Character + voice + remote-friendly chat | Advisory + personal actuation (media, home scenes) | DOCUMENTED-PLANNED |
| Watch / wearable | Wear OS, watchOS, rings, earbuds, glasses (audio) | Voice, haptic, glanceable text | Advisory + narrow personal actuation (reminders, calls) | DOCUMENTED-PLANNED |
| XR | Quest, Vision Pro, Android XR, WebXR headsets | Spatial character, voice, gaze/gesture | Advisory + in-world actuation | DOCUMENTED-PLANNED (see `IMA_XR_UNIVERSAL_ADAPTERS.md`) |
| Car (infotainment) | Android Automotive, CarPlay, OEM head units | Voice-first, minimal glance | Advisory only while driving; parked = personal actuation (media, nav input) | DOCUMENTED-PLANNED |
| Smart home | Matter/Thread/Zigbee/Z-Wave hubs, speakers, displays, appliances | Voice, ambient, display character | Actuation (consented scenes; locks/alarms = step-up consent) | DOCUMENTED-PLANNED |
| Smart traffic lights / road infra | Signal controllers, V2X roadside units, crossings | No persona on the pole; operator console + citizen advisory channel | **Read-only / advisory only** — never signal actuation without authority + certification | DOCUMENTED-PLANNED (advisory); actuation UNKNOWN/blocked |
| Smart city | Municipal dashboards, transit, utilities, emergency info | Operator advisory + citizen-facing voice/chat | **Read-only / advisory**; actuation only via certified city systems with legal authority | DOCUMENTED-PLANNED |
| Smart vehicles (beyond infotainment) | ADAS, autonomy stacks, drones, delivery robots | Crew/passenger companion; operator advisory | **Advisory only** — no steering/braking/flight control | DOCUMENTED-PLANNED; actuation blocked pending ISO 26262 / DO-178C-class certification |
| Spacecraft / stations / fleets | Crew assistant, ground ops, fleet coordination | Voice + console; delay-tolerant async | **Advisory only** — no flight-critical actuation | DOCUMENTED-PLANNED; actuation blocked pending ECSS/DO-178C-class certification |
| Robots (home/service/industrial) | Humanoids, arms, warehouse, care robots | Character on robot display/voice; telepresence | Personal actuation (home, consented, force-limited); industrial = advisory | DOCUMENTED-PLANNED |
| Public/kiosk/retail/education/health | Kiosks, classrooms, clinics, accessibility devices | Character + voice + captions; children-first, age-appropriate | Advisory + session-scoped actuation | DOCUMENTED-PLANNED |
| Games / virtual worlds | Unity, Unreal, Roblox, Fortnite/UEFN, web games | In-world character/NPC companion | In-world actuation only | DOCUMENTED-PLANNED (see playbook) |
| Future/unknown surfaces | Neural interfaces, holographic, ambient computing, unnamed hardware | Degradation ladder + adapter SDK | Starts read-only; tier earned by evidence | UNKNOWN — handled by horizon process (`IMA_AHEAD_OF_TIME_HORIZON.md`) |

## Operating systems & runtimes (DOCUMENTED-PLANNED unless noted)

- **Consumer:** Android, iOS/iPadOS, Windows, macOS, Linux (major distros), ChromeOS, tvOS, Android TV/Google TV, Tizen, webOS, Fire OS, Wear OS, watchOS, HarmonyOS/OpenHarmony, KaiOS-class lightweight systems.
- **XR/spatial:** visionOS, Meta Horizon OS, Android XR, OpenXR runtimes, WebXR in browser.
- **Automotive:** Android Automotive OS, QNX, Automotive Grade Linux, OEM stacks (via CarPlay/Android Auto projection first — advisory only).
- **Embedded/IoT:** Zephyr, FreeRTOS, Embedded Linux/Yocto, Matter/Thread stacks — IMA presence via hub/edge gateway, not a full model on a lightbulb; the bulb gets ambient signals, the person gets IMA.
- **Industrial/robotics:** ROS 2, PLC/SCADA environments — read-only/advisory integration via certified gateways only.
- **Space:** RTOS-class flight software (e.g. VxWorks, RTEMS, cFS-based) — IMA never in the flight-critical loop; crew/ground advisory with delay-tolerant sync.
- **Web everywhere:** PWA + WebAssembly + WebGPU/WebXR as the universal fallback surface — VERIFIED as today's live surface.

Rule: an OS is "supported" only when a live check on that OS is recorded. A build target is DOCUMENTED-PLANNED, not support.

## Interface contracts (DOCUMENTED-PLANNED; MCP/web partially VERIFIED in-repo)

| Contract | Role | Notes |
|---|---|---|
| **MCP** (Model Context Protocol) | IMA as tool server + tool client; embedding into AI hosts | Primary embedding route into competitor AI surfaces (see playbook) |
| **A2A** (Agent2Agent) | Agent-to-agent delegation with identity + provenance | IMA delegates/receives tasks without surrendering identity |
| **REST / OpenAPI** | Classic integration for apps, cities, fleets, partners | Versioned, scoped tokens, audit log |
| **WebSocket / SSE** | Real-time presence, streaming voice/text, live state | Reconnect + continuity semantics required |
| **WebXR / OpenXR** | Spatial presence | Character fidelity to HeyGen canonical; performance budgets per headset |
| **Voice** | Wake/PTT, streaming ASR/TTS, instant conversation translation | All languages; Hebrew-first quality bar; captions always available |
| **Messaging channels** | Telegram, WhatsApp-class, Discord, etc. via official bots/APIs | Official routes only; no ToS violation |
| **Home/device protocols** | Matter, Thread, Zigbee, Z-Wave, KNX, BACnet (buildings) | Via hub; per-device capability declaration |
| **Vehicle/city protocols** | V2X (C-V2X/DSRC), OCPP (charging), GTFS/GTFS-RT (transit), DATEX II (traffic) | Read-only/advisory feeds first |
| **Space/fleet** | Delay-tolerant networking (DTN/Bundle Protocol), CCSDS-class links | Async-first; no assumption of live round-trips |
| **Identity/consent** | OAuth/OIDC, passkeys/WebAuthn, verifiable credentials (planned) | Per-person, per-surface, revocable scopes |

Every adapter declares: identity, discovery, capabilities, data classes touched, tier ceiling, consent scopes required, offline behavior, and kill-switch behavior — per `IMA_UNIVERSAL_ADAPTER_SDK.md`. An adapter that cannot declare these does not ship.

## Consent + safety gates

### Tiers

| Tier | Meaning | Gate |
|---|---|---|
| **T0 Read-only** | Observe, summarize, answer from authorized data | Account consent; data minimization; provenance on every fact |
| **T1 Advisory** | Recommend, warn, plan, draft — human/system of record decides | T0 + clear "advice, not control" framing; uncertainty shown |
| **T2 Personal actuation** | Act in the person's own digital/home world (messages, media, scenes, orders) | Explicit per-scope consent, revocable; step-up confirmation for money, locks, sending as the person; full audit trail; undo where possible |
| **T3 Regulated/safety-critical actuation** | Traffic signals, vehicle motion, medical devices, industrial control, spacecraft systems | **Blocked by default.** Requires: legal authority, applicable standard compliance + certification, independent safety case, human-in-command, and Ori-level escalation. IMA's role until then: T0/T1 only |

### Standards map (all DOCUMENTED-PLANNED — none claimed as held)

- Vehicles: ISO 26262 (functional safety), ISO 21448 (SOTIF), UNECE R155/R156 (cyber/software updates) — PLANNED reference for any future T3 discussion.
- Aviation/space software: DO-178C, DO-254; ECSS standards for space — PLANNED.
- Industrial/general functional safety: IEC 61508; machinery ISO 12100/13849; robots ISO 10218, ISO/TS 15066 (collaborative) — PLANNED.
- Medical (if ever): IEC 62304, ISO 13485 — PLANNED; health surfaces stay advisory/informational meanwhile.
- Smart city/traffic: local signal-control regulations, DATEX II, NTCIP-class standards — PLANNED; municipality is the authority, IMA advises.
- Privacy/security/accessibility: GDPR-class privacy, WCAG accessibility, age-appropriate design (children first) — applied as design constraints now, formal certification UNKNOWN.

### Gate mechanics (DOCUMENTED-PLANNED)

1. **Tier ceiling per surface** enforced in the adapter, not by prompt politeness.
2. **Consent receipts:** who consented, to what scope, on which surface, when; revocable in one place, effective everywhere.
3. **Provenance:** every external fact/action carries source + timestamp; no silent action.
4. **Fail-safe:** loss of connectivity, identity doubt, or sensor disagreement → degrade to T0/T1, never improvise actuation.
5. **Kill switch:** per-surface and global; a surface that cannot be stopped cannot actuate.
6. **Children & vulnerable people:** stricter defaults, age-appropriate interaction, guardian controls — first, not retrofitted.

## Sequencing (slightly ahead, honestly labeled)

1. **Now (VERIFIED):** web presence home; conversation continuity.
2. **Next (DOCUMENTED-PLANNED):** PWA install + mobile wrappers, voice presence, MCP embedding into AI hosts, messaging bots (official APIs), TV/XR presence shells, smart-home hub adapter (Matter) at T2-personal.
3. **Then (DOCUMENTED-PLANNED):** car advisory (projection first), watch/wearable companion, game-engine SDKs, city/traffic **advisory** pilots with a municipal partner, robot presence via ROS 2 advisory bridge.
4. **Later (UNKNOWN until partners + certification exist):** any T3 actuation anywhere; spacecraft/fleet advisory pilot with a space partner; future-surface adapters from the horizon process.

Each step ships only with a recorded live check on that surface; the matrix status column is updated from evidence, not intention.

## Open unknowns

- UNKNOWN: native app store presence/timelines; OEM vehicle partnerships; municipal pilot partner; space partner; certification paths and costs for any T3 domain; HeyGen asset pipeline for low-power surfaces (character fidelity vs. device budget).
- These unknowns are tracked, not papered over. Truth before announcement.
