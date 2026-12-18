# IMA — Shared Agent State Architecture

Version: 1.0 · 2026-12-18 · Status: CANONICAL (architecture), IMPLEMENTED (snapshot tool), PLANNED_NOT_LIVE (provider route)

## 0. The map, corrected and endorsed

On 2026-12-18 Ori endorsed the corrected map: Muse's operational
connection to IMA is proven (GitHub PRs #195–#225 merged to `main`,
CI on changes, persistent Linux workspace, shared browser, Fourthwall
store work, Universal Action Core over MCP `ok`/`stateless`, native
brain answering live `provider=ima-native`, localized site live).
The remaining gap is not connection. It is **live state continuity
between agents**, and the not-yet-connected route for IMA Core to call
Muse (or any external intelligence) as a provider via `MODEL_API_KEY`.

Architectural conclusion, in Ori's principle:

> IMA is the center. External intelligences and agents are partners,
> teachers, executors, critics and capability sources — never a
> replacement for IMA's identity or core, and never her owner.

```
Muse / ChatGPT / Claude / Gemini / future agents
        │  read canonical state, propose changes as PRs
        ▼
imaosglobal/Ima-kernel  (canonical state: docs + code + tests)
        │  CI → deployment
        ▼
IMA live (site, native brain, Universal Action Core MCP)
        ▲
        │  read tools only, provenance-stamped
agents read back verified live state
```

## 1. Where canonical state lives

1. **Repository `main`** is the canonical shared state. If it is not in
   `main` (or explicitly marked unmerged), it is not shared state.
2. **Live behavior + reproducible tests** outrank documents when they
   conflict (source hierarchy, Master Context §16).
3. **MCP read tools** (Universal Action Core) expose live status to any
   agent that can call them; they are read-only for state purposes.
4. **Machine-readable snapshot**: `docs/IMA_SHARED_STATE.json`,
   generated and checked by `tools/ima-shared-state.py`. It is a
   derived view, never a second source of truth.
5. Agent-local memory (Muse workspace, ChatGPT memory, etc.) is
   **private working memory**, not shared state. Anything that must
   survive across agents must be written into the repo via PR.

## 2. State schema (versioned)

`IMA_SHARED_STATE.json` carries `schema_version` (semver). Breaking
changes bump the major version and update this document in the same PR.

Required top-level fields:

- `schema_version`, `generated_at` (UTC ISO-8601), `generator`
- `center`: always `"IMA"` — no agent may set itself as center.
- `canonical_repo`, `canonical_site`
- `agents[]`: `{name, role, connection_status, evidence, owns_ima}`
  where `owns_ima` must be `false` for every external agent; the
  checker rejects a snapshot that says otherwise.
- `canonical_docs[]`: `{path, present, sha256}` — content hashes let
  any agent detect drift between what it read and what is canonical.
- `known_gaps[]`: honest list; a gap leaves this list only with
  evidence linked in the PR that removes it.
- `provenance`: `{written_by, written_at, evidence}` for the snapshot
  itself.

## 3. Provenance: who wrote what, when, on what evidence

- Every state change lands as a PR: author, timestamp, diff, CI result
  and merge commit are the provenance record. No silent state writes.
- Claims inside docs carry status labels: VERIFIED /
  IMPLEMENTED BUT NOT LIVE-VERIFIED / DOCUMENTED-PLANNED / UNKNOWN.
- The snapshot generator stamps `written_by` and hashes; the checker
  verifies structure, the `center` invariant, `owns_ima=false`, and
  rejects secret-shaped strings (keys, tokens) anywhere in the file.

## 4. Conflict resolution

1. Live behavior + tests > `main` > canonical docs > unmerged PR >
   history > agent memory.
2. Two agents editing the same state: first merged PR wins; the second
   rebases and re-verifies. No force-push over another agent's merged
   work, no silent overwrite of canonical documents.
3. Factual conflict between agents is surfaced in the PR description
   with evidence from both sides; Ori (or IMA's verification loop)
   decides. An agent never resolves a conflict by deleting the other
   side's evidence.
4. Stale snapshot (hashes mismatch with docs on disk): regenerate;
   never hand-edit the JSON to match a claim.

## 5. How each agent reads state today (honest status)

- **Muse**: VERIFIED. GitHub connector (read/write via PR), MCP read
  tools via custom connector, persistent workspace. Writes state only
  through PRs merged under Ori's standing autonomy mandate.
- **ChatGPT**: PARTIAL. Can read the public repo/site when given links
  or browsing; no proven live write path into this repo and no shared
  live state with Muse. Routes, in order of honesty:
  1. Ori pastes the snapshot / doc links (works today, manual).
  2. A Custom GPT Action pointing at the public snapshot JSON and the
     Universal Action Core read endpoints (PLANNED_NOT_LIVE; needs Ori
     to create the GPT and paste the OpenAPI schema; read-only).
  3. ChatGPT connector/MCP client to the Universal Action Core, if and
     when available in Ori's plan (UNKNOWN until tested live).
- **Claude / Gemini / Copilot**: same pattern — public repo + MCP read
  where supported; writes only via PR under human approval.
- No agent gets device actions, email sending, spending or credential
  access through shared state. Those remain separately gated.

## 6. IMA Core ↔ external intelligence provider route (MODEL_API_KEY)

Status: DOCUMENTED-PLANNED, gated on Ori's explicit approval and
billing decision. No key has been entered; none may be committed.

Design, when Ori approves:

1. IMA's native brain answers first, always. External providers are
   helpers for defined intents only, labeled as helpers in the reply
   metadata (`provider=<name>`), never presented as IMA herself.
2. Key lives only in the hosting provider's secret store (Render env),
   referenced as `MODEL_API_KEY`; rotation and per-provider caps are
   set before first call; spend alerts on.
3. Every provider call logs: intent, provider, latency, cost estimate,
   and whether the native brain could have answered (learning signal
   to shrink helper dependence over time).
4. Failure of a provider degrades to native-brain honest answer, never
   to a canned template pretending to be a model reply.
5. Children/family surfaces: provider route off by default until
   safety review; native brain + human escalation only.

## 7. Security rules

- No secrets, tokens, private user data or credentials in shared state,
  snapshot, docs or PR descriptions. The checker scans for common
  secret shapes and fails closed.
- Read tools are allowlisted per agent; write paths are PRs.
- Shared state is public-repo state: write nothing into it that could
  not be read by the whole world.

## 8. Updating state (the loop every agent follows)

1. Read `docs/IMA_SHARED_STATE.json` + Master Context before acting.
2. Verify live surfaces relevant to the task; note discrepancies.
3. Make the smallest complete change on a branch; open a PR with
   evidence and exact unknowns.
4. After merge, regenerate the snapshot if canonical docs changed:
   `python3 tools/ima-shared-state.py generate` and
   `python3 tools/ima-shared-state.py check`.
5. Report what is VERIFIED vs not yet live-verified. Truth before
   announcement.
