import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]
def test_metrics_json_honest():
    d = json.loads((ROOT/"docs/metrics/2026-12-22-full-audit.json").read_text())
    assert d["users"] is None and d["installs"] is None and d["retention"] is None
    assert d["languages_full"] == 25 and d["brain_chat_verified_today"] is False
def test_llms_no_overclaim():
    t = (ROOT/"ima-ui/public/llms.txt").read_text()
    for bad in ["speaks every language", "background work."]:
        assert bad not in t
    assert "25 full" in t and "intent-only" in t and "not yet live" in t
def test_queue_ordered():
    t = (ROOT/"docs/IMA_NEXT_GENERATION_QUEUE.md").read_text()
    assert t.index("RSI production") < t.index("Hypothesis scan")
