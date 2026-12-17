import importlib.util
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MOD = ROOT / ".ima" / "intelligence" / "canonical_integration_fabric.py"

spec = importlib.util.spec_from_file_location("ima_fabric", MOD)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

def test_fabric_has_continuous_identity():
    fabric = module.load_integration_fabric()
    assert fabric["identity_contract"]["stable_identity_id"] == "IMA"
    assert fabric["identity_contract"]["stable_principles_source"].endswith("IMA_GLOBAL_OPERATING_SYSTEM.json")

def test_fabric_covers_world_interfaces():
    fabric = module.load_integration_fabric()
    ids = {x["id"] for x in fabric["integration_layers"]}
    assert {"intelligence_providers","agents_and_tools","apps_and_web","devices_and_sensors","human_network","future_technology"} <= ids

def test_device_question_selects_device_layer():
    ctx = module.relevant_integration_context("Can IMA use my phone camera and microphone?")
    ids = {x["id"] for x in ctx["integration_layers"]}
    assert "devices_and_sensors" in ids

def test_provider_question_preserves_provider_independence():
    ctx = module.relevant_integration_context("Which model or agent should IMA use?")
    assert ctx["selection_policy"]["provider_independence"] is True
    assert ctx["identity_contract"]["stable_identity_id"] == "IMA"

def test_unknown_availability_is_not_claimed():
    prompt = module.integration_knowledge_prompt("Can IMA use a future device?")
    assert "never imply an unavailable integration is active" in prompt


def test_fabric_defines_core_modalities():
    fabric = module.load_integration_fabric()
    modalities = set(fabric["modalities"])
    assert {"text","voice_input","voice_output","image_input","image_generation","image_editing","camera","microphone","browser","files"} <= modalities
