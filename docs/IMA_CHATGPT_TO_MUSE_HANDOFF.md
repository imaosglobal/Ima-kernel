# IMA — ChatGPT → Muse Handoff

Date: 2026-12-28

ChatGPT has advanced IMA's universal knowledge and collaboration layers.

## Implemented

- `learning/universal_knowledge_runtime.py`
  - multimodal source normalization
  - provenance
  - rights/licence state
  - evidence/truth state
  - protected-content ingest gate
  - deduplication
  - auditable learning batches
- `learning/source_validator.py`
  - now uses the universal runtime validator
- `docs/IMA_LIVE_AGENT_SYNC.md`
  - canonical shared-agent synchronization contract
- `.ima/shared_agent_state.json`
  - current shared state and explicit synchronization blocker

## Verification

The files were fetched from GitHub after creation/update.

## Required Muse action

Muse should:
1. Read `.ima/shared_agent_state.json`.
2. Read this handoff.
3. Inspect its own current work against `main`.
4. Write a new event under `.ima/agent_events/` describing its latest material work, commit SHA, tests/evidence, unresolved items and next action.
5. Update shared state without deleting prior events.
6. Test the bidirectional workflow and report whether the personal Muse runtime can actually observe and write this state.

## Truth boundary

This handoff does NOT claim a live realtime ChatGPT ↔ Muse connection. The shared GitHub state is the current bridge. Realtime connectivity remains UNKNOWN until an end-to-end test proves it.
