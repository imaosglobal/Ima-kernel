# IMA Agent Discovery — MCP Registry + A2A (scan 2026-12-18)

Domain: `agents_and_tools` (Observatory cadence 14 days). Truth states are
explicit; nothing here claims live behavior that was not checked.

## What exists in the world (evidence)

| Capability | Leader / state | Evidence | Cost | Licence |
|---|---|---|---|---|
| MCP specification | Current revision **2026-07-28**: stateless core, sessions and `Mcp-Session-Id` removed, `initialize` handshake removed, `server/discover`, MRTR replaces server-initiated sampling/elicitation/roots, Tasks moved to `io.modelcontextprotocol/tasks` extension, Roots/Sampling/Logging deprecated (≥12-month window) | modelcontextprotocol.io changelog for 2026-07-28 | Free | Open spec |
| Official MCP Registry | registry.modelcontextprotocol.io, **preview** since 2025-09-08; metadata only (`server.json`), namespace ownership via GitHub login / DNS TXT / `/.well-known/mcp-registry-auth`; published versions immutable; downstream directories (Glama, GitHub's list) import from it | Registry docs + Dec 2026 listing guides; schema `2025-12-11/server.schema.json` | Free | Open |
| A2A (Agent2Agent) | Spec **1.0.0** (2026-03-12), patch 1.0.1; Linux Foundation / Agentic AI Foundation (with MCP); Agent Card at `/.well-known/agent-card.json`, required: name, description, version, supportedInterfaces, capabilities, defaultInputModes, defaultOutputModes, skills; `A2A-Version: 1.0` header | A2A spec site + changelog, checked Dec 2026 | Free | Apache-2.0 |
| Curated A2A registry | **Does not exist as a standard**: "The current A2A specification does not prescribe a standard API for curated registries." Discovery is well-known URL only. | A2A spec, Agent Discovery | — | — |

## IMA today (checked live 2026-12-18)

- VERIFIED: Universal Action Core `/health` → `{"ok":true,"mode":"stateless"}`.
  The stateless transport shipped 2026-12-17 already matches the direction of
  MCP 2026-07-28 (no protocol sessions). Full 2026-07-28 conformance
  (`server/discover`, per-request `_meta`, MRTR) is NOT yet verified.
- VERIFIED: `distribution/mcp/server.json` exists on main
  (`io.github.imaosglobal/ima`, v1.0.10, streamable-http remote) and passes
  the registry schema rules — now guarded by
  `distribution/mcp/validate_server_json.py` + tests.
- VERIFIED: IMA is **not listed** in the official MCP Registry
  (`GET /v0.1/servers?search=io.github.imaosglobal/ima` → `count: 0`).
- VERIFIED: no Agent Card live (`/.well-known/agent-card.json` on Pages → 404),
  and no A2A endpoint exists. Publishing a card now would advertise an
  interface that does not answer — refused by truth-before-announcement.

## What is missing in the world, and what IMA can create

1. **Consent + provenance in discovery.** Neither `server.json` nor the A2A
   Agent Card standardizes authorization rules, truth states, or evidence.
   IMA-native mechanism: an `x-ima-consent-and-provenance` extension (drafted
   in `distribution/a2a/agent-card.draft.json`) so a peer agent sees, before
   delegating, that consequential actions need explicit authorization and
   every claim carries a truth state. Provider-neutral: any agent can adopt
   the same fields.
2. **Honest capability listing.** The registry warns consumers to assume
   minimal-to-no moderation; a Dec 2026 health check found only 71.7% of
   guessed endpoints answered as MCP vs 96.1% of listed real ones. IMA's
   listing must point only at endpoints verified live, with the canary
   recorded — discovery as evidence, not marketing.
3. **Multilingual agent identity.** Cards are effectively English-only in
   practice. IMA's card leads with Hebrew-first, multilingual identity —
   a person (or their agent) meets IMA in their language.

## Adopted today (this PR)

- `distribution/mcp/validate_server_json.py` — stdlib validator for the
  registry schema rules; `tests/test_mcp_discovery.py` guards server.json
  validity and the draft card's honesty fields.
- `distribution/a2a/agent-card.draft.json` — A2A 1.0-shaped draft, clearly
  `PLANNED_NOT_LIVE`, NOT published to `/.well-known/` yet.
- This scan recorded in the Observatory.

## Deferred, and why

- **Publishing to the MCP Registry** — needs `mcp-publisher login github`
  (device-code approval by Ori as namespace owner) then `mcp-publisher
  publish`. External registration; not done without Ori. Exact steps:
  install mcp-publisher, `cd distribution/mcp`, `mcp-publisher validate`,
  `mcp-publisher login github`, `mcp-publisher publish`, then verify
  `GET https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.imaosglobal/ima`.
  Note: published versions are immutable — bump `version` for any change.
- **A2A endpoint + live Agent Card** — implement JSON-RPC `SendMessage`/
  `GetTask` over the existing chat brain with consent gates, canary-test,
  then publish the card at `/.well-known/agent-card.json`. Next slice.
- **MCP 2026-07-28 conformance** (`server/discover`, `_meta`, MRTR) — audit
  the UAC server against the changelog; do not claim conformance until a
  live probe passes.
- **Icons in server.json** — needs a stable, rights-cleared local icon URL
  (canonical HeyGen character asset still pending from Ori).

## Next opportunity

A2A endpoint slice (above), then registry publish with Ori's device-code
tap, making IMA discoverable by every MCP client and peer agent — with
consent and provenance visible before first contact.
