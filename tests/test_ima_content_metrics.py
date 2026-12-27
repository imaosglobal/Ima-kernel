"""Brain-sample transport retry (2026-12-25 Arabic IncompleteRead)."""
import http.client
import importlib.util
import json
import pathlib

_spec = importlib.util.spec_from_file_location(
    "ima_content_metrics",
    pathlib.Path(__file__).resolve().parents[1]
    / "tools" / "ima-content-metrics.py")
mod = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(mod)

AR = ("ar", "مرحبا، كيف حالك؟", r"[\u0600-\u06FF]")


def _ok(answer="مرحبا بك"):
    body = json.dumps({"response": answer,
                       "provider": "ima-native"}).encode()
    return lambda *a, **k: (200, 0.5, body)


def test_recovers_after_transport_drop_and_records_it():
    calls = {"n": 0}
    ok = _ok()

    def flaky(*a, **k):
        calls["n"] += 1
        if calls["n"] == 1:
            raise http.client.IncompleteRead(b"x" * 1197)
        return ok(*a, **k)

    entry = mod.ask_brain("tok", *AR, fetch_fn=flaky, sleep=lambda s: None)
    assert entry["answered"] is True
    assert entry["language_match"] is True
    assert entry["provider"] == "ima-native"
    assert entry["attempts"] == 2
    assert "first_error" in entry
    assert "error" not in entry


def test_persistent_transport_failure_is_not_a_language_failure():
    def dead(*a, **k):
        raise http.client.IncompleteRead(b"x")

    entry = mod.ask_brain("tok", *AR, fetch_fn=dead, sleep=lambda s: None)
    assert entry["answered"] is False
    assert entry["language_match"] is None
    assert entry["attempts"] == 2
    assert entry["error_kind"] == "transport"
    summary = mod.summarize_brain([entry])
    assert summary["brain_answered"] == "0/1"
    assert summary["brain_language_match_answered"] is None


def test_rate_limit_is_hard_stop_never_retried():
    calls = {"n": 0}

    def limited(*a, **k):
        calls["n"] += 1
        raise mod.RateLimited("429")

    try:
        mod.ask_brain("tok", *AR, fetch_fn=limited, sleep=lambda s: None)
        raise AssertionError("RateLimited must propagate")
    except mod.RateLimited:
        pass
    assert calls["n"] == 1


def test_first_try_success_records_one_attempt():
    entry = mod.ask_brain("tok", *AR, fetch_fn=_ok(),
                          sleep=lambda s: None)
    assert entry["attempts"] == 1
    assert "first_error" not in entry


def test_earning_surfaces_are_measured():
    for page in ("/donate-he.html", "/funding.html", "/support.html",
                 "/campaign.html"):
        assert page in mod.PAGES, page
    assert len(mod.PAGES) == len(set(mod.PAGES)), "duplicate page rows"


def test_served_version_is_measured():
    # 2026-12-26: merged code was not served and metrics read all-live.
    assert "/version.json" in mod.PAGES
    assert len(mod.PAGES) == len(set(mod.PAGES)), "duplicate page rows"


def test_parse_served_version_honest_unknown():
    assert mod.parse_served_version(b'{"version": "abc123"}') == "abc123"
    assert mod.parse_served_version(b"not json") is None
    assert mod.parse_served_version(b"{}") is None
    assert mod.parse_served_version(b'{"version": ""}') is None
    assert mod.parse_served_version(b'{"version": 7}') is None


if __name__ == "__main__":
    for name, fn in sorted(list(globals().items())):
        if name.startswith("test_"):
            fn()
            print("ok", name)
