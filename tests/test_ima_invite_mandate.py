import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from ima_invite_mandate import (default_mandate, evaluate, honest_metrics,
                                receipt, export_mandate, import_mandate)

M = default_mandate()
OK = {"kind": "personal_invite", "channel": "telegram_bot",
      "inviter_consent": True, "invites_today": 1,
      "reward_kind": "non_cash", "reward_trigger": "genuine_activation",
      "invitee_age_band": "adult"}

def test_personal_invite_allowed():
    assert evaluate(M, OK)["allow"]

def test_no_consent_denied():
    assert not evaluate(M, {**OK, "inviter_consent": False})["allow"]

def test_hard_denies():
    for kind in ("unsolicited_bulk", "contact_list_upload", "dark_pattern",
                 "buy_installs", "fake_reviews", "track_invitee"):
        assert not evaluate(M, {**OK, "kind": kind})["allow"], kind

def test_whatsapp_barred_outside_eu():
    m = default_mandate(); m["allowed_channels"].append("whatsapp")
    assert not evaluate(m, {**OK, "channel": "whatsapp"})["allow"]
    assert evaluate(m, {**OK, "channel": "whatsapp", "region": "EU"})["allow"]

def test_reward_raw_signup_denied():
    assert not evaluate(M, {**OK, "reward_trigger": "raw_signup"})["allow"]

def test_cash_reward_minor_or_unknown_denied():
    assert not evaluate(M, {**OK, "reward_kind": "cash",
                            "invitee_age_band": "minor"})["allow"]
    assert not evaluate(M, {**OK, "reward_kind": "cash",
                            "invitee_age_band": "unknown"})["allow"]
    assert evaluate(M, {**OK, "reward_kind": "cash",
                        "invitee_age_band": "adult"})["allow"]

def test_daily_cap():
    assert not evaluate(M, {**OK, "invites_today": 10})["allow"]

def test_revoked_and_unknown_channel():
    m = default_mandate(); m["revoked"] = True
    assert not evaluate(m, OK)["allow"]
    assert not evaluate(M, {**OK, "channel": "carrier_pigeon"})["allow"]

def test_honest_metrics_unknown_stays_unknown():
    r = honest_metrics()
    assert r["users"] is None and r["k_factor"] is None
    assert r["claim_allowed"] is False
    r2 = honest_metrics(invites_sent=100, activations=30, users=30)
    assert r2["k_factor"] == 0.3 and r2["claim_allowed"] is True

def test_receipt_chain_and_export_roundtrip():
    d = evaluate(M, OK)
    r1 = receipt("genesis", M, OK, d)
    r2 = receipt(r1["hash"], M, OK, d)
    assert r2["prev"] == r1["hash"] and r1["hash"] != r2["hash"]
    assert import_mandate(export_mandate(M)) == M
    try:
        export_mandate({**M, "language": "sk-leak"})
        raise AssertionError("secret export not refused")
    except ValueError:
        pass

if __name__ == "__main__":
    fns = [v for k, v in sorted(globals().items()) if k.startswith("test_")]
    for fn in fns:
        fn(); print("ok", fn.__name__)
    print(f"{len(fns)}/{len(fns)} pass")
