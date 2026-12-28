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
