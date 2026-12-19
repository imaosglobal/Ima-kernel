"""Tests for ima_memory_portability (absorption 2026-12-19)."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from ima_memory_portability import (  # noqa: E402
    approve_items, bundle_to_pending, export_bundle, item_id,
    merge_items, parse_pasted_summary, render_paste_export,
    validate_bundle,
)

PASTE = """# What I remember about you
- Favorite color is blue
- Lives in Tel Aviv
1. Favorite color is blue
- api_key=should-never-be-stored

```json
- Works on IMA
"""


def test_parse_dedupes_and_rejects_secrets():
    parsed = parse_pasted_summary(PASTE, source="chatgpt")
    texts = [i["text"] for i in parsed["items"]]
    assert texts == ["Favorite color is blue", "Lives in Tel Aviv",
                     "Works on IMA"]
    assert parsed["rejected_secret_lines"] == 1
    assert all(i["status"] == "pending_review" for i in parsed["items"])
    assert all(i["provenance"]["source"] == "chatgpt"
               for i in parsed["items"])


def test_nothing_becomes_memory_without_approval():
    parsed = parse_pasted_summary(PASTE, source="claude")
    result = approve_items(parsed, [])
    assert result["accepted"] == []
    assert len(result["still_pending_ids"]) == 3


def test_tombstone_blocks_resurrection_unless_explicit():
    parsed = parse_pasted_summary("- Favorite color is blue",
                                  source="gemini")
    iid = item_id("Favorite color is blue")
    blocked = approve_items(parsed, [iid], tombstone_hashes=[iid])
    assert blocked["accepted"] == []
    assert blocked["refused_tombstone_ids"] == [iid]
    allowed = approve_items(parsed, [iid], tombstone_hashes=[iid],
                            allow_resurrect=True)
    assert len(allowed["accepted"]) == 1


def _approved():
    parsed = parse_pasted_summary(PASTE, source="chatgpt")
    ids = [i["id"] for i in parsed["items"][:2]]
    return approve_items(parsed, ids)["accepted"], parsed["items"]


def test_export_bundle_only_approved_and_checksummed():
    accepted, all_items = _approved()
    bundle = export_bundle(all_items[:2] + [accepted[0]],
                           subject_hash="abc123")
    # pending items withheld, approved exported
    bundle2 = export_bundle(accepted + [all_items[2]],
                            subject_hash="abc123")
    assert bundle2["counts"] == {"approved": 2, "withheld_pending": 1}
    assert validate_bundle(bundle2)["valid"] is True
    tampered = {**bundle2, "items": bundle2["items"][:1]}
    assert validate_bundle(tampered)["valid"] is False
    assert bundle["schema"] == "IMA-PORTABLE-MEMORY-1.0"


def test_bundle_round_trip_still_needs_review():
    accepted, _ = _approved()
    bundle = export_bundle(accepted, subject_hash="abc123")
    pending = bundle_to_pending(bundle)
    assert all(i["status"] == "pending_review" for i in pending["items"])
    assert [i["text"] for i in pending["items"]] == \
        [i["text"] for i in accepted]


def test_paste_export_is_importable_elsewhere():
    accepted, _ = _approved()
    text = render_paste_export(accepted)
    assert "- Favorite color is blue" in text
    reparsed = parse_pasted_summary(text, source="ima")
    # header line parses as an item too; the facts survive the round trip
    assert "Favorite color is blue" in [i["text"]
                                        for i in reparsed["items"]]


def test_merge_dedupes_by_content():
    accepted, _ = _approved()
    merged = merge_items(accepted, accepted)
    assert merged["added"] == 0
    assert merged["duplicates_skipped"] == len(accepted)
