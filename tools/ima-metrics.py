#!/usr/bin/env python3
"""IMA leadership metrics snapshot — public GitHub API only, no secrets.

Honesty rules (docs/IMA_LEADERSHIP_METRICS.md):
- Unknown stays unknown (null), never estimated or invented.
- No fake/bought engagement, ever. This tool only reads public counts.
- HTTP 429 is a hard stop: raise, do not retry or bypass.
"""
from __future__ import annotations

import argparse
import json
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from typing import Any, Callable

API = "https://api.github.com"
DEFAULT_REPO = "imaosglobal/Ima-kernel"


class RateLimited(RuntimeError):
    """GitHub said stop. Callers must not retry in this run."""


def fetch_json(url: str, timeout: float = 15.0) -> Any:
    req = urllib.request.Request(
        url,
        headers={
            "Accept": "application/vnd.github+json",
            "User-Agent": "ima-metrics/1.0 (public counts only)",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        if exc.code == 429 or (exc.code == 403 and "rate limit" in str(exc).lower()):
            raise RateLimited(f"GitHub rate limit ({exc.code}) for {url}; stopping.") from exc
        raise


def _count(payload: Any) -> int | None:
    return len(payload) if isinstance(payload, list) else None


def snapshot(repo: str = DEFAULT_REPO, fetch: Callable[[str], Any] = fetch_json) -> dict:
    """One honest snapshot. Any endpoint that fails -> null + recorded error."""
    errors: dict[str, str] = {}

    def safe(name: str, url: str) -> Any:
        try:
            return fetch(url)
        except RateLimited:
            raise
        except Exception as exc:  # noqa: BLE001 - recorded, not hidden
            errors[name] = f"{type(exc).__name__}: {exc}"
            return None

    base = f"{API}/repos/{repo}"
    info = safe("repo", base) or {}
    contributors = safe("contributors", f"{base}/contributors?per_page=100&anon=false")
    releases = safe("releases", f"{base}/releases?per_page=100")
    open_prs = safe("open_pull_requests", f"{base}/pulls?state=open&per_page=100")
    # Traffic/clones need push access + auth: deliberately not attempted.
    return {
        "schema": "ima-leadership-metrics/1",
        "repo": repo,
        "captured_at": datetime.now(timezone.utc).isoformat(),
        "source": "GitHub public REST API, unauthenticated, no secrets",
        "github": {
            "stars": info.get("stargazers_count"),
            "forks": info.get("forks_count"),
            "watchers": info.get("subscribers_count"),
            "open_issues_and_prs": info.get("open_issues_count"),
            "open_pull_requests_first_page": _count(open_prs),
            "contributors_first_page": _count(contributors),
            "releases_first_page": _count(releases),
            "size_kb": info.get("size"),
            "default_branch": info.get("default_branch"),
            "pushed_at": info.get("pushed_at"),
            "traffic_views_14d": None,  # requires auth; unknown, not zero
            "traffic_clones_14d": None,
        },
        "outside_github": {
            "users": None,
            "installs": None,
            "embeds_active": None,
            "languages_live": None,
            "retention_d30": None,
            "institutions": None,
            "store_orders": None,
            "community_members": None,
            "note": "No analytics yet. Unknown is reported as unknown, never zero.",
        },
        "errors": errors,
        "claim_allowed": False,
        "claim_note": "Leadership is claimed only from measured, comparable data.",
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", default=DEFAULT_REPO)
    parser.add_argument("--out", help="Write JSON snapshot to this path")
    args = parser.parse_args(argv)
    try:
        data = snapshot(args.repo)
    except RateLimited as exc:
        # Hard stop for this provider: no retry, no bypass. Still leave a
        # dated, honest snapshot (nulls + recorded error) so the day is
        # measured as unknown instead of silently missing or carried over.
        data = {
            "schema": "ima-leadership-metrics/1",
            "repo": args.repo,
            "captured_at": datetime.now(timezone.utc).isoformat(),
            "source": "GitHub public REST API, unauthenticated, no secrets",
            "github": {
                "stars": None, "forks": None, "watchers": None,
                "open_issues_and_prs": None,
                "open_pull_requests_first_page": None,
                "contributors_first_page": None, "releases_first_page": None,
                "size_kb": None, "default_branch": None, "pushed_at": None,
                "traffic_views_14d": None, "traffic_clones_14d": None,
            },
            "outside_github": {
                "users": None, "installs": None, "embeds_active": None,
                "languages_live": None, "retention_d30": None,
                "institutions": None, "store_orders": None,
                "community_members": None,
                "note": "Unknown is reported as unknown, never zero.",
            },
            "errors": {"rate_limit": str(exc)},
            "claim_allowed": False,
            "claim_note": "Rate-limited: today is unknown, not carried over.",
        }
        text = json.dumps(data, ensure_ascii=False, indent=2)
        if args.out:
            with open(args.out, "w", encoding="utf-8") as fh:
                fh.write(text + "\n")
        print(str(exc), file=sys.stderr)
        print(text)
        return 2
    text = json.dumps(data, ensure_ascii=False, indent=2)
    if args.out:
        with open(args.out, "w", encoding="utf-8") as fh:
            fh.write(text + "\n")
    print(text)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
