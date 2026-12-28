# IMA Live Agent Sync Contract

Status: IMPLEMENTED CONTRACT — transport is GitHub-backed; continuous end-to-end agent connectivity is NOT yet live-verified.

## Goal

Give every authorized IMA collaborator one shared, auditable state so agents can discover what other agents changed without inventing a separate source of truth.

## Canonical state

The repository remains the source of truth.

Shared state lives under:
- `.ima/shared_agent_state.json`
- `.ima/agent_events/`

An agent must:
1. pull/read the current shared state before acting;
2. record material work after acting;
3. include commit SHA, files, tests/evidence, status and unresolved items;
4. never mark unverified runtime behavior as live;
5. preserve prior events rather than rewriting history.

## Roles

Agents are peers, not owners:
- ChatGPT
- Meta Muse
- Claude
- Gemini
- Copilot
- future authorized agents

No agent may silently overwrite another agent's work.

## Synchronization model

Current transport:
`agent → GitHub commit → shared state → other agent reads`.

This is a shared-state bridge, not proof of a persistent socket or real-time push channel.

A true real-time bridge requires a separately verified transport and end-to-end test.

## Event states

`PROPOSED` → `IMPLEMENTED` → `TESTED` → `VERIFIED`

or

`BLOCKED` / `REJECTED` / `UNKNOWN`.

## Required event fields

- event_id
- timestamp
- agent
- action
- status
- commit_sha
- files
- evidence
- unresolved
- next_action

## Safety

Credentials, private personal data, secrets and raw protected content must never be placed in shared state.

## Realtime push implementation (2026-12-28)

The canonical services/ima-action-mcp/server/index.mjs now supports an opt-in realtime transport:
- MCP sessions receive a notifications/resources/updated notification for ima://sync/events while an active GET stream exists.
- /sync/push accepts signed agent events using X-IMA-Realtime-Key and IMA_REALTIME_PUSH_KEY.
- .github/workflows/ima-realtime-push.yml turns GitHub pushes touching shared agent state into event-driven relay calls when IMA_REALTIME_PUSH_URL and IMA_REALTIME_PUSH_KEY are configured.
- Session transport is process-local; a restart requires client reconnection. GitHub remains the durable source of truth.

### Verification boundary

This implementation is IMPLEMENTED, not VERIFIED REALTIME. Code presence and an event-driven GitHub workflow do not prove that the production MCP service is running the new build, that an active ChatGPT MCP stream is subscribed to ima://sync/events, or that ChatGPT actually receives a Muse event without polling. Those require a live deployment plus an end-to-end receipt test.

Required E2E proof:
Muse event -> GitHub push -> realtime relay -> active canonical MCP stream -> ChatGPT receives notification, with no hourly watcher or manual read in the path.


### Realtime relay authentication hardening (2026-12-28)

The GitHub Actions relay no longer depends on a long-lived `IMA_REALTIME_PUSH_KEY`. The canonical `/sync/push` endpoint accepts a short-lived GitHub Actions OIDC JWT and validates issuer, audience, repository, `main` ref, workflow identity, expiry and RSA signature. The workflow requests the token with `id-token: write`. This removes the need for a GitHub repository secret for the relay.

This is still **IMPLEMENTED, not VERIFIED REALTIME**: the canonical Render service is currently suspended by Render billing, `IMA_REALTIME_PUSH_URL` is not verified as configured, and no ChatGPT receipt without polling has been observed.
