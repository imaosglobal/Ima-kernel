"""Guard: Master Context must not silently go stale again.

On 2026-12-28 the document still said Version: 2026-12-17 while the
live product had moved through PRs #258-#283, so external agents read
an 11-day-old state as current. These checks pin the dated current
state section and the honesty markers it must keep.
"""
import re
from pathlib import Path

DOC = Path(__file__).resolve().parents[1] / "docs" / "IMA_MUSE_MASTER_CONTEXT.md"


def _text():
    return DOC.read_text(encoding="utf-8")


def test_version_is_dated_and_not_the_stale_handoff():
    m = re.search(r"^Version: (\d{4}-\d{2}-\d{2})", _text(), re.M)
    assert m, "Version line with an ISO date is required"
    assert m.group(1) >= "2026-12-28"


def test_current_state_section_exists_and_supersedes():
    text = _text()
    assert "## 18. Current state (checked 2026-12-28)" in text
    assert "supersedes state claims" in text


def test_honesty_markers_kept():
    text = _text()
    for marker in (
        "served_version",
        "claim_allowed: false",
        "UNKNOWN",
        "never her",
        "not rigged 3D",
        "zero approval cards",
    ):
        assert marker in text, marker


def test_no_superiority_claim():
    assert "better than every competitor" not in _text().split("## 18.")[1]
