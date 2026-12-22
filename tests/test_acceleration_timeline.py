"""Completeness checks for docs/IMA_ACCELERATION_TIMELINE.md.

Run: python3 -m pytest tests/test_acceleration_timeline.py
(or plain: python3 tests/test_acceleration_timeline.py)
"""
import pathlib
import re
import sys

DOCS = pathlib.Path(__file__).resolve().parent.parent / "docs"
TIMELINE = (DOCS / "IMA_ACCELERATION_TIMELINE.md").read_text(encoding="utf-8")
ENTRIES = (DOCS / "IMA_EVOLVING_SPEC_TIMELINE_ENTRIES_2026-12-22.md").read_text(
    encoding="utf-8"
)


def test_horizons_present_with_dates():
    for needle in (
        "TODAY — Tuesday 2026-12-22",
        "TOMORROW — Wednesday 2026-12-23",
        "THIS WEEK — by Tuesday 2026-12-29",
    ):
        assert needle in TIMELINE, needle


def test_replaces_30_60_90_but_keeps_cooling():
    assert "replaces the" in TIMELINE and "30/60/90" in TIMELINE
    # The one 60-90 that must survive: RSI core-jump cooling-off.
    assert TIMELINE.count("60–90") >= 3
    assert "14-day" in TIMELINE


def test_today_items():
    for needle in ("#254", "chat-computer", "instruction-archive",
                   "Brain reliability", "ILS", "₪", "Consent measurement"):
        assert needle in TIMELINE, needle


def test_tomorrow_and_week_items():
    for needle in ("Distribution code ready", "Pilot kit ready",
                   "not sent", "Pilot outreach draft",
                   "Shop order path", "Stripe", "Retention measured",
                   "production ledger"):
        assert needle in TIMELINE, needle


def test_every_table_row_has_a_gate():
    rows = [ln for ln in TIMELINE.splitlines()
            if re.match(r"\| [TDW]\d+ \|", ln)]
    assert len(rows) >= 20, len(rows)
    for row in rows:
        cells = [c.strip() for c in row.strip().strip("|").split("|")]
        assert len(cells) == 4, row
        assert cells[3], f"empty Ori-only gate: {row}"


def test_daily_generation_queue_has_30_numbered():
    section = TIMELINE.split("## Daily generation queue")[1].split("## ")[0]
    numbers = [int(m) for m in re.findall(r"^(\d+)\. ", section, re.M)]
    assert numbers == list(range(1, 31)), numbers


def test_honest_boundaries_no_fake_claims():
    for needle in ("no fake checkout", "Affiracle stays closed",
                   "unknown stays null", "not a discovery",
                   "money_moved=false", "NOT verified"):
        assert needle in TIMELINE, needle
    assert "shop is live" not in TIMELINE.lower()
    assert "pilot sent" not in TIMELINE.lower()


def test_evolving_spec_entries_prepared_not_applied():
    assert "Prepared, NOT applied" in ENTRIES
    assert "never overwrite" in ENTRIES
    assert "2026-12-22 — Acceleration" in ENTRIES
    assert "IMA_ACCELERATION_TIMELINE.md" in ENTRIES


if __name__ == "__main__":
    failures = 0
    for name, fn in sorted(globals().items()):
        if name.startswith("test_") and callable(fn):
            try:
                fn()
                print(f"PASS {name}")
            except AssertionError as exc:
                failures += 1
                print(f"FAIL {name}: {exc}")
    sys.exit(1 if failures else 0)
