#!/usr/bin/env python3
"""Deterministic audit for IMA's whole-person, humanity and continuity contracts."""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REGISTRY = ROOT / "docs" / "IMA_CAPABILITY_REGISTRY.json"
LAUNCH = ROOT / "ima-ui" / "public" / "launch.html"


def fail(message: str) -> None:
    print(f"FAIL: {message}")
    raise SystemExit(1)


def main() -> int:
    data = json.loads(REGISTRY.read_text(encoding="utf-8"))
    ids = {item["id"] for item in data["capabilities"]}
    required = {
        "canonical_ima_personality",
        "global_change_humanitarian_intelligence",
        "continuity_balance_and_repair",
    }
    missing = required - ids
    if missing:
        fail(f"registry missing required capabilities: {sorted(missing)}")

    from core.human_intelligence import compose_prompt

    prompt = compose_prompt("audit continuity")
    required_fragments = (
        "[IMA GLOBAL HUMANITY FRAME]",
        "[IMA CONTINUITY BALANCE]",
        "central issue",
        "not dependence on IMA",
    )
    missing = [x for x in required_fragments if x not in prompt]
    if missing:
        fail(f"core prompt missing canonical fragments: {missing}")

    launch = LAUNCH.read_text(encoding="utf-8")
    for phrase in ("בינה אנושית לכולם.", "הדרך נשארת חלק מהתמונה.", "לדבר עם אמא"):
        if phrase not in launch:
            fail(f"public entry missing: {phrase}")

    tests = [
        "tests/test_global_humanity_process.py",
        "tests/test_whole_person_development_contract.py",
        "tests/test_continuity_balance.py",
    ]
    for test in tests:
        result = subprocess.run(
            [sys.executable, "-m", "unittest", test],
            cwd=ROOT,
            text=True,
        )
        if result.returncode:
            fail(f"continuity contract test failed: {test}")

    unfinished = [
        item for item in data["capabilities"]
        if "LIVE" not in item.get("status", "") and item.get("status") != "DISABLED"
    ]
    print("PASS: continuity core, whole-person contract, humanity frame and public entry are present.")
    print(f"Registry capabilities: {len(data['capabilities'])}; unfinished by evidence policy: {len(unfinished)}")
    print("Autonomy rule: never promote unfinished capabilities without test + deployment + boundary evidence.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
