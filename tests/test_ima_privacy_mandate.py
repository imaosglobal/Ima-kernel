import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from ima_privacy_mandate import (default_mandate, evaluate, retention_due,
    deletion_receipt, export_mandate, import_mandate)

def test_default_answer_only():
    m = default_mandate()
    assert evaluate(m, data_class="conversation", purpose="answer")["decision"] == "ALLOW"
    assert evaluate(m, data_class="conversation", purpose="remember")["decision"] == "DENY"
    assert evaluate(m, data_class="conversation", purpose="train")["decision"] == "DENY"

def test_advertise_hard_deny_even_if_allowed():
    m = default_mandate(); m["allow"]["advertise"] = ["conversation"]
    assert evaluate(m, data_class="conversation", purpose="advertise")["decision"] == "DENY"

def test_minor_hard_denies():
    m = default_mandate(subject_is_minor=True)
    m["allow"]["train"] = ["conversation"]; m["allow"]["share"] = ["image"]
    assert evaluate(m, data_class="conversation", purpose="train")["decision"] == "DENY"
    assert evaluate(m, data_class="image", purpose="share")["decision"] == "DENY"

def test_children_biometric_never_train_share():
    m = default_mandate()
    m["allow"]["train"] = ["children", "biometric"]
    assert evaluate(m, data_class="children", purpose="train")["decision"] == "DENY"
    assert evaluate(m, data_class="biometric", purpose="train")["decision"] == "DENY"

def test_route_floor():
    m = default_mandate(); m["min_route"] = "confidential_tee"
    assert evaluate(m, data_class="health", purpose="answer",
                    route="any_provider")["decision"] == "DENY"
    assert evaluate(m, data_class="health", purpose="answer",
                    route="on_device")["decision"] == "ALLOW"

def test_third_party_ask_and_share_confirm():
    m = default_mandate(); m["allow"]["remember"] = ["contacts"]
    m["allow"]["share"] = ["files"]
    assert evaluate(m, data_class="contacts", purpose="remember",
                    about_third_party=True)["decision"] == "CONFIRM"
    assert evaluate(m, data_class="files", purpose="share")["decision"] == "CONFIRM"

def test_revoked_expired_unknown_fail_closed():
    m = default_mandate(); m["revoked"] = True
    assert evaluate(m, data_class="conversation", purpose="answer")["decision"] == "DENY"
    m = default_mandate(); m["expires_at"] = 100
    assert evaluate(m, data_class="conversation", purpose="answer", now=200)["decision"] == "DENY"
    assert evaluate(m, data_class="nope", purpose="answer")["decision"] == "DENY"

def test_retention_receipt_export_import():
    m = default_mandate()
    assert retention_due(m, "voice", 0, now=31 * 86400)
    assert not retention_due(m, "voice", 0, now=1 * 86400)
    r = deletion_receipt(m, data_class="voice", records=3, stores_checked=["b", "a"])
    assert r["content_included"] is False and len(r["hash"]) == 64
    assert import_mandate(export_mandate(m))["schema"] == m["schema"]
    try:
        import_mandate('{"schema":"IMA-PRIVACY-MANDATE-1.0","x":"api_key=1"}')
        assert False
    except ValueError:
        pass

if __name__ == "__main__":
    for name, fn in sorted(dict(globals()).items()):
        if name.startswith("test_"):
            fn(); print("PASS", name)
