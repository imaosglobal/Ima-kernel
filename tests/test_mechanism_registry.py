import json
import runpy
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
registry = json.loads((ROOT / "core/IMA_MECHANISM_REGISTRY.json").read_text(encoding="utf-8"))
assert registry["status"] == "CANONICAL"
assert len(registry["mechanisms"]) >= 40
assert any(m["id"] == "website_workspace" for m in registry["mechanisms"])
assert any(m["id"] == "universal_invention" for m in registry["mechanisms"])
assert all(m.get("evolution") for m in registry["mechanisms"])

mod = runpy.run_path(str(ROOT / ".ima/evolution/parallel_evolution_orchestrator.py"))
plan = mod["build_plan"]()
assert plan["parallel"] is True
assert plan["mechanism_count"] == len(registry["mechanisms"])
assert all(row["continuous_cycle_enabled"] for row in plan["mechanisms"])
print("IMA_PARALLEL_EVOLUTION_REGISTRY=PASS")
print(f"IMA_MECHANISM_COUNT={plan['mechanism_count']}")
