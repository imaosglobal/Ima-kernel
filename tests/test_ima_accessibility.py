"""Tests for ima_accessibility (absorption 2026-12-20)."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from ima_accessibility import (  # noqa: E402
    adaptations_for, default_profile, escalation_decision, export_profile,
    import_profile, plain_language_check, render_plan, validate_profile,
)


def profile(*needs, **kw):
    p = default_profile(kw.pop("language", "he"))
    p["needs"] = list(needs)
    p.update(kw)
    return p


def test_validate_rejects_unknown_need_and_field():
    bad = validate_profile({"needs": ["telepathy"], "shoe_size": 42})
    assert not bad["ok"] and len(bad["errors"]) == 2
    assert validate_profile(profile("deaf"))["ok"]


def test_validate_rejects_bool_as_number_and_out_of_range():
    assert not validate_profile({"speech_rate": True})["ok"]
    assert not validate_profile({"text_scale": 9})["ok"]


def test_adaptations_captions_first_and_plain_language():
    a = adaptations_for(profile("deaf", "cognitive"))
    assert a["captions_first"] and a["plain_language"] and a["step_by_step"]
    assert a["caption_language"] == "he" and a["visual_alerts"]


def test_adaptations_low_vision_and_motor_and_photosensitive():
    a = adaptations_for(profile("low_vision", "motor", "photosensitive"))
    assert a["text_scale"] >= 1.5 and a["contrast"] == "high"
    assert a["min_target_px"] == 56 and a["motion"] == "none"
    assert a["no_flashing"]


def test_render_plan_sign_language_honest_not_live():
    plan = render_plan(profile("deaf", sign_language="isl"))
    sign = [m for m in plan["modalities"]
            if m["modality"] == "sign_language"][0]
    assert sign["status"] == "PLANNED_NOT_LIVE"
    assert sign["alternative"] == "captions" and "fake" in sign["honest_note"]


def test_render_plan_blind_discloses_not_a_mobility_aid():
    plan = render_plan(profile("blind"))
    assert any("not a mobility aid" in d for d in plan["disclosures"])
    assert plan["modalities"][0]["modality"] == "audio_description"


def test_render_plan_no_needs_defaults_to_text():
    plan = render_plan(profile())
    assert [m["modality"] for m in plan["modalities"]] == ["text"]


def test_escalation_low_confidence_and_high_stakes():
    low = escalation_decision(confidence=0.4, stakes="low",
                              profile=profile("blind"))
    assert low["offer_human_help"] and low["person_decides"]
    assert low["route_status"] == "PLANNED_NOT_LIVE"
    high = escalation_decision(confidence=0.8, stakes="high",
                               profile=profile("blind",
                                               human_help_contact="mom"))
    assert high["offer_human_help"] and high["route"] == "trusted_contact"
    ok = escalation_decision(confidence=0.95, stakes="high",
                             profile=profile("blind"))
    assert not ok["offer_human_help"]


def test_plain_language_hebrew_and_english():
    assert plain_language_check("אני כאן. אעזור לך עכשיו. זה פשוט.")["ok"]
    long_text = " ".join(["word"] * 40) + "."
    result = plain_language_check(long_text)
    assert not result["ok"] and result["long_sentences"]
    assert not plain_language_check("")["ok"]


def test_export_requires_explicit_consent_and_roundtrips():
    p = profile("deafblind")
    assert not export_profile(p)["ok"]
    p["consent_share_profile"] = True
    exported = export_profile(p)
    assert exported["ok"]
    back = import_profile(exported["json"])
    assert back["ok"] and back["profile"]["needs"] == ["deafblind"]
    assert not import_profile("{not json")["ok"]
    assert not import_profile('{"schema": "other/9"}')["ok"]
