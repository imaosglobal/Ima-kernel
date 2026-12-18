#!/usr/bin/env python3
"""Validate IMA's MCP Registry server.json against the registry schema rules.

Rules checked (schema 2025-12-11, registry.modelcontextprotocol.io):
- name: 3-200 chars, pattern ^[a-zA-Z0-9.-]+/[a-zA-Z0-9._-]+$
- description: 1-100 chars
- version: present, <=255 chars, no version ranges (^, ~, x, *)
- remotes: at least one, type streamable-http, https URL
- websiteUrl / repository.url: https when present

Stdlib only. Exit 0 = valid, 1 = invalid (reasons on stdout).
Truth state: this validates the file only. It does NOT prove the server is
published in the registry; publishing needs `mcp-publisher login github`
(device code, Ori) and is tracked in docs/IMA_AGENT_DISCOVERY.md.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

NAME_RE = re.compile(r"^[a-zA-Z0-9.-]+/[a-zA-Z0-9._-]+$")


def validate(doc: dict) -> list[str]:
    errors: list[str] = []
    name = doc.get("name", "")
    if not (3 <= len(name) <= 200) or not NAME_RE.match(name):
        errors.append(f"name invalid: {name!r}")
    desc = doc.get("description", "")
    if not (1 <= len(desc) <= 100):
        errors.append(f"description must be 1-100 chars, got {len(desc)}")
    version = doc.get("version", "")
    if not version or len(version) > 255 or re.search(r"[\^~*x]", version):
        errors.append(f"version invalid (ranges rejected): {version!r}")
    remotes = doc.get("remotes") or []
    if not remotes:
        errors.append("remotes missing: a remote server needs a remotes entry")
    for remote in remotes:
        if remote.get("type") != "streamable-http":
            errors.append(f"remote type must be streamable-http: {remote!r}")
        if not str(remote.get("url", "")).startswith("https://"):
            errors.append(f"remote url must be https: {remote!r}")
    for key in ("websiteUrl",):
        if key in doc and not str(doc[key]).startswith("https://"):
            errors.append(f"{key} must be https")
    repo_url = (doc.get("repository") or {}).get("url", "")
    if repo_url and not repo_url.startswith("https://"):
        errors.append("repository.url must be https")
    return errors


def main(argv: list[str]) -> int:
    path = Path(argv[1]) if len(argv) > 1 else Path(__file__).with_name("server.json")
    doc = json.loads(path.read_text(encoding="utf-8"))
    errors = validate(doc)
    if errors:
        print("INVALID", path)
        for error in errors:
            print("-", error)
        return 1
    print("VALID", path, doc["name"], doc["version"],
          f"description {len(doc['description'])}/100 chars")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
