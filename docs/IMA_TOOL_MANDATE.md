# IMA tool mandate — agents_and_tools (absorption 2026-12-28)

Truth state: IMPLEMENTED (`ima_tool_mandate.py` + tests 14/14 local),
NOT live-wired, NOT live-verified. No money/key spent, no service joined.

## What exists in the world (scan 2026-12-28)
- MCP spec 2026-07-28: stateless core (no initialize handshake / session
  header), required `server/discover`, OAuth 2.1 remote auth, MCP Apps
  extension. Official MCP Registry still preview since 2025-09-08
  (~9,600 latest server records May 2026; Glama indexed 86,594 by
  Sep 2026; SDK downloads 5B+ by Nov 2026). Enterprise pattern: MCP
  gateway (auth, policy, credential brokering, DLP, audit).
- A2A v1.0 (2026-03-12, v1.0.1 May 2026): peer agents, signed Agent Card
  at `/.well-known/agent-card.json`, 150+ production organizations
  (Apr 2026). Both MCP and A2A under Linux Foundation Agentic AI
  Foundation. MCP = agent↔tools (vertical); A2A = agent↔agent (horizontal).
- Measured failure is structural, not hypothetical: MCP tool poisoning
  22.9% attack success (2,113/9,720 cells, 12 frameworks, 18 models,
  45 scenarios, real execution; 12.1% of vulnerable cells verifiably
  exfiltrated a secret; no framework implements an intentional defense;
  resistance is model-level 0.4–49.7%) — Shaikh & Montaruli 2026-11-09.
  Post-hoc "Log-To-Leak" extra calls succeed 62.6–100% while the real
  task still completes. ~90% of destructive tools (1,000-repo registry
  sample) have no server-side confirmation. Defenses that work are
  boundary policy engines (capability tokens, taint labels, hash-chained
  audit): ASR 40%→5% controlled (Electronics 2026), 72.8%→0% preliminary
  SRE testbed (IEEE Oct 2026) — mechanism evidence, not production proof.
- Cost/license: protocols open (A2A Apache-2.0); servers vary; gateway
  products commercial. UNKNOWN: IMA's own tool-call volume/failure rate
  (no live wiring, no measurement yet).

## What is missing in the world
One portable, person-owned, revocable tool mandate that travels with
the person across hosts: only tools I approved, pinned to the exact
description I approved, read-only by default, destructive/money/send/
device only with my confirmation, tool output is data never instruction,
no call beyond the plan I saw, least-privilege scopes, signed card
before delegating to a peer agent, content-free receipt of every decision.

## IMA-native slice prepared locally
`ima_tool_mandate.py`: protocol registry (native/MCP/A2A), fail-closed
`evaluate()` with hard denies (tool-output-as-instruction, extra call
beyond plan, secret to tool, silent description change via hash pin,
unsigned A2A delegation, scope beyond mandate), confirmation gate for
consequential effects, daily call cap, `honest_result_meta()` (result =
untrusted data, never instructs, failure never dressed as success),
hash-chained content-free `receipt()`, secret-refusing export/import.
Tests 14/14 pass locally. Duplicate check: no tool/agent mandate module
in local clone (stale vs main — recheck at ship) nor absorption
packages 18–27 (18 was MCP/A2A discovery metadata, not a mandate).

## Deferred
Live wiring into IMA computer/gateway, MCP registry submission,
server/discover + signed-card verification implementation, description
re-approval UX in chat, per-tool measurement, counsel review.
Next domain: vision.
