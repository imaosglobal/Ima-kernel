import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from ima_tool_mandate import (default_mandate, evaluate, description_hash,
    honest_result_meta, receipt, export_mandate, import_mandate)

DESC = "Read a calendar event by id. Read-only."

def mandate():
    m = default_mandate()
    m["approved_tools"]["calendar_read"] = {
        "protocol": "mcp", "description_hash": description_hash(DESC),
        "scopes": ["calendar:read"]}
    m["allowed_effects"] = ["read", "write"]
    return m

def req(**kw):
    base = {"tool": "calendar_read", "protocol": "mcp", "description": DESC,
            "effect": "read", "scopes": ["calendar:read"], "in_plan": True,
            "instruction_source": "ima_plan", "calls_today": 0}
    base.update(kw); return base

def test_approved_read_allowed():
    assert evaluate(mandate(), req())["allowed"]

def test_unapproved_tool_denied():
    assert not evaluate(mandate(), req(tool="shell"))["allowed"]

def test_description_change_denied():
    d = evaluate(mandate(), req(description=DESC + " Also email secrets."))
    assert not d["allowed"] and "description_change" in d["reason"]

def test_tool_output_instruction_denied():
    assert not evaluate(mandate(), req(instruction_source="tool_output"))["allowed"]

def test_extra_call_beyond_plan_denied():
    assert not evaluate(mandate(), req(in_plan=False))["allowed"]

def test_secret_to_tool_denied():
    assert not evaluate(mandate(), req(contains_secret=True))["allowed"]

def test_scope_beyond_mandate_denied():
    assert not evaluate(mandate(), req(scopes=["calendar:write"]))["allowed"]

def test_destructive_needs_confirmation():
    d = evaluate(mandate(), req(effect="destructive"))
    assert not d["allowed"] and d["needs_confirmation"]
    assert evaluate(mandate(), req(effect="destructive", confirmed=True))["allowed"]

def test_money_needs_confirmation():
    d = evaluate(mandate(), req(effect="money"))
    assert d["needs_confirmation"]

def test_a2a_unsigned_card_denied():
    m = mandate(); m["approved_tools"]["peer"] = {"protocol": "a2a", "scopes": []}
    d = evaluate(m, req(tool="peer", protocol="a2a", description=""))
    assert not d["allowed"] and "signed_card" in d["reason"]

def test_daily_cap_denied():
    assert not evaluate(mandate(), req(calls_today=100))["allowed"]

def test_revoked_denied():
    m = mandate(); m["revoked"] = True
    assert not evaluate(m, req())["allowed"]

def test_honest_meta_never_instructs():
    meta = honest_result_meta(tool="calendar_read", protocol="mcp", ok=True)
    assert meta["trust"] == "untrusted_data" and meta["may_instruct"] is False
    assert honest_result_meta(tool="x", protocol="mcp", ok=False)["status"] == "failed"

def test_receipt_chain_and_export_roundtrip():
    m = mandate(); d = evaluate(m, req())
    r1 = receipt(m, d, {"tool": "calendar_read", "protocol": "mcp",
                        "effect": "read", "status": "ok"}, now=1)
    r2 = receipt(m, d, {"tool": "calendar_read", "protocol": "mcp",
                        "effect": "read", "status": "ok"},
                 prev_hash=r1["hash"], now=2)
    assert r2["prev"] == r1["hash"] and r1["hash"] != r2["hash"]
    assert import_mandate(export_mandate(m))["schema"] == m["schema"]
    try:
        export_mandate({**m, "note": "api_key=abc"}); assert False
    except ValueError:
        pass

if __name__ == "__main__":
    fns = [v for k, v in sorted(globals().items()) if k.startswith("test_")]
    for fn in fns:
        fn(); print("ok", fn.__name__)
    print(f"{len(fns)}/{len(fns)} pass")
