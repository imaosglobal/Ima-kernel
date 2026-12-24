import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from ima_background_action import *

def test_background_default():
    assert display_decision("learning")["mode"] == "background"
    assert display_decision("metrics")["mode"] == "background"
def test_never_hide_consent_money():
    for k in ("consent","money","legal","security","error"):
        assert display_decision(k)["mode"] == "surface"
def test_result_surfaces():
    assert display_decision("result")["mode"] == "surface"
def test_sync_parallel_all_surfaces_one_version():
    p = sync_plan(); assert p["parallel"]
    assert {s["surface"] for s in p["surfaces"]} == set(SURFACES)
    assert len({s["version"] for s in p["surfaces"]}) == 1
def test_no_deviation_when_canonical():
    assert check_deviations({s: dict(CANONICAL) for s in SURFACES}) == []
def test_poster_and_pink_circle_are_deviations():
    bad = dict(CANONICAL, poster_as_character=True, frame="pink-circle")
    d = check_deviations({"site": bad}); assert len(d) == 2
def test_audit_honest():
    assert any(a["status"] == "deviation" for a in AUDIT)
    assert "ברקע" in background_reply("he")
if __name__ == "__main__":
    for n, f in sorted(globals().items()):
        if n.startswith("test_"): f(); print("ok", n)
