import importlib.util
import pathlib

_PATH = pathlib.Path(__file__).resolve().parents[1] / "tools" / "ima-metrics.py"
_spec = importlib.util.spec_from_file_location("ima_metrics", _PATH)
ima_metrics = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(ima_metrics)


def fake_fetch(url):
    if url.endswith("/contributors?per_page=100&anon=false"):
        return [{"login": "a"}, {"login": "b"}]
    if "/releases" in url:
        return []
    if "/pulls" in url:
        return [{"number": 1}]
    return {"stargazers_count": 3, "forks_count": 2, "open_issues_count": 9,
            "subscribers_count": 1, "size": 10, "default_branch": "main",
            "pushed_at": "2026-12-19T00:00:00Z"}


def test_snapshot_counts_and_unknowns():
    snap = ima_metrics.snapshot(fetch=fake_fetch)
    assert snap["github"]["stars"] == 3
    assert snap["github"]["contributors_first_page"] == 2
    assert snap["github"]["traffic_views_14d"] is None  # unknown, not zero
    assert snap["outside_github"]["users"] is None
    assert snap["claim_allowed"] is False


def test_failed_endpoint_is_null_with_error():
    def broken(url):
        raise OSError("down")
    snap = ima_metrics.snapshot(fetch=broken)
    assert snap["github"]["stars"] is None
    assert "repo" in snap["errors"]


def test_rate_limit_is_hard_stop():
    def limited(url):
        raise ima_metrics.RateLimited("429")
    try:
        ima_metrics.snapshot(fetch=limited)
    except ima_metrics.RateLimited:
        pass
    else:
        raise AssertionError("429 must propagate, never be swallowed")
