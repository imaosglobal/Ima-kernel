import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from ima_global_learning_mandate import *

def test_sleep_and_esoteric_included():
    assert "sleep_science" in DOMAINS and "esoteric_studies" in DOMAINS
def test_all_regions():
    for r in ("africa", "australia_new_zealand", "indigenous_peoples"):
        assert r in REGIONS
def test_methods_western_and_not():
    assert "oral_tradition" in LEARNING_METHODS and "montessori" in LEARNING_METHODS
def test_eras_past_present_future():
    assert ERAS[0] == "ancient" and "far_future" in ERAS
def test_plan_needs_source_licence_measure():
    assert not validate_learning_plan({"domain": "sleep_science"})["ok"]
    ok = validate_learning_plan({"domain": "sleep_science", "source": "journal",
        "licence": "cc-by", "provenance": "doi", "measure": "recall_gain"})
    assert ok["ok"] and ok["state"] == "READY_TO_LEARN"
def test_personal_needs_consent():
    p = {"domain": "education", "source": "s", "licence": "l",
         "provenance": "p", "measure": "m", "personal_data": True}
    assert not validate_learning_plan(p)["ok"]
def test_never_close():
    p = {"domain": "education", "source": "s", "licence": "l",
         "provenance": "p", "measure": "m", "action": "close_ima"}
    assert not validate_learning_plan(p)["ok"]
def test_hypothesis_not_discovery():
    p = {"domain": "science_research", "source": "s", "licence": "l",
         "provenance": "p", "measure": "m", "claim": "discovery"}
    assert not validate_learning_plan(p)["ok"]
def test_adapt_base_plus_personal():
    a = adapt_for_person({"language": "ar", "region": "africa"})
    assert a["language"] == "ar" and "base" in a and "annual_best" in a
def test_doodle_deterministic_subtle():
    assert daily_doodle("2026-12-27") == daily_doodle("2026-12-27")
    assert daily_doodle("2026-12-27")["change"] == "subtle"
def test_unified_change_all_surfaces():
    bad = check_unified_change({"surfaces": ["site"], "shown_before_upload": True})
    assert not bad["ok"]
    good = check_unified_change({"surfaces": ["site", "app", "facebook"],
        "shown_before_upload": True, "face_source": "heygen_smiling_shot"})
    assert good["ok"]
def test_no_circle_no_poster():
    c = check_unified_change({"surfaces": ["site", "app", "facebook"],
        "shown_before_upload": True, "circle": "white", "face_source": "poster"})
    assert not c["ok"] and len(c["errors"]) == 2
def test_loop_inward_outward():
    assert learning_loop_step("learn_inward") == "measure"
    assert learning_loop_step("teach_outward") == "cooperate_actively"
