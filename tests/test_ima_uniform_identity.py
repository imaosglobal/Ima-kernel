import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from ima_uniform_identity import CANONICAL, SURFACES, sync_plan, check_drift, uniform_reply, SYNC_CHECKLIST

def test_one_source_simultaneous():
    p = sync_plan()
    assert p["simultaneous"] and p["source"] == "one"
    assert {s["version"] for s in p["surfaces"]} == {p["version"]}
    assert set(SURFACES) == {s["surface"] for s in p["surfaces"]}

def test_canonical_identity():
    assert CANONICAL["poster_as_character"] is False
    assert CANONICAL["frame"] == "none"
    assert CANONICAL["scope"] == "global" and CANONICAL["origin"] == "hebrew"
    assert CANONICAL["operation"] == "chat-first"

def test_drift_guard():
    assert check_drift({"site": dict(CANONICAL)}) == []
    bad = dict(CANONICAL, face_id="poster", scope="israel-only")
    fields = {d["field"] for d in check_drift({"facebook_page": bad})}
    assert fields == {"face_id", "scope"}

def test_reply_and_checklist():
    assert "אחת בכל מקום" in uniform_reply("he")
    assert "one everywhere" in uniform_reply("en")
    assert len(SYNC_CHECKLIST) >= 8

if __name__ == "__main__":
    for n, f in sorted(globals().items()):
        if n.startswith("test_"):
            f(); print("ok", n)
