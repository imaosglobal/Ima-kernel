# IMA Memory Portability — absorption scan 2026-12-19 (memory_and_identity)

Truth states: scan findings OBSERVED from cited sources (checked
2026-12-19); the module IMPLEMENTED + unit-tested, NOT LIVE-VERIFIED,
NOT yet wired into app.py or the site UI.

## What exists in the world

| Assistant | Import memory from rivals | Export memory another AI can read |
|---|---|---|
| Claude | Yes, since ~2026-03: prompt to run in the old assistant, paste the answer back (all plans, labelled experimental) | No structured file; text summary at most. Its own export cannot be imported into another personal Claude account |
| Gemini | Yes, since 2026-03-26: paste a summary, or upload a chat-history ZIP up to 5 GB (18+, not EEA/CH/UK) | Saved info not separately exportable; ask it to list and keep the paste yourself |
| ChatGPT | No memory import documented through 2026-10 | No memory file; account-export ZIP does not document memory as part of it |

Sources (checked 2026-12-19): thecontinuitylayer.com/map/memory-portability
(checked 2026-10-22, per-cell sources), modelbrain.net switching guide
(2026-12-16, vendor help pages), surff.io portable-memory explainer
(checked 2026-12-01), hayzlabs.com switching guide (2026-10).

Open proposals, none adopted by a standards body or a large provider:
Portable Memory (MacPaw Research 2026; `.mem` bundle of JSONL + manifest +
checksums, Python/Swift SDKs, tombstone deletion with proof-of-reach),
Portable AI Memory (PAM) v1.0 (typed items, SHA-256 hashes), Stanford
Digital Economy Lab / Human Context Protocol (user-governed context,
selective sharing by consent). Cost: free/open. Licence: proposals are
open; IMA implements its own contract and maps to them later, it does not
copy their code.

## What is missing in the world — what IMA creates

Import yes, export no: every large provider pulls memory in, none lets it
out as a structured, provenance-carrying file. And imported memory lands
without item-by-item user review, dates or source. IMA's mechanism
(`ima_memory_portability.py`, provider-neutral, stdlib, zero cost):

1. **Paste import with review quarantine** — same paste format Claude/
   Gemini accept, but each item is `pending_review` with provenance
   (source assistant + time); nothing becomes memory until the user
   approves it item by item.
2. **Structured export** — checksummed JSON bundle
   (`IMA-PORTABLE-MEMORY-1.0`), approved items only; pending items are
   withheld and counted, never silently exported.
3. **Paste export** — the same memory as paste-ready text, so leaving
   IMA for Claude/Gemini import works today. IMA does not lock memory in.
4. **Tombstone honouring** — a memory the user deleted is not resurrected
   by re-importing an old summary, unless the user explicitly decides.
5. **Credential rejection** at parse time; rejected lines are counted,
   never echoed or stored.
6. Content-hash ids: the same fact imported twice deduplicates.

This extends the existing consent-memory contract
(`ima_memory_consent.py`: scopes, export/delete, tombstones) with the
cross-assistant direction; persistence stays with that contract.

## Evidence

- `tests/test_ima_memory_portability.py`: 7/7 pass locally (parse/dedupe/
  secret rejection, approval gate, tombstone block + explicit resurrect,
  bundle checksum + tamper detection, round-trip re-review, paste export
  round-trip, merge dedupe).
- Evidence score (observatory): primary sources for vendor behaviour are
  help pages via dated secondary audits; licence clear (own code);
  cost known (zero). Not live-tested against Claude/Gemini import UI —
  that needs Ori's accounts and is NOT claimed.

## Deferred / next slices

- Wire into app.py + site UI (import paste box, review list, export
  buttons) with consent scopes; live-verify on Render/Pages.
- Map bundle ⇄ Portable Memory `.mem` / PAM types for interop if either
  gains adoption; watch cadence 30 days.
- Chat-history ZIP import (Gemini-style) only with explicit consent and
  size/privacy review — conversations are not memory.
- No live sync between assistants exists anywhere; do not claim it.
