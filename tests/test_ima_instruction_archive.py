import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from ima_instruction_archive import (InstructionArchive, SEED_ARCHIVE,
                                     POTENTIAL_RANGES, instruction_reply)

def test_seed_backfill_integrity():
    assert len(SEED_ARCHIVE.entries) == 22
    assert SEED_ARCHIVE.verify_chain()
    today = SEED_ARCHIVE.by_date("2026-12-22")
    assert len(today) == 8
    assert today[-1]["timestamp_jerusalem"].startswith("2026-12-22T15:11")
    assert all(e["verbatim"] for e in today)
    summaries = [e for e in SEED_ARCHIVE.entries if not e["verbatim"]]
    assert summaries and all(e["source"] == "memory" for e in summaries)
    assert any(not e["time_known"] for e in SEED_ARCHIVE.entries)

def test_append_order_and_tamper():
    a = InstructionArchive()
    a.record("ראשונה", "x"); a.record("שנייה", "y")
    assert [e["id"] for e in a.entries] == ["ima-instr-0001", "ima-instr-0002"]
    assert a.verify_chain()
    a.entries[0]["text"] = "שונה"
    assert not a.verify_chain()

def test_secret_private_rejected():
    a = InstructionArchive()
    assert a.record("api_key=abc123", "x")["excluded"]
    assert a.record("הסיסמה שלי היא 1234", "x")["excluded"]
    assert a.entries == [] and len(a.exclusions) == 2

def test_supersede_and_query():
    a = InstructionArchive()
    old = a.record("ישנה", "shop")
    new = a.record("חדשה", "shop", supersedes=old["id"])
    assert a.entries[0]["superseded_by"] == new["id"]
    assert a.latest()["id"] == new["id"]
    assert len(a.by_domain("shop")) == 2
    assert a.by_domain("none") == []

def test_sync_fields_and_export():
    e = SEED_ARCHIVE.latest()
    assert all(e["sync"].values()) and e["timeline_link"]
    assert "ima-instr-0022" in SEED_ARCHIVE.export()

def test_brain_answer_he_en():
    he = instruction_reply("מה ההוראה האחרונה של אורי?", "he")
    en = instruction_reply("what is the latest instruction?", "en")
    assert "15:11" in he and "ארכיון" in he
    assert "15:11" in en and "archive" in en
    assert instruction_reply("מה נשמע?", "he") is None

def test_potential_ranges_complete():
    assert len(POTENTIAL_RANGES) == 12
    for r in ("languages-all", "devices-futures-space", "profit-shared",
              "person-family-children-elders", "science-hypothesis"):
        assert r in POTENTIAL_RANGES

if __name__ == "__main__":
    for name, fn in sorted(globals().items()):
        if name.startswith("test_"):
            fn(); print("ok", name)
    print("ALL PASS")
