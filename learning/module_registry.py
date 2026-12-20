from pathlib import Path
import importlib
import json
import time


MODULES = [
    "health_check",
    "ima_learning_loop",
    "learning_memory_connector",
    "intergenerational_memory",
    "knowledge_dedup",
    "knowledge_expander",
    "improvement_engine",
    "evaluation_engine",
    "feedback_engine",
    "safety_gate",
    "system_introspection",
    "meta_orchestrator",
    "repository_capability_federation",
    "legacy_capability_adapters",
    "permanent_quality_guard",
    "self_improvement_signals",
    "accessibility_action_map",
    "human_approval_contract",
    "memory_provenance_contract",
    "agent_security_regression",
    "external_ecosystem_patterns",
    "industry_capability_patterns",
    "industry_pattern_adapter",
    "collaboration_value_engine",
    "ip_provenance_vault",
    "ima_personality_system",
    "universal_device_interoperability",
    "market_participation_engine",
    "github_achievement_growth",
    "intelligence_interoperability_registry",
]


ROOT = Path(".")


def check_module(name):
    result = {"module": name, "status": "failed", "loaded": False}
    try:
        importlib.import_module(f"learning.{name}")
        result["status"] = "ok"
        result["loaded"] = True
    except Exception as e:
        result["error"] = str(e)
    return result


def build_registry():
    print("=== IMA ORCHESTRATOR CONNECT ===")
    registry = {
        "time": time.time(),
        "system": "IMA",
        "type": "learning_orchestrator_registry",
        "modules": []
    }
    for module in MODULES:
        check = check_module(module)
        registry["modules"].append(check)
        print(module, ":", check["status"])
    registry["active_modules"] = len([x for x in registry["modules"] if x["status"] == "ok"])
    Path(".ima/governance/orchestrator_registry.json").write_text(
        json.dumps(registry, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print("ACTIVE:", registry["active_modules"])
    print("ORCHESTRATOR REGISTRY SAVED")
    return registry


if __name__ == "__main__":
    build_registry()
