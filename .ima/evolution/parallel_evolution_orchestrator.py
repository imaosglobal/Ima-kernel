#!/usr/bin/env python3
"""Canonical parallel evolution planner for IMA.

It does not bypass authorization or silently mutate protected systems.
It scans the mechanism registry, creates a per-mechanism evolution state,
and produces a synchronized plan so every mechanism can evolve in parallel.
"""
from __future__ import annotations
import json, time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REGISTRY = ROOT / "core" / "IMA_MECHANISM_REGISTRY.json"
STATE = ROOT / ".ima" / "evolution" / "PARALLEL_EVOLUTION_STATE.json"

CONTINUOUS_MODES = {
    "continuous_boot","continuous_gate","continuous_ci_on_push","continuous_attention_policy",
    "orchestrator","event_driven","event_driven_evaluation","event_driven_ingest",
    "event_driven_research","runtime_adaptive","deployed_ui","user_driven_runtime",
    "scheduled_or_manual","proposal_and_bounded_change","authorized_adapter",
    "preservation","boot_and_verify","runtime_assessment","evidence_gate","runtime",
    "analysis_protocol","planning_protocol","research_capability","research_method",
    "research_only","user_inquiry","user_reflection","feedback","event_driven"
}

def load(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))

def build_plan():
    reg = load(REGISTRY)
    rows = []
    for m in reg.get("mechanisms", []):
        mode = m.get("mode", "unknown")
        rows.append({
            "id": m["id"],
            "name": m["name"],
            "surface": m.get("surface"),
            "current_state": m.get("state"),
            "evolution_mode": mode,
            "continuous_cycle_enabled": True,
            "autonomy_level": (
                "AUTONOMOUS_OBSERVE_TEST_RECORD"
                if mode in CONTINUOUS_MODES else
                "AUTONOMOUS_PROPOSE_HUMAN_GATE"
            ),
            "next_cycle": [
                "OBSERVE",
                "COMPARE_BASELINE",
                "IDENTIFY_GAP",
                "PROPOSE",
                "TEST",
                "VERIFY",
                "RECORD",
                "TEACH_BACK"
            ],
            "change_boundary": (
                "May execute only non-consequential, reversible, pre-authorized maintenance."
                if mode in CONTINUOUS_MODES else
                "May analyze and propose; consequential changes require the existing authorization/security/truth gates."
            )
        })
    return {
        "schema_version": "1.0",
        "status": "CANONICAL_PARALLEL_EVOLUTION_PLAN",
        "generated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "mechanism_count": len(rows),
        "parallel": True,
        "principle": "No mechanism waits for another mechanism's development when its own evidence, tests and authorization boundaries are satisfied.",
        "global_cycle": ["OBSERVE","TRACE_EXISTING","CHECK_LIVE_STATE","COMPARE_BASELINE","DECIDE","ACT_WITHIN_AUTHORIZATION","TEST","VERIFY","MEASURE","LEARN","INTEGRATE","REGRESSION"],
        "mechanisms": rows
    }

def main():
    plan = build_plan()
    STATE.parent.mkdir(parents=True, exist_ok=True)
    STATE.write_text(json.dumps(plan, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"status": plan["status"], "mechanism_count": plan["mechanism_count"], "parallel": True}, ensure_ascii=False))

if __name__ == "__main__":
    main()
