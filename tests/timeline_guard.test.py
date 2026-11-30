"""Tests for the canonical timeline ingress guard."""
import json
from pathlib import Path

from learning.timeline_guard import ingress

ROOT = Path(__file__).resolve().parents[1]
MASTER = ROOT / ".ima" / "timeline" / "MASTER_TIMELINE.jsonl"


def test_ingress_mirrors_component_and_master():
    result = ingress(
        "chat",
        "test:timeline_guard",
        "timeline_guard_test_event",
        evidence={"test": True},
        user_id="test-user",
    )
    assert result["recorded"] is True
    event = result["event"]

    component = ROOT / ".ima" / "timeline" / "components" / "chat.jsonl"
    assert component.exists()
    assert MASTER.exists()

    component_rows = [
        json.loads(x) for x in component.read_text(encoding="utf-8").splitlines()
        if x.strip()
    ]
    master_rows = [
        json.loads(x) for x in MASTER.read_text(encoding="utf-8").splitlines()
        if x.strip()
    ]

    assert any(row.get("id") == event["id"] for row in component_rows)
    assert any(row.get("id") == event["id"] for row in master_rows)
    assert event["correlation_id"] == result["correlation_id"]
