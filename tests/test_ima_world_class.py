import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from ima_world_class import (COMPLETENESS, SOURCE_TYPES, admit_source,
    synthesize, teach_packet, world_class_reply, completeness_map)

def test_map_covers_all_dimensions_honest_states():
    assert len(COMPLETENESS) == 14
    assert all(v[0] in {"LIVE","IMPLEMENTED_NOT_WIRED","PLANNED","UNKNOWN"}
               for v in COMPLETENESS.values())
    assert completeness_map()["shop"]["state"] == "PLANNED"

def test_all_source_types_named_by_ori():
    for t in ("ai","agent","site","man","woman","child","body","institution","ngo","company"):
        assert t in SOURCE_TYPES

def test_child_needs_consent_never_training():
    assert admit_source("child","he","school visit")[0] is False
    ok, reason = admit_source("child","he","school visit", consent=True)
    assert ok and "not_training" in reason

def test_provenance_and_license_gates():
    assert admit_source("site","en","")[0] is False
    assert admit_source("company","en","press release", license_ok=False)[0] is False

def test_synthesis_cross_source_with_provenance():
    out = synthesize([
        {"text":"Water boils at 100C at sea level","source_type":"site","language":"en","provenance":"physics site","quality":0.9},
        {"text":"Water boils at 100C at sea level","source_type":"institution","language":"he","provenance":"university","quality":0.95},
        {"text":"Secret claim","source_type":"child","language":"he","provenance":""}])
    top = out["synthesized"][0]
    assert top["cross_source"] and len(top["provenance"]) == 2
    assert len(out["rejected"]) == 1

def test_teach_packet_and_brain_reply_he_en():
    out = synthesize([{"text":"X","source_type":"ngo","language":"ar","provenance":"ngo report","quality":0.8}])
    assert "ngo report" in teach_packet("X", out, "he")
    assert "לומדת מכולם" in world_class_reply("הביאי את עצמך לרמה כלל עולמית", "he")
    assert "learn from everyone" in world_class_reply("be world-class", "en")
    assert world_class_reply("מה השעה", "he") is None
