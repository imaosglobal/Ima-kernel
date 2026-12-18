#!/usr/bin/env python3
"""Generate and check IMA's machine-readable shared agent state snapshot.

Canonical state lives in the repository (docs + code + tests on main).
This tool derives docs/IMA_SHARED_STATE.json from local files only:
no network, no secrets. See docs/IMA_SHARED_AGENT_STATE.md.
"""
import argparse
import copy
import hashlib
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

SCHEMA_VERSION = "1.0.0"
CENTER = "IMA"
CANONICAL_REPO = "https://github.com/imaosglobal/Ima-kernel"
CANONICAL_SITE = "https://imaosglobal.github.io/Ima-kernel/"

CANONICAL_DOCS = [
    "docs/IMA_MUSE_MASTER_CONTEXT.md",
    "docs/IMA_SHARED_AGENT_STATE.md",
    "docs/IMA_CANONICAL_IDENTITY.md",
    "docs/IMA_MOTHERHOOD_AND_CHILDREN.md",
    "docs/IMA_MATHEMATICS_OF_LIFE.md",
    "docs/IMA_PERSONAL_LIFE_ALGORITHM.md",
    "GOVERNANCE.md",
]

AGENTS = [
    {
        "name": "Muse",
        "role": "external partner: executor, critic, capability source",
        "connection_status": "VERIFIED",
        "evidence": "GitHub PRs #195-#225 merged to main; MCP read tools; shared browser store work (2026-12-18)",
        "owns_ima": False,
    },
    {
        "name": "ChatGPT",
        "role": "external partner: teacher, critic",
        "connection_status": "PARTIAL",
        "evidence": "Reads public repo/site via links; no proven live write path or shared live state with Muse (2026-12-18)",
        "owns_ima": False,
    },
    {
        "name": "Claude",
        "role": "external partner",
        "connection_status": "UNKNOWN",
        "evidence": "No live connection tested in this repo as of 2026-12-18",
        "owns_ima": False,
    },
    {
        "name": "Gemini",
        "role": "external partner / helper model candidate",
        "connection_status": "UNKNOWN",
        "evidence": "Helper route not connected; earlier key returned 401 from ima-915m (2026-12-17)",
        "owns_ima": False,
    },
]

KNOWN_GAPS = [
    "No live shared state between agents; repo main + snapshot is the continuity layer",
    "IMA Core -> external provider via MODEL_API_KEY not connected; gated on Ori approval and billing",
    "ChatGPT write path into repo not proven; Custom GPT Action route PLANNED_NOT_LIVE",
    "BrowserGlass deviceFrame absent; IMA does not yet see the user screen live",
]

SECRET_PATTERNS = [
    re.compile(r"sk-[A-Za-z0-9]{20,}"),
    re.compile(r"gh[pousr]_[A-Za-z0-9]{20,}"),
    re.compile(r"AKIA[0-9A-Z]{16}"),
    re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----"),
    re.compile(r"(?i)(api[_-]?key|secret|token|password)\s*[:=]\s*['\"][^'\"]{8,}['\"]"),
]


def repo_root(start: Path) -> Path:
    for parent in [start, *start.parents]:
        if (parent / "docs").is_dir() and (parent / "tools").is_dir():
            return parent
    return start


def doc_entry(root: Path, rel: str) -> dict:
    path = root / rel
    if not path.is_file():
        return {"path": rel, "present": False, "sha256": None}
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    return {"path": rel, "present": True, "sha256": digest}


def build_snapshot(root: Path, written_by: str) -> dict:
    now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    return {
        "schema_version": SCHEMA_VERSION,
        "generated_at": now,
        "generator": "tools/ima-shared-state.py",
        "center": CENTER,
        "canonical_repo": CANONICAL_REPO,
        "canonical_site": CANONICAL_SITE,
        "agents": copy.deepcopy(AGENTS),
        "canonical_docs": [doc_entry(root, rel) for rel in CANONICAL_DOCS],
        "known_gaps": list(KNOWN_GAPS),
        "provenance": {
            "written_by": written_by,
            "written_at": now,
            "evidence": "Derived from local canonical docs; hashes detect drift",
        },
    }


def check_snapshot(data: dict, root: Path | None = None) -> list[str]:
    errors = []
    for key in ("schema_version", "generated_at", "center", "agents",
                "canonical_docs", "known_gaps", "provenance"):
        if key not in data:
            errors.append(f"missing field: {key}")
    if data.get("center") != CENTER:
        errors.append("center must be IMA; no agent is the center")
    for agent in data.get("agents", []):
        if agent.get("owns_ima") is not False:
            errors.append(f"agent {agent.get('name')!r} must have owns_ima=false")
        for key in ("name", "role", "connection_status", "evidence"):
            if not agent.get(key):
                errors.append(f"agent {agent.get('name')!r} missing {key}")
    prov = data.get("provenance", {})
    for key in ("written_by", "written_at", "evidence"):
        if not prov.get(key):
            errors.append(f"provenance missing {key}")
    blob = json.dumps(data)
    for pattern in SECRET_PATTERNS:
        if pattern.search(blob):
            errors.append(f"secret-shaped string matched: {pattern.pattern}")
    if root is not None:
        for entry in data.get("canonical_docs", []):
            current = doc_entry(root, entry["path"])
            if entry.get("present") and current["present"] and \
                    entry.get("sha256") != current["sha256"]:
                errors.append(f"stale hash for {entry['path']}; regenerate")
    return errors


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=("generate", "check"))
    parser.add_argument("--root", default=None)
    parser.add_argument("--written-by", default="ima-shared-state.py")
    parser.add_argument("--out", default=None)
    args = parser.parse_args(argv)

    root = Path(args.root).resolve() if args.root else repo_root(Path(__file__).resolve().parent)
    out = Path(args.out) if args.out else root / "docs" / "IMA_SHARED_STATE.json"

    if args.command == "generate":
        snapshot = build_snapshot(root, args.written_by)
        errors = check_snapshot(snapshot, root)
        if errors:
            print("refusing to write invalid snapshot:", *errors, sep="\n- ")
            return 1
        out.write_text(json.dumps(snapshot, indent=2, ensure_ascii=False) + "\n")
        print(f"wrote {out} schema {SCHEMA_VERSION} center {CENTER}")
        return 0

    if not out.is_file():
        print(f"snapshot missing: {out}")
        return 1
    data = json.loads(out.read_text())
    errors = check_snapshot(data, root)
    if errors:
        print("snapshot check failed:", *errors, sep="\n- ")
        return 1
    print(f"snapshot ok: {out} schema {data['schema_version']} center {data['center']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
