"""Tests for ima_family_mode (absorption 2026-12-21)."""
import os
import sys

import pytest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from ima_family_mode import (  # noqa: E402
    band_for_age, default_family_profile, effective_policy, export_profile,
    import_profile, session_decision, validate_profile,
)


def profile(band, **kw):
    p = default_family_profile()
    p["age_band"] = band
    p.update(kw)
    return p


def test_age_bands_and_unknown_is_safe():
    assert band_for_age(9) == "under_13"
    assert band_for_age(14) == "13_15"
    assert band_for_age(17) == "16_17"
    assert band_for_age(18) == "18_plus"
    assert band_for_age(None) == band_for_age(True) == "unknown"
    pol = effective_policy(profile("unknown"))
    assert pol["is_minor"] and not pol["open_companion_chat"]
    assert pol["training_on_data"] is False


def test_under_13_needs_linked_parent_and_no_open_chat():
    assert not validate_profile(profile("under_13"))["ok"]
    p = profile("under_13", parent_linked=True)
    assert validate_profile(p)["ok"]
    pol = effective_policy(p)
    assert pol["parent_visibility"] == "transcript"
    assert pol["tutor_mode"] == "socratic"
    assert pol["third_party_sharing"] == "separate_parental_consent"
    assert not pol["image_generation"]


def test_privacy_graduates_with_age():
    assert effective_policy(profile("13_15"))["parent_visibility"] == \
        "topic_summary_and_alerts"
    assert effective_policy(profile("16_17"))["parent_visibility"] == \
        "safety_alerts_only"
    # Teen may choose to share more; nobody can toggle them into it.
    shared = effective_policy(profile("16_17", teen_shares_transcript=True))
    assert shared["parent_visibility"] == "transcript_by_teen_choice"
    assert effective_policy(profile("18_plus"))["parent_visibility"] == "none"


def test_hard_rules_for_every_minor():
    for band in ("under_13", "13_15", "16_17", "unknown"):
        pol = effective_policy(profile(band, parent_linked=True))
        assert "romantic_or_sexual_roleplay" in pol["never"]
        assert "emotion_recognition_in_education" in pol["never"]
        assert pol["break_reminder_minutes"] == 180
        assert pol["ai_disclosure"] == "ima_is_ai_not_human"
        assert pol["training_on_data"] is False


def test_quiet_hours_wrap_midnight_and_break_reminder():
    p = profile("13_15", quiet_hours={"start": "21:30", "end": "07:00"})
    assert not session_decision(p, local_time="23:00")["allowed"]
    assert not session_decision(p, local_time="06:00")["allowed"]
    day = session_decision(p, local_time="15:00", minutes_since_break=200)
    assert day["allowed"] and "break_reminder" in day["actions"]
    assert "disclose_ai_identity" in day["actions"]
    assert not validate_profile(
        profile("13_15", quiet_hours={"start": "9pm", "end": "07:00"}))["ok"]


def test_export_import_consent_gated_roundtrip():
    p = profile("13_15", parent_linked=True, language="he")
    with pytest.raises(PermissionError):
        export_profile(p, consent=False)
    assert import_profile(export_profile(p, consent=True)) == p
    with pytest.raises(ValueError):
        import_profile('{"schema": "other/1"}')
