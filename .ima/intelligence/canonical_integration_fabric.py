from __future__ import annotations
import json
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
FABRIC = ROOT / ".ima" / "intelligence" / "IMA_CANONICAL_INTEGRATION_FABRIC.json"

def load_integration_fabric() -> dict[str, Any]:
    try:
        return json.loads(FABRIC.read_text(encoding="utf-8"))
    except Exception:
        return {}

def _match(text: str, terms: list[str]) -> bool:
    q = (text or "").lower()
    return any(t.lower() in q for t in terms)

def relevant_integration_context(question: str) -> dict[str, Any]:
    fabric = load_integration_fabric()
    if not fabric:
        return {}
    q = (question or "").lower()
    selected = {
        "identity_contract": fabric.get("identity_contract", {}),
        "capability_lifecycle": fabric.get("capability_lifecycle", []),
        "selection_policy": fabric.get("selection_policy", {}),
        "state_continuity": fabric.get("state_continuity", {}),
        "learning_policy": fabric.get("learning_policy", {}),
        "autonomy_boundary": fabric.get("autonomy_boundary", {}),
    }
    layers = []
    if _match(q, ["model", "ai", "agent", "provider", "gemini", "openai", "claude", "grok"]):
        layers += ["intelligence_providers", "agents_and_tools"]
    if _match(q, ["app", "website", "site", "super app", "wechat", "weixin", "shop", "social"]):
        layers += ["apps_and_web"]
    if _match(q, ["camera", "microphone", "screen", "phone", "mobile", "device", "wearable", "iot"]):
        layers += ["devices_and_sensors"]
    if _match(q, ["person", "people", "human", "family", "support", "teacher", "community"]):
        layers += ["human_network"]
    if _match(q, ["future", "new technology", "next version", "version", "technology"]):
        layers += ["future_technology"]
    if not layers:
        layers = [x.get("id") for x in fabric.get("integration_layers", [])]
    by_id = {x.get("id"): x for x in fabric.get("integration_layers", [])}
    selected["integration_layers"] = [by_id[x] for x in dict.fromkeys(layers) if x in by_id]
    selected["modalities"] = fabric.get("modalities", [])
    selected["adaptation_dimensions"] = fabric.get("adaptation_dimensions", [])
    return selected

def integration_knowledge_prompt(question: str) -> str:
    context = relevant_integration_context(question)
    if not context:
        return ""
    return (
        "\n\nIMA CANONICAL INTEGRATION FABRIC (apply; do not merely recite):\n"
        + json.dumps(context, ensure_ascii=False, separators=(",", ":"))
        + "\nTreat providers, apps, devices and agents as capabilities around one continuous IMA identity. "
          "Select by the user's task and actual available permissions; adapt language, modality, accessibility, "
          "technical depth and risk; verify execution; preserve provenance and agency; never imply an unavailable "
          "integration is active."
    )
