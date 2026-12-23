import importlib.util, json, pathlib
_P = pathlib.Path(__file__).resolve().parents[1] / "tools" / "ima-metrics.py"
_s = importlib.util.spec_from_file_location("ima_metrics_rl", _P)
mod = importlib.util.module_from_spec(_s); _s.loader.exec_module(mod)

def test_rate_limit_writes_null_snapshot_and_stops(tmp_path, monkeypatch):
    calls = []
    def limited(repo=mod.DEFAULT_REPO):
        calls.append(repo); raise mod.RateLimited("GitHub rate limit (403); stopping.")
    monkeypatch.setattr(mod, "snapshot", limited)
    out = tmp_path / "snap.json"
    assert mod.main(["--out", str(out)]) == 2
    assert len(calls) == 1  # hard stop: exactly one attempt, no retry
    data = json.loads(out.read_text())
    assert data["github"]["stars"] is None
    assert data["github"]["open_issues_and_prs"] is None
    assert "rate_limit" in data["errors"]
    assert data["claim_allowed"] is False
