import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from ima_conversation_mandate import (default_mandate, evaluate,
    honest_answer_meta, receipt, export_mandate, import_mandate)

def test_default_is_native_first_zero_spend():
    m = default_mandate()
    assert m["routing"] == "native_first" and m["max_usd_per_day"] == 0.0
    assert m["training_opt_in"] is False and m["memory_consent"] is False

def test_native_route_allowed():
    d = evaluate(default_mandate(), {"model": "ima_native"})
    assert d["allowed"] and d["route"] == "ima_native"

def test_paid_over_zero_cap_falls_back_native_not_silent_spend():
    d = evaluate(default_mandate(),
                 {"model": "claude_haiku_5_5", "est_usd": 0.01})
    assert d["allowed"] and d["route"] == "ima_native"
    assert d["reason"] == "cap_reached_native_fallback"

def test_paid_within_cap_allowed():
    m = default_mandate(max_usd_per_day=1.0)
    d = evaluate(m, {"model": "claude_haiku_5_5", "est_usd": 0.01,
                     "spent_today_usd": 0.5})
    assert d["allowed"] and d["route"] == "claude_haiku_5_5"

def test_frontier_tier_not_allowed_by_default():
    m = default_mandate(max_usd_per_day=100.0)
    d = evaluate(m, {"model": "gpt_6_3_astra", "est_usd": 1.0})
    assert d["route"] == "ima_native"
    assert d["reason"] == "tier_not_allowed_native_fallback"

def test_free_training_tier_denied_for_private():
    d = evaluate(default_mandate(),
                 {"model": "gemini_free_tier", "contains_private": True})
    assert not d["allowed"]
    assert d["reason"] == "send_private_to_training_tier"

def test_free_training_tier_denied_without_opt_in():
    d = evaluate(default_mandate(), {"model": "gemini_free_tier"})
    assert not d["allowed"] and d["reason"] == "train_without_opt_in"

def test_memory_write_without_consent_denied():
    d = evaluate(default_mandate(),
                 {"model": "ima_native", "wants_memory_write": True})
    assert not d["allowed"] and d["reason"] == "memory_without_consent"

def test_hard_deny_fake_success():
    d = evaluate(default_mandate(), {"action": "fake_success_on_failure"})
    assert not d["allowed"]

def test_unknown_model_denied_no_silent_swap():
    d = evaluate(default_mandate(), {"model": "some_rerouted_model"})
    assert not d["allowed"]

def test_revoked_and_expired_fail_closed():
    m = default_mandate(); m["revoked"] = True
    assert not evaluate(m, {"model": "ima_native"})["allowed"]
    m = default_mandate(); m["expires_at"] = 100.0
    assert not evaluate(m, {"model": "ima_native"}, now=200.0)["allowed"]

def test_honest_meta_degraded_never_verified():
    meta = honest_answer_meta(route="claude_haiku_5_5", provider_ok=False,
                              used_template=True)
    assert meta["status"] == "degraded" and meta["verified"] is False
    meta = honest_answer_meta(route="ima_native", provider_ok=True)
    assert meta["answered_by"] == "ima_native" and meta["verified"] is True

def test_receipt_chains_and_carries_no_text():
    m = default_mandate()
    d = evaluate(m, {"model": "ima_native"})
    meta = honest_answer_meta(route="ima_native", provider_ok=True)
    r1 = receipt(m, d, meta)
    r2 = receipt(m, d, meta, prev_hash=r1["hash"])
    assert r2["prev"] == r1["hash"] and r1["hash"] != r2["hash"]
    assert "text" not in r1 and "message" not in r1

def test_export_import_roundtrip_and_secret_refusal():
    m = default_mandate("en", max_usd_per_day=2.0)
    assert import_mandate(export_mandate(m)) == m
    bad = dict(m); bad["language"] = "sk-secret"
    try:
        export_mandate(bad); assert False
    except ValueError:
        pass
