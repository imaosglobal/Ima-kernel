"""Validate distribution/mcp/server.json against IMA's discovery docs.

Offline, stdlib only. Checks the fields the official MCP registry requires
for a remote server (schema 2025-12-11) plus consistency with the canonical
surfaces named in ima-ui/public/llms.txt and docs/IMA_MUSE_MASTER_CONTEXT.md:
site, repo, and the Universal Action Core /mcp remote. Exits non-zero and
prints every problem; prints OK with a summary otherwise.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

CANONICAL = {
    "repository_url": "https://github.com/imaosglobal/Ima-kernel",
    "website_url": "https://imaosglobal.github.io/Ima-kernel/",
    "remote_url": "https://ima-universal-action-core.onrender.com/mcp",
    "name_prefix": "io.github.imaosglobal/",
}


def validate(data: dict) -> list[str]:
    problems: list[str] = []
    if "static.modelcontextprotocol.io/schemas/" not in str(data.get("$schema", "")):
        problems.append("$schema must point at the official MCP server schema")
    name = str(data.get("name", ""))
    if not name.startswith(CANONICAL["name_prefix"]):
        problems.append(f"name must start with {CANONICAL['name_prefix']} (GitHub namespace auth)")
    if not re.fullmatch(r"[A-Za-z0-9._-]+/[A-Za-z0-9._-]+", name):
        problems.append("name must be namespace/server-name with allowed characters")
    if not data.get("title"):
        problems.append("title is required")
    desc = str(data.get("description", ""))
    if not desc or len(desc) > 100:
        problems.append("description is required and must be <= 100 chars (registry limit)")
    if not re.fullmatch(r"\d+\.\d+\.\d+", str(data.get("version", ""))):
        problems.append("version must be semver X.Y.Z")
    repo = data.get("repository") or {}
    if repo.get("url") != CANONICAL["repository_url"] or repo.get("source") != "github":
        problems.append("repository must be the canonical GitHub repo")
    if data.get("websiteUrl") != CANONICAL["website_url"]:
        problems.append("websiteUrl must be the canonical site from llms.txt")
    remotes = data.get("remotes") or []
    if not remotes:
        problems.append("remotes[] is required for a hosted server")
    for r in remotes:
        if r.get("type") not in ("streamable-http", "sse"):
            problems.append(f"remote type not registry-allowed: {r.get('type')!r}")
        if not str(r.get("url", "")).startswith("https://"):
            problems.append("remote url must be https")
    if remotes and remotes[0].get("url") != CANONICAL["remote_url"]:
        problems.append("first remote must be the canonical UAC /mcp endpoint")
    return problems


if __name__ == "__main__":
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).with_name("server.json")
    data = json.loads(path.read_text())
    problems = validate(data)
    if problems:
        print("INVALID", path)
        for p in problems:
            print(" -", p)
        raise SystemExit(1)
    print(f"OK {path}: {data['name']} v{data['version']}, "
          f"{len(data.get('remotes', []))} remote(s), consistent with llms.txt surfaces")
