"""Tests for ima_language_culture_mandate (absorption 2026-12-24)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from ima_language_culture_mandate import (  # noqa: E402
    default_mandate, evaluate, resolve_language, quality_claim_allowed,
    consent_receipt, export_mandate, import_mandate)


def test_respond_in_own_language_allowed():
    m = default_mandate("ar", dialect="levantine")
    r = evaluate(m, action="respond", language="ar",
                 evidenced_tier="validated_native")
    assert r["decision"] == "ALLOW" and r["language"] == "ar"


def test_dialect_erasure_requires_confirm():
    m = default_mandate("en", dialect="south_asian_english")
    r = evaluate(m, action="correct_text", normalizes_dialect=True)
    assert r["decision"] == "CONFIRM"


def test_quality_claim_cannot_exceed_evidence():
    assert not quality_claim_allowed("validated_native",
                                     "generated_unvalidated")
    assert quality_claim_allowed("generated_unvalidated", "understood")
    m = default_mandate("sw")
    r = evaluate(m, action="translate", evidenced_tier="understood",
                 claimed_tier="validated_native")
    assert r["decision"] == "DENY"


def test_learning_from_person_is_opt_in():
    m = default_mandate("he")
    assert evaluate(m, action="learn_from_person")["decision"] == "DENY"
    m["consent"]["learn_from_person"] = True
    assert evaluate(m, action="learn_from_person")["decision"] == "ALLOW"


def test_community_language_needs_community_authority():
    m = default_mandate("gwi", community="example-community")
    m["consent"]["train_model"] = True  # person consent is not enough
    assert evaluate(m, action="train_model")["decision"] == "DENY"
    m["community_authority_confirmed"] = True
    assert evaluate(m, action="train_model")["decision"] == "ALLOW"


def test_restricted_material_never():
    m = default_mandate("he")
    m["restricted_material"] = "allow"  # even if tampered
    assert evaluate(m, action="use_restricted_material")["decision"] == "DENY"


def test_fallback_is_disclosed_never_silent_hebrew():
    m = default_mandate("fr")
    r = resolve_language(m, "yo", {"fr": "validated_native", "he": "validated_native"})
    assert r["use"] == "fr" and r["fallback"] and r["disclose"]
    r2 = resolve_language(m, "yo", {"he": "validated_native"})
    assert r2["use"] is None and r2["disclose"]  # ask, don't force Hebrew


def test_below_min_tier_confirms():
    m = default_mandate("ta")
    r = evaluate(m, action="respond", evidenced_tier="fallback_disclosed")
    assert r["decision"] == "CONFIRM"


def test_revoked_and_unknown_fail_closed():
    m = default_mandate("he"); m["revoked"] = True
    assert evaluate(m, action="respond")["decision"] == "DENY"
    assert evaluate(default_mandate(), action="sing")["decision"] == "DENY"


def test_export_import_roundtrip_and_secret_refusal():
    m = default_mandate("uk", dialect="galician")
    back = import_mandate(export_mandate(m))
    assert back["primary_language"] == "uk"
    assert back["restricted_material"] == "never"
    try:
        import_mandate('{"schema":"IMA-LANGUAGE-CULTURE-MANDATE-1.0",'
                       '"primary_language":"api_key=x"}')
        raise AssertionError("secret import must refuse")
    except ValueError:
        pass
    rec = consent_receipt(m, action="learn_from_person", granted_by="person")
    assert len(rec["hash"]) == 64
