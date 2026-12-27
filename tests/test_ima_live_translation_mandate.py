import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from ima_live_translation_mandate import (
    default_mandate, evaluate, honest_session, receipt,
    export_mandate, import_mandate)

def base(**kw):
    a = {"kind": "live_translate", "provider": "hibiki",
         "source_language": "he", "target_language": "en",
         "voice_mode": "neutral_disclosed", "est_usd": 0.0}
    a.update(kw); return a

def test_default_free_neutral_allowed():
    d = evaluate(default_mandate(), base())
    assert d["allow"] and d["on_code_switch"] == "announce_and_continue"

def test_revoked_denied():
    m = default_mandate(); m["revoked"] = True
    assert not evaluate(m, base())["allow"]

def test_hard_denies():
    for kind in ("clone_voice_without_consent", "silent_drop",
                 "hide_synthetic_voice", "impersonate_person"):
        assert not evaluate(default_mandate(), base(kind=kind))["allow"]

def test_own_voice_needs_consent():
    d = evaluate(default_mandate(), base(voice_mode="own_voice_consented"))
    assert not d["allow"] and "voice_consent_missing" in d["reasons"]

def test_own_voice_consented_disclosed_marked_allowed():
    m = default_mandate(); m["voice_consent"] = True
    d = evaluate(m, base(voice_mode="own_voice_consented",
                         voice_consent=True, disclosure=True, marking=True))
    assert d["allow"]

def test_consent_does_not_remove_disclosure():
    m = default_mandate(); m["voice_consent"] = True
    d = evaluate(m, base(voice_mode="own_voice_consented",
                         voice_consent=True, disclosure=False))
    assert not d["allow"]
    assert "synthetic_voice_disclosure_required" in d["reasons"]

def test_high_stakes_needs_confirm():
    d = evaluate(default_mandate(), base(stakes="medical"))
    assert not d["allow"]
    assert evaluate(default_mandate(),
                    base(stakes="medical", confirmed=True))["allow"]

def test_cost_cap_free_first():
    d = evaluate(default_mandate(),
                 base(provider="gemini_live_translate", est_usd=0.04))
    assert not d["allow"] and "cost_cap_exceeded_or_price_unknown" in d["reasons"]
    m = default_mandate(max_usd_per_session=1.0)
    assert evaluate(m, base(provider="gemini_live_translate",
                            est_usd=0.04))["allow"]

def test_unknown_price_cannot_pass_zero_cap():
    d = evaluate(default_mandate(), base(provider="deepl_voice", est_usd=None))
    assert not d["allow"]

def test_quality_claim_beyond_evidence_denied():
    d = evaluate(default_mandate(), base(claimed_tier="native"))
    assert not d["allow"]
    m = default_mandate(); m["quality_tier_evidence"] = {"he->en": "native"}
    assert evaluate(m, base(claimed_tier="native"))["allow"]

def test_recording_and_training_denied_by_default():
    assert not evaluate(default_mandate(), base(recording=True))["allow"]
    assert not evaluate(default_mandate(), base(train_on_voice=True))["allow"]

def test_target_language_must_be_in_mandate():
    assert not evaluate(default_mandate(), base(target_language="fr"))["allow"]

def test_honest_session_unknown_stays_unknown():
    h = honest_session()
    assert h["lag_s"] is None and not h["claim_allowed"]
    assert honest_session(minutes=5, lag_s=2.0, erasures=0,
                          dropped_s=0)["claim_allowed"]

def test_receipt_chain_and_export_roundtrip():
    m = default_mandate(); a = base(); d = evaluate(m, a)
    r = receipt("genesis", m, a, d)
    assert r["prev"] == "genesis" and len(r["hash"]) == 64
    assert import_mandate(export_mandate(m))["schema"] == m["schema"]
    try:
        import_mandate('{"schema": "IMA-LIVE-TRANSLATION-MANDATE-1.0",'
                       ' "x": "api_key=abc"}')
        assert False
    except ValueError:
        pass

if __name__ == "__main__":
    fns = [v for k, v in sorted(globals().items()) if k.startswith("test_")]
    for fn in fns:
        fn(); print("ok", fn.__name__)
    print(f"{len(fns)}/{len(fns)} pass")
