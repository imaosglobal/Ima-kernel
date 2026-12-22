# MCP registry submission package — IMA

Status: PACKAGE READY, NOT SUBMITTED. Nothing was sent anywhere.
`server.json` here is byte-identical to the existing
`distribution/mcp/server.json` in the repo (checked 2026-12-22) — this slice
adds validation + submission steps, not a second copy to merge.

## What exists already (do not duplicate)
- `distribution/mcp/server.json` — `io.github.imaosglobal/ima`, v1.0.10,
  schema 2025-12-11, remote `https://ima-universal-action-core.onrender.com/mcp`
  (streamable-http), canonical repo + site.
- Agent discovery (#213): `ima-ui/public/llms.txt` + discover surface name the
  same canonical site/repo; `validate_server_json.py` enforces that agreement.

## Before submitting (truth check)
1. Confirm the UAC `/mcp` endpoint answers an MCP `initialize` + `tools/list`
   from outside, and that every advertised tool is read-only or explicitly
   authorized — the registry listing must not promise more than is live.
2. Description honesty: current text says "with an authorized live browser
   capability". Keep only if that capability is verified live at submission
   time; otherwise shorten to match llms.txt. Any change = version bump.
3. Check whether `io.github.imaosglobal/ima` is already in the registry
   (unknown at package time). If present, this is an update: bump `version`.

## Submission steps (Ori's login — activation gate)
The official registry (registry.modelcontextprotocol.io) authenticates the
`io.github.imaosglobal/*` namespace via GitHub, so only Ori can do this:

```bash
# Ori, in a terminal where he is logged in to GitHub as imaosglobal:
brew install mcp-publisher   # or download from modelcontextprotocol/registry releases
cd distribution/mcp
python3 validate_server_json.py
mcp-publisher login github   # device flow, Ori approves in browser
mcp-publisher publish        # reads ./server.json
```

Then verify the listing appears in the registry API and record the URL +
date in the repo (truth before announcement). No fee for the official
registry; third-party directories (e.g. Smithery, PulseMCP) are separate,
optional, and each needs its own account decision by Ori.
