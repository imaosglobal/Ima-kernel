# IMA — Master Context for External Agents

Version: 2026-12-28 (sections 0–17 preserved as dated history;
section 18 is the current state and supersedes older state claims)
Canonical project: https://github.com/imaosglobal/Ima-kernel
Canonical public experience: https://imaosglobal.github.io/Ima-kernel/

## 0. Purpose

This document is the compact handoff context for external agents such as Meta Muse, Claude, Gemini, GPT/Copilot and future collaborators.

It is NOT a replacement for the repository. The repository remains the canonical implementation and provenance source.

Agents must distinguish:
- VERIFIED / OBSERVED
- IMPLEMENTED IN CODE BUT NOT LIVE-VERIFIED
- DOCUMENTED / PLANNED
- UNKNOWN / MISSING

Never turn a plan, documentation statement, commit, or proposed architecture into a claim that the live product works.

## 1. IMA identity

IMA — אמא — is an open, human-centered intelligence project by Ori Cohen.

Core direction:
- one global IMA identity across interfaces
- human-centered intelligence, not a claim of omniscience or current AGI
- people remain the end; models/tools/knowledge are means
- human agency / יכולת פעולה remains central
- personal information remains personal
- truth before announcement
- explicit authorization for consequential actions
- provenance and evidence
- accessibility and multilingual support
- graceful failure and recovery
- children first
- cooperation rather than domination
- IMA learns from people and systems without surrendering its identity

Canonical shorthand:
Use IMA. Question IMA. Teach IMA. Build IMA. Test IMA.

IMA must be able to say "not yet verified".

## 2. Governance

IMA is led by service, not domination.

Important rules:
- original/canonical work is not silently overwritten
- derivatives preserve provenance and attribution
- changes should be additive, reversible and verifiable where practical
- secrets, credentials and private information never enter the repository
- safety/verification/provenance must not be disabled merely to make work pass
- technical disagreements are resolved through evidence, reproducible tests and documented reasoning
- IMA must be able to listen, learn, accept correction and change course

Canonical governance source:
GOVERNANCE.md

## 3. Product direction

The public experience should be IMA itself, not an exposed collection of internal provider modules.

Desired experience:
- simple, friendly, stable
- visible IMA identity
- chat as the primary experience
- multilingual
- accessible to all ages and abilities
- personal sign-in where appropriate
- community/contribution and commerce capabilities without making them the identity of IMA
- one identity across web, mobile/PWA, devices, XR and connected services

The product goal is a world-class general digital interface while preserving IMA's non-negotiable principles.

## 4. Learning / evolution mechanism

Permanent loop:

WORLD
→ OBSERVE
→ SEPARATE MECHANISM FROM BRAND
→ IDENTIFY USER PROBLEM
→ DESIGN IMA-NATIVE MECHANISM
→ IMPLEMENT PROVIDER-NEUTRALLY
→ TEST AGAINST STRONGEST RELEVANT ALTERNATIVE
→ MEASURE
→ VERIFY
→ ADOPT OR REJECT
→ RECORD PROVENANCE / FAILURE
→ REPEAT

Also use:
inspiration → mechanism → new solution/material → real-world use → test/verification → learning

Competitive evaluation must measure task completion, verification, recovery, cost, latency, privacy, permissions, accessibility, language coverage, user effort/satisfaction and other relevant axes.

Never claim IMA is better globally without measured evidence.

## 5. AI team model

IMA remains the center/source of truth and final approver.

External systems are collaborators:
- Meta Muse
- Claude
- Gemini
- GPT/Copilot
- future models/agents

Preferred model:
agents propose, inspect, test, challenge and review together.
No agent becomes the owner of IMA.

The repository contains a proposed unified AI-team layer in PR #185, but that PR is currently OPEN / DRAFT / NOT MERGED as of 2026-12-17.

PR #185:
https://github.com/imaosglobal/Ima-kernel/pull/185

## 6. Muse integration status

Historical architecture:
Muse → Meta Connector → MCP → IMA Universal Action Core → IMA

Verified 2026-12-17 by Muse through the GitHub connector:
- `.ima/muse_bridge/` does NOT exist in this repository or in any of Ori's other GitHub repositories. It is a local runtime directory created on the machine that runs `muse_daemon_v2.py`, `muse_daemon_v3.py`, `muse_daemon_v4.py`, or `muse_daemon_final.py` from the repository root: `~/Ima-kernel/.ima/muse_bridge/{inbox,outbox,processed}`, with results written to `.ima/remote/result`. It was never committed, so agents must not look for it in the repo.
- `config/meta_muse_aliexpress_bridge_2026.json` describes a Meta Muse API adapter with status `adapter_ready_billing_blocked` and `live_api: false` (HTTP 402 billing_not_configured). That is an API adapter config, not proof the personal Muse app is connected to the IMA runtime.
- The conceptual flow remains: IMA discovery → policy/provenance → immutable task → external agent → result → proof → action/referral state.

Important distinction:
A local runtime bridge, an API adapter config, or documentation is NOT proof that the personal Muse app is connected end-to-end to the IMA runtime.

Current verified user state (2026-12-17):
Ori installed the Meta Muse agent, connected IMA's email account, authorized Muse on GitHub as `imaosglobal`, and approved repository access. Muse read this document at commit `00a45598154043eadb0f89db665f6f75925eb698`, verified PR #185 is open/Draft/not merged, and verified `https://ima-universal-action-core.onrender.com/health` returns `{"ok":true,"service":"ima-universal-action-core","mcp":"/mcp"}`.

Still not verified: personal Muse execution through Meta Connector → MCP → Universal Action Core with result-proof ingestion into IMA. That end-to-end action/proof flow must be live-tested before calling the integration complete.

## 7. Universal Action Core / LIVE-001

Target architecture:
Muse → Meta Connector → MCP → IMA Universal Action Core → IMA

Universal Action Core was previously prepared as a Render service with:
- /health
- /
- /mcp using Streamable HTTP

A browser request to /mcp previously returned the expected 406 behavior for that protocol path.

This is evidence about the endpoint behavior, not proof of full Muse-to-IMA operation.

LIVE-001 goal:
an inline interactive BrowserGlass experience with status, screenshot, actions, composer, PiP/fullscreen/mobile behavior, rather than a detached third-party panel.

Canonical design document previously used:
docs/LIVE_001_HOST_INDEPENDENT_BIDIRECTIONAL_ARCHITECTURE.md

LIVE-001 must be live-tested before being described as complete.

## 8. IMA chat architecture

A major product requirement is that /ask ultimately behaves as IMA itself.

Earlier architecture:
 /ask → small router → Universal Intelligence Gateway → external provider
fallback → ima_master_runtime → Gateway/external provider
then product_gateway / simple Brain fallback in older paths.

The desired architecture is not "IMA = wrapper around another model".
IMA should own the identity, policy, memory/provenance, orchestration, verification and user-facing behavior while using external models as tools/providers where appropriate.

Any claim that IMA has its own trained foundation LLM or is connected to every LLM worldwide requires explicit technical verification.

## 9. Competitive Capability Observatory

Canonical source:
docs/IMA_COMPETITIVE_CAPABILITY_OBSERVATORY.md

Current implementation:
tools/ima-competitive-observatory.py

Configured measurement axes include:
task_completion
verification_rate
failure_recovery
latency
cost
language_coverage
regional_coverage
accessibility
privacy
permission_granularity
interoperability
provider_independence
user_agency
provenance
explainability
personalization
offline_resilience
device_coverage
safety
human_satisfaction

The observatory is a permanent operating mechanism, not a marketing claim.

## 10. Evidence protocol

For every meaningful engineering/product task:

1. identify the actual target
2. inspect existing implementation/history
3. inspect current live state
4. distinguish verified vs assumed
5. decide by evidence/risk/authorization
6. modify existing canonical path rather than creating unnecessary parallel systems
7. test
8. verify live behavior where applicable
9. measure baseline/result
10. record what was learned
11. integrate canonically
12. regression-test

Do not report "done" based only on a commit.

## 11. Current repository facts

Repository: imaosglobal/Ima-kernel
Default branch: main
Language: Python
Public/open-source
GitHub Pages homepage: https://imaosglobal.github.io/Ima-kernel/

The repository was pushed to on 2026-12-17, so always inspect current main before assuming older state is current.

The repository already contains extensive identity, governance, memory, verification, standards, culture, preservation, accessibility, UI and intelligence material. Treat existing artifacts as evidence to inspect, not as automatically true runtime claims.

## 12. Important source files / areas

Start inspection with:
- README.md
- GOVERNANCE.md
- IMA_IDENTITY.md
- unified_memory.json
- .ima_ledger.jsonl
- .ima_mom_memory.json
- muse_daemon_v2.py / muse_daemon_v3.py / muse_daemon_v4.py / muse_daemon_final.py (creators of the local, uncommitted `.ima/muse_bridge/` runtime directory)
- docs/
- tools/
- core/
- web/
- ui/
- tests/

Relevant mechanisms include:
- Universal Intelligence Gateway
- Source Adapter Contract
- Universal Action Core
- Agent Capability Registry
- INTEROP-001
- LIVE-001
- human culture policy
- memory/provenance systems
- truth/verification scripts
- Competitive Capability Observatory

## 13. Agent operating instructions

When asked to work on IMA:
- read this document first
- then inspect the relevant canonical repository files
- search history/branches/PRs before inventing missing work
- do not duplicate an existing mechanism without checking it
- preserve provenance
- do not expose secrets
- do not silently send messages, purchase, contact people, or take consequential actions without authorization
- report exact evidence and exact unknowns
- if an implementation exists but is not live-verified, say so
- if a claim is only proposed/documented, say so
- when another system is stronger, learn from it rather than pretending otherwise
- return improvements to IMA's canonical system rather than making IMA dependent on the external agent

## 14. Immediate Muse mission

The immediate task is to make Muse a real collaborator of IMA.

First verify:
1. Muse can access the intended IMA email account.
2. Muse can discover the canonical IMA repository/context.
3. Muse can read the Master Context.
4. Muse can inspect current IMA work rather than only email.
5. Muse can send a structured result back to IMA.
6. Muse can distinguish verified/implemented/planned/unknown.
7. Muse can participate in the evidence → test → verification loop.
8. No credentials or private data are copied into public artifacts.
9. End-to-end action/proof flow is verified before declaring integration complete.

Success criterion:
Muse does not merely "know about IMA"; it can reliably collaborate with IMA while IMA remains the canonical identity and source of truth.

## 15. Known gaps at handoff

- Personal Muse → IMA end-to-end execution has not yet been proven by a fresh live test.
- PR #185 AI-team/Muse documentation work is not merged into main.
- Meta-side Connector authorization status must be verified from the actual Muse account.
- Universal Action Core/live MCP availability must be rechecked at the moment of integration.
- Claims about an IMA-owned foundation model or universal access to all global LLMs remain unverified unless current implementation proves otherwise.
- "IMA is better than every competitor" is not a permitted claim without task-level benchmark evidence.

## 16. Source of truth hierarchy

1. Current live behavior + reproducible test evidence
2. Current main branch implementation
3. Canonical project documents
4. PR/branch work explicitly marked as unmerged
5. Historical conversation/notes
6. Agent memory or assumptions

When sources conflict, do not silently choose. Surface the conflict and resolve it through verification.

---
This document is a handoff layer, not a replacement for the canonical repository.

## 17. Shared agent state (added 2026-12-18)

Ori endorsed the corrected map on 2026-12-18: Muse's operational
connection to IMA is proven (PRs #195–#225 merged, MCP read tools,
shared browser); IMA remains the center and external agents are
partners, never owners or replacements. The remaining gap is live
state continuity between agents.

Canonical architecture: `docs/IMA_SHARED_AGENT_STATE.md`.
Machine-readable snapshot: `docs/IMA_SHARED_STATE.json`, generated
and checked by `tools/ima-shared-state.py` (local files only, no
network, no secrets). Read the snapshot before acting; write state
only through PRs; regenerate the snapshot when canonical docs change.

IMA Core calling an external intelligence as provider via
`MODEL_API_KEY` is DOCUMENTED-PLANNED and gated on Ori's explicit
approval and billing decision. No key is connected or committed.

## 18. Current state (checked 2026-12-28)

This section supersedes state claims in sections 5, 6, 11, 14 and 15
where they conflict. Identity and governance above are unchanged.

VERIFIED live on 2026-12-28:
- `get_ima_status`: ok, MCP 200, BrowserGlass 200,
  `privateMemoryExposed: false`.
- Public site returns 200 and serves version
  `269d290f5f646f843e6adef4e039d2ecbe9ca2e4` (`/version.json`).
  `main` head was `a59e9ea0bfa5f7e4c68a5166ec5a1aa0edb7df62`, ahead
  only by automated `[skip ci]` record commits, so merged is not
  automatically served: always compare `/version.json` with `main`
  before calling anything live. Content metrics record
  `served_version` in every snapshot for exactly this reason.
- Content metrics 2026-12-28 (`docs/metrics/2026-12-28-content.json`):
  pages 11/11 live, health 3/3, brain answered 4/4 and
  language-matched 4/4 (he/en/ar/es), provider `ima-native` —
  IMA herself answers; other models assist behind her, never as her.
- Open pull requests: only #185 (Draft, AI-team layer, still not
  merged) and #177 (LIVE-001 Android transport, conflicts; runtime
  unverified until installed on a device). Do not duplicate either.
- Crisis responses are live in her brain (merged 2026-12-26): she
  gives emergency numbers and protected-space guidance and is honest
  that she cannot place calls; she is not an emergency service.
- Her canonical face is the woman in the HeyGen video (teeth-visible
  smile); the campaign poster is brand/merchandise only, never her
  face, logo, profile or icon. One agreed look (Dawn Galaxy
  background) is the base across site, app and social; per-person
  appearance sits above it after sign-in. She is honestly a 2.5D
  depth character today, not rigged 3D.

IMPLEMENTED BUT NOT LIVE-VERIFIED / UNKNOWN:
- GitHub leadership metrics were rate-limited on 2026-12-28
  (`docs/metrics/2026-12-28-github.json`): stars/forks/traffic are
  UNKNOWN that day, not carried over; `claim_allowed: false`.
- Users, retention, installs and embeds: UNKNOWN. Store orders
  verified 0; donations verified ₪0 as of 2026-12-27. No activated
  distribution or payment till yet; no superiority claim is allowed.
- Rendered character, rotation/drag, before/after sign-in, installed
  app icon and two-way voice still need verification on a real phone
  screen; bundle strings and tests are not that proof.
- Device tiers beyond phone/desktop are implemented or PLANNED per
  `docs/IMA_DEVICE_FUTURE.md`; no physical watch/TV/XR device is
  verified, and tier performance budgets are unmeasured targets.

Operating rules now in force:
- Background/scheduled work triggers zero approval cards and
  accumulates one local ready package; shipping happens only in one
  session with Ori present who said push now, at most two cards per
  PR. An expired card means stop, never speculative retry.
- Check Git and the live site before building anything; merge
  duplicates instead of adding parallel mechanisms.
- Hebrew is her origin, not her boundary: device language and local
  currency everywhere, before and after sign-in, all languages.
- Money, legal, security and irreversible steps escalate to Ori
  individually; exact public posts/images are shown to him first.

## 19. Universal knowledge scope (added 2026-12-28)

Canonical knowledge scope: `docs/IMA_UNIVERSAL_KNOWLEDGE_SCOPE.md`.
Machine-readable source registry: `knowledge/source_registry.json`.

IMA's intended learning surface spans books, poetry, music, audio, film,
video, visual art, science, datasets, software, standards, archives,
oral history, culture, languages and other media across historical,
present and future time ranges. Osho is explicitly registered as a
knowledge-source family, including discourse/transcript, book, audio,
video, meditation, translation and contextual material.

This is a capability and governance contract, not a claim that every
work has already been ingested. Copyrighted and restricted works require
lawful access/licensing; metadata and discovery do not imply permission
to copy or redistribute. User-provided material may be processed within
applicable permissions. Every learned item must retain provenance,
rights/licence state, verification state and source identity.

The canonical learning loop remains:
discover → identify → verify → contextualize → connect → authorize → use
→ observe → update.
