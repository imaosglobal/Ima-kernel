"""Guards for IMA agent discovery artifacts (MCP Registry + A2A draft).

Run: python3 -m pytest tests/test_mcp_discovery.py  (or plain python3)
"""
import importlib.util
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def _load_validator():
    path = ROOT / "distribution" / "mcp" / "validate_server_json.py"
    spec = importlib.util.spec_from_file_location("validate_server_json", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_server_json_passes_registry_rules():
    validator = _load_validator()
    doc = json.loads((ROOT / "distribution" / "mcp" / "server.json")
                     .read_text(encoding="utf-8"))
    assert validator.validate(doc) == []
    assert doc["name"] == "io.github.imaosglobal/ima"
    assert len(doc["description"]) <= 100


def test_validator_rejects_bad_entries():
    validator = _load_validator()
    bad = {"name": "no-namespace-slash", "description": "x" * 101,
           "version": "^1.0.0", "remotes": [{"type": "sse",
                                             "url": "http://example.com"}]}
    errors = validator.validate(bad)
    assert len(errors) >= 4


def test_agent_card_draft_is_honest_and_a2a_shaped():
    card = json.loads((ROOT / "distribution" / "a2a" / "agent-card.draft.json")
                      .read_text(encoding="utf-8"))
    # A2A 1.0 required fields
    for field in ("name", "description", "version", "supportedInterfaces",
                  "capabilities", "defaultInputModes", "defaultOutputModes",
                  "skills"):
        assert field in card, field
    # Honesty: draft must not claim to be live before the endpoint exists
    assert card["x-ima-truth-state"] == "PLANNED_NOT_LIVE"
    for interface in card["supportedInterfaces"]:
        assert "PLANNED_NOT_LIVE" in interface["x-ima-truth-state"]
    # IMA-native consent/provenance extension present
    ext = card["x-ima-consent-and-provenance"]
    assert ext["consequentialActionsRequireExplicitAuthorization"] is True


if __name__ == "__main__":
    test_server_json_passes_registry_rules()
    test_validator_rejects_bad_entries()
    test_agent_card_draft_is_honest_and_a2a_shaped()
    print("3/3 discovery tests pass")
