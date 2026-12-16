import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def test_action_registry_contract():
    data = json.loads((ROOT / "capabilities/IMA_ACTION_CAPABILITY_REGISTRY.json").read_text(encoding="utf-8"))
    assert data["identity"] == "IMA Universal Action Core"
    assert data["control_contract"]["verification"] == "required_before_done"
    assert data["control_contract"]["revocation"] == "immediate"
    assert data["revenue_rules"]["revenue_only_on_verified_economic_event"] is True
    ids = {item["id"] for item in data["capabilities"]}
    assert {"observe.screen", "operate.app", "test.verify", "workflow.run"} <= ids

def test_commercial_surface_has_no_autonomous_purchase():
    data = json.loads((ROOT / "capabilities/IMA_ACTION_CAPABILITY_REGISTRY.json").read_text(encoding="utf-8"))
    assert data["revenue_rules"]["no_autonomous_purchase"] is True
    assert data["revenue_rules"]["no_private_data_sale"] is True
