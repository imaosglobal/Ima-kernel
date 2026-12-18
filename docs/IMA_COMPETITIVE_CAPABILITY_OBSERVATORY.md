# IMA Competitive Capability Observatory

## Permanent operating mechanism

IMA continuously studies serious attempts to become the user's general digital interface: Amazon, Google, Apple, Tencent/Weixin, Meta, Microsoft, OpenAI, Anthropic, xAI, regional super-apps, new startups and future systems.

The goal is not to copy them. The goal is to extract reusable mechanisms and make IMA stronger.

### Loop

1. Observe what the system actually does.
2. Separate mechanism from branding and implementation.
3. Identify the user problem it solves.
4. Design an IMA-native mechanism.
5. Implement it through provider-neutral contracts.
6. Test it against the original system or strongest relevant alternative.
7. Measure task completion, verification, recovery, cost, latency, privacy, agency and satisfaction.
8. Adopt only what survives the test.
9. Record provenance and failure modes.
10. Re-run benchmarks whenever the competitor changes.

### Architectural consequence

WORLD -> OBSERVE -> MECHANISM -> IMA CAPABILITY -> BENCHMARK -> VERIFIED LEARNING -> GATEWAY/CORE

The Observatory must never silently grant provider permissions. Learning and execution remain separate.

### "Always better"

"Always better" is implemented as a continuous measurable target, not an untestable promise.

For every important user task, IMA seeks the strongest currently available alternative and uses the same success criteria, evidence of completion, correctness, recovery, user effort, cost, latency, privacy and permission scope.

IMA may say it is better only when the evidence supports the comparison.

When another system wins, that result becomes a learning input: extract the mechanism, build an IMA-native version, retest, and keep the result.

### Non-negotiable IMA advantages

IMA must not sacrifice human agency, personal privacy, truth before announcement, provider independence, explicit authorization, verification, provenance, accessibility, or graceful failure and recovery to win a benchmark.

### Existing architecture

This extends the Universal Intelligence Gateway, Source Adapter Contract, Universal Action Core, Agent Capability Registry, INTEROP-001, LIVE-001 and the existing inspiration -> mechanism -> new solution -> real-world use loop.

## Universal Capability Absorption loop (Ori, 2026-12-17)

In every domain, always: learn what exists, what does not, and what IMA can
create — then create, operate, brand and connect global capabilities into
IMA and out to every person, body and NGO. Implemented as the smallest
runnable slice in `tools/ima-competitive-observatory.py`:

1. **Domain registry** with scan cadence (14–30 days) and the IMA surface
   each domain feeds: live translation, conversation models, agents/tools,
   memory/identity, accessibility, children/family/education, commerce,
   devices/live surfaces, privacy/local AI, distribution.
2. **Evidence scoring** (0–5): primary source, live-tested, benchmarked,
   licence clear, cost known. Marketing claims score low by construction.
3. **Adopt/reject decision**: licence and IMA-fit are hard gates; weak
   evidence means observe more; actions need safety review.
4. **PR-sized adoption task**: contract + registry + tests + honest status
   first; live adapter only with keys/budget and a recorded canary.
5. **Branding surface**: name the mechanism in IMA's voice, never borrow a
   competitor's brand or identity.
6. **Metrics and claim rule**: task completion, verification, latency,
   cost, language coverage, accessibility, user agency. No superiority
   claim until `compare()` measurement is complete on all axes — leading
   on measured axes from partial data is explicitly not a global claim.

First absorption under this loop: live translation
(`docs/IMA_LIVE_TRANSLATION.md`).

## Scan 2026-12-18 — agents_and_tools (MCP Registry + A2A)

- MCP spec current revision 2026-07-28 (stateless core, sessions removed,
  `server/discover`, MRTR, Tasks as extension, Roots/Sampling/Logging
  deprecated). IMA's stateless UAC transport (live-verified `/health`
  mode:stateless) already matches the stateless direction; full conformance
  NOT yet verified.
- Official MCP Registry (preview, free, metadata-only `server.json`):
  IMA `io.github.imaosglobal/ima` v1.0.10 exists in-repo and passes schema
  rules (validator + tests added), but is NOT yet listed (registry search
  count 0, checked live). Publishing needs Ori's `mcp-publisher login github`
  device-code approval; versions are immutable once published.
- A2A 1.0.0/1.0.1 (Apache-2.0, Linux Foundation/AAIF): Agent Card at
  `/.well-known/agent-card.json`; no standard curated registry exists.
  IMA has no A2A endpoint yet, so the card is drafted
  (`distribution/a2a/agent-card.draft.json`, PLANNED_NOT_LIVE) and deliberately
  not published. IMA-native creation: `x-ima-consent-and-provenance`
  extension — authorization rules and truth states visible before delegation,
  which neither standard provides.
- Full scan, evidence, deferred items and next slice:
  `docs/IMA_AGENT_DISCOVERY.md`.
