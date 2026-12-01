#!/usr/bin/env python3
"""Reconcile Git changes into IMA's component and Master Timelines.

This is intentionally idempotent: the same commit is recorded at most once
per subsystem. It proves what Git changed; it does not claim runtime execution.
"""
from __future__ import annotations

import argparse
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
# Make repository-local Python packages importable in GitHub Actions and direct CLI use.
if str(ROOT) not in __import__('sys').path:
    __import__('sys').path.insert(0, str(ROOT))
MASTER = ROOT / ".ima" / "timeline" / "MASTER_TIMELINE.jsonl"

PATH_RULES = [
    (("learning/", ".ima/evolution/"), "learning"),
    (("api/auth/", "auth"), "auth"),
    (("api/", "intelligence", "gateway"), "core"),
    (("revenue/",), "revenue"),
    (("billing/",), "revenue"),
    (("partner", "partners"), "partners"),
    (("profitability",), "profitability"),
    (("live_001", "browserglass", "browser"), "live_001"),
    (("device", "android", "termux"), "device"),
    (("memory",), "memory"),
    (("verification", "fact_check"), "verification"),
    (("interop", "mcp"), "interop"),
    (("model", "provider"), "models"),
    (("tool", "plugin"), "tools"),
    (("privacy",), "privacy"),
    (("security",), "security"),
    (("ux", "ui", "frontend", "public_ui"), "ux"),
    (("website", "index.html", "public"), "website"),
    (("i18n", "locale", "translation"), "i18n"),
    (("accessibility", "a11y"), "accessibility"),
    (("observability", "analytics", "timeline"), "observability"),
    ((".github/workflows", "render", "deploy"), "deployment"),
    (("research",), "research"),
    (("knowledge",), "knowledge"),
    (("performance",), "performance"),
    (("resilience", "reliability"), "reliability"),
]

def run(*args: str) -> str:
    return subprocess.check_output(["git", *args], cwd=ROOT, text=True).strip()

def subsystem_for(path: str) -> str:
    p = path.lower().replace("\\", "/")
    for needles, subsystem in PATH_RULES:
        if any(n in p for n in needles):
            return subsystem
    return "core"

def changed_paths(commit: str) -> list[str]:
    out = run("diff-tree", "--no-commit-id", "--name-only", "-r", commit)
    return [x for x in out.splitlines() if x.strip()]

def existing_keys() -> set[tuple[str, str]]:
    keys = set()
    if not MASTER.exists():
        return keys
    for line in MASTER.read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        try:
            e = json.loads(line)
        except json.JSONDecodeError:
            continue
        sha = str((e.get("evidence") or {}).get("git_commit", ""))
        sub = str(e.get("subsystem", ""))
        if sha and sub:
            keys.add((sha, sub))
    return keys

def reconcile_commit(commit: str, *, source="git-reconciler") -> int:
    from learning.master_timeline import append_component_event
    paths = changed_paths(commit)
    if not paths:
        return 0
    grouped: dict[str, list[str]] = {}
    for p in paths:
        grouped.setdefault(subsystem_for(p), []).append(p)

    keys = existing_keys()
    added = 0
    for subsystem, files in sorted(grouped.items()):
        key = (commit, subsystem)
        if key in keys:
            continue
        title = run("show", "-s", "--format=%s", commit)
        author_date = run("show", "-s", "--format=%cI", commit)
        append_component_event(
            subsystem=subsystem,
            kind="git_change_reconciled",
            source=source,
            summary=f"Git commit reconciled: {title[:240]}",
            happened_at=author_date,
            status="verified_from_git_history",
            evidence={
                "git_commit": commit,
                "changed_paths": files[:100],
                "proof": "Git commit metadata and changed paths",
                "runtime_verified": False,
            },
            links=[f"https://github.com/imaosglobal/Ima-kernel/commit/{commit}"],
        )
        added += 1
    return added

def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--commit", default="HEAD")
    ap.add_argument("--range", dest="commit_range")
    ap.add_argument("--all-history", action="store_true")
    args = ap.parse_args()

    commits: list[str]
    if args.all_history:
        commits = run("log", "--format=%H", "--reverse").splitlines()
    elif args.commit_range:
        commits = run("rev-list", "--reverse", args.commit_range).splitlines()
    else:
        commits = [run("rev-parse", args.commit)]

    total = sum(reconcile_commit(c) for c in commits)
    print(json.dumps({
        "commits_considered": len(commits),
        "timeline_events_added": total,
        "mode": "git_history_reconciliation",
        "runtime_verified": False,
    }, ensure_ascii=False))
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
