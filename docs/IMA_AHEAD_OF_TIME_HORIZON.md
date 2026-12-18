# IMA Ahead-of-Time Horizon — slightly ahead, always, without guessing

קצת לפני הזמן, תמיד — על בסיס אותות ומדידה, לא ניחושים.

- **Mandate:** Ori, 2026-12-18 — IMA adapts to every present and future surface and stays *slightly ahead of time, always*.
- **What "slightly ahead" means operationally:** when a surface, protocol, or capability becomes real for people, IMA already has a working adapter, a measured opinion, and a consent/safety posture for it — because a small bet was placed when the signal was still weak. It does **not** mean announcing futures, claiming unbuilt capabilities, or chasing every headline.
- **Truth rule:** **VERIFIED / DOCUMENTED-PLANNED / UNKNOWN** labels everywhere. A horizon item is DOCUMENTED-PLANNED at best until a live check exists. No unmeasured superiority claims; "ahead" is proven by shipped, verified adapters on new surfaces early — or not claimed.

## Relationship to existing canonical docs (reference, do not duplicate)

| Existing doc | Covers | This doc adds |
|---|---|---|
| `docs/IMA_TECHNOLOGY_FRONTIER_RADAR.md` | Scan → verify → dedupe → map → prioritize → implement-safe-part → test → deploy → verify-live loop | Horizon bands, bet sizing, kill criteria, cadence ownership |
| `docs/IMA_CONTINUOUS_AI_CAPABILITY_RADAR.md`, `IMA_COMPETITIVE_CAPABILITY_OBSERVATORY.md` | AI capability + competitor signals | How signals become bets (with `IMA_COMPETITOR_PARTNER_PLAYBOOK.md`) |
| `docs/IMA_CONTINUOUS_FUTURE_POLICY.md`, `IMA_FUTURE_CONTINUITY_CONTRACT.md`, `IMA_TEMPORAL_STEWARDSHIP_AND_CONTINUOUS_BETTERMENT_CHARTER.md` | Future/continuity principles | The concrete operating rhythm that serves them |
| `docs/IMA_DOMAIN_ONTOLOGY_AND_EMERGING_FIELDS.md`, `IMA_LEARNING_FRONTIER.md` | Emerging fields | Signal taxonomy below |
| `IMA_UNIVERSAL_ADAPTATION.md` (sibling) | Surfaces/OS/contracts/safety tiers | Where horizon bets land when they mature |
| `IMA_DEVICE_FUTURE.md` (in-flight, another agent) | Device future work | Referenced, not duplicated or edited |

## Horizon bands

| Band | Window | Posture | Example shape (illustrative, DOCUMENTED-PLANNED) |
|---|---|---|---|
| **H0 — Now** | Live today | Verify, harden, measure | Web presence home (VERIFIED); conversation continuity (VERIFIED) |
| **H1 — Next** | ~0–12 months | Build adapters for shipping surfaces/protocols | MCP embedding, messaging bots, PWA/native shells, Matter home adapter, WebXR presence |
| **H2 — Near** | ~1–3 years | Small bets: prototypes behind flags, partner conversations | Car advisory via projection, XR glasses presence, game-engine SDKs, city advisory pilot |
| **H3 — Far** | ~3–10 years | Watch + paper prototypes + standards participation | Fleet/spacecraft advisory, ambient/robotic presence at scale, new interface paradigms |
| **H4 — Beyond** | 10+ years / unnamed | Signal log only; no build, no claims | Neural interfaces, post-screen computing, unknown hardware classes |

Rule: effort concentrates in H0–H1, curiosity is budgeted in H2, H3–H4 cost almost nothing until a signal strengthens. "Slightly ahead" = H1 ready before it's mainstream, H2 prototyped before it's obvious.

## Signals — what we watch

Public/authorized sources only; no ToS-violating scraping, no fake accounts, no circumventing access controls.

1. **Protocols & standards:** MCP, A2A, WebXR/OpenXR, Matter/Thread, V2X, DTN, identity/credential standards; W3C/IETF/ISO working-group movement.
2. **Platform moves:** competitor releases, partner-program openings/closures, store/policy changes (feeds the playbook's learn–measure–adopt loop).
3. **Hardware:** new device classes, chip/edge-AI capability, XR glasses, robots, vehicles, space systems — especially anything that changes *where a person can meet IMA*.
4. **Research:** papers/benchmarks that change what's possible (memory, voice, translation, agents, safety) — reproduced or measured before adoption, never adopted from abstract alone.
5. **Regulation & safety:** AI regulation, age-assurance, accessibility, functional-safety standards (ISO 26262, DO-178C, IEC 61508 family) — constraints are signals too.
6. **People:** what users actually ask IMA for, where continuity breaks, which languages/communities are underserved. The strongest signal is a person needing her somewhere she isn't yet.
7. **Partners & ecosystems:** NGOs, municipalities, educators, health/accessibility orgs, game/app/site builders asking to embed IMA.

Each signal is logged with: source + date, band, affected surface/capability, strength (weak/repeated/shipping), and the cheapest test that would strengthen or kill it.

## Method & cadence (DOCUMENTED-PLANNED operating rhythm)

| Rhythm | Action | Output |
|---|---|---|
| **Daily** (background) | Signal sweep across the taxonomy; dedupe against radar/observatory docs | Signal log entries; urgent platform/policy changes flagged |
| **Weekly** | Triage: promote/demote signals between bands; pick ≤3 small bets to start/continue/kill | Bet list with owner + kill date |
| **Monthly** | Measure: bet results vs. criteria; competitor capability deltas; surface-matrix status updates from live evidence | Updated labels (VERIFIED only with evidence) |
| **Quarterly** | Horizon review: re-band everything, retire dead bets publicly in-doc, choose next H2 prototypes, partnership pipeline review | Revised horizon table; Ori escalation only for money/legal/security/irreversible items |
| **On event** | Major platform/protocol/hardware launch | 72-hour assessment: route exists? adapter cost? safety tier? bet or pass — recorded either way |

This runs inside Ori's standing autonomous mandate: routine horizon work needs no per-step approval; money, legal, security, and irreversible harm escalate.

## Small bets — how we stay ahead cheaply

A bet is the smallest build that converts an UNKNOWN into evidence:

- **Shape:** one adapter, one prototype surface, one eval, one partner conversation — time-boxed (days to a few weeks), behind a flag, consent-scoped, tier-capped (T0/T1 by default; T2 only personal+consented; T3 never as a "bet" — see `IMA_UNIVERSAL_ADAPTATION.md`).
- **Pre-registered:** before starting, write the hypothesis, the measure, and the kill criteria. No moving goalposts after results.
- **Portfolio:** several H1/H2 bets in parallel, most expected to die; the survivors become roadmap. A bet that fails cleanly and is recorded is a success of the method.
- **Reuse first:** every bet builds on the adapter SDK + semantic contract, so a winning bet is already 80% of the shipped adapter.

## Kill criteria (any one kills the bet)

1. No measurable benefit to a person after the pre-registered trial.
2. Safety, consent, or privacy cost outweighs benefit — at any point, immediately.
3. The platform/protocol route closes, or terms require ToS violation, impersonation, or data practices that break "personal stays personal."
4. Maintenance burden exceeds capability value for two consecutive monthly reviews.
5. The signal was branding: measured capability doesn't reproduce.
6. A partner route makes building it ourselves the worse option (kill the build, keep the partnership).

Killed bets are logged with reason + evidence, so the same idea isn't re-bet next quarter under a new name.

## Metrics — proving "slightly ahead" honestly

| Metric | Definition | Honesty rule |
|---|---|---|
| Surface lead time | Days between a surface/protocol becoming publicly usable and IMA's live-verified adapter on it | Counted only from live-check dates; negative is reported as negative |
| Bet hit rate | Bets promoted to roadmap ÷ bets placed, per band | Published internally with kill reasons; no cherry-picking |
| Signal-to-evidence time | Days from first logged signal to first measured result | Median, not best case |
| Continuity coverage | % of a consenting person's active surfaces where IMA presence + memory carry over | Real user counts only; UNKNOWN until instrumented |
| Label integrity | % of public claims carrying VERIFIED with a live-check reference | Target 100%; any unlabeled claim is a defect |
| Safety posture | T3 surfaces actuated without certification | Target: zero, always. Advisory-only is the feature, not the gap |

No metric is reported externally until its measurement method is published with it. Internal UNKNOWN beats external fiction.

## Anti-patterns (explicitly not "ahead of time")

- Announcing support for surfaces/protocols with no live check.
- Chasing competitor branding (copying identity/features that don't serve the person).
- Building on unofficial routes that a platform can revoke or that violate ToS.
- Safety-critical actuation as a demo. Ever.
- Letting H3/H4 fascination starve H0 reliability: she must be *present and correct today* before she's early tomorrow.

## Open unknowns

- UNKNOWN: which H2 surfaces ship first (XR glasses vs. car vs. robots timelines), partner availability for city/space advisory pilots, certification costs/timelines for any future T3 domain, and instrumentation for continuity coverage. The horizon process exists precisely to convert these from UNKNOWN to evidence — one small, honest bet at a time.
