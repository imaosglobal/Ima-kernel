#!/usr/bin/env python3
"""Daily LIVE-001 frontier + regression scan.

Discovers new browser/computer-use/Android/MCP work, checks known LIVE-001
integration surfaces, and records evidence without claiming runtime integration.
"""

from __future__ import annotations

import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "artifacts" / "live001" / "frontier-scan.json"
STATE = ROOT / ".ima" / "live001" / "FRONTIER_STATE.json"

GITHUB_QUERIES = [
    "MCP Android agent browser automation",
    "MCP Apps browser computer use",
    "Android computer use agent MCP",
]
WATCH_URLS = {
    "mcp_apps_blog": "https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/",
    "browser_mcp_changelog": "https://browsermcp.io/changelog",
    "awesome_android_agents": "https://github.com/combined-ai/awesome-android-agents",
    "ima_live_mcp": "https://ima-universal-action-core.onrender.com/mcp",
    "ima_public_origin": "https://imaosglobal.github.io/Ima-kernel/",
}
KNOWN_REGRESSIONS = [
    {
        "id": "chatgpt-inline-ui",
        "target": "MCP App/UI host rendering",
        "status_rule": "host capability must be verified; source code is not runtime proof",
    },
    {
        "id": "android-chromium-tabs",
        "target": "Android Chromium tab control",
        "status_rule": "re-test after browser/extension updates",
    },
    {
        "id": "device-reconnect",
        "target": "Device Bridge reconnect after restart/network change",
        "status_rule": "requires live device evidence",
    },
    {
        "id": "live-browser-actions",
        "target": "navigate/click/type/screenshot/result verification",
        "status_rule": "all four actions plus observed result must work in one session",
    },
    {
        "id": "consent-revoke",
        "target": "user consent and revoke",
        "status_rule": "mutating actions must remain explicitly authorized",
    },
]


def fetch_json(url: str, timeout: int = 15):
    req = urllib.request.Request(url, headers={"User-Agent": "IMA-LIVE-001-frontier/1.0"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.load(r), r.status


def fetch_text(url: str, timeout: int = 15):
    req = urllib.request.Request(url, headers={"User-Agent": "IMA-LIVE-001-frontier/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            data = r.read(300_000).decode("utf-8", "replace")
            return {"status": r.status, "final_url": r.geturl(), "bytes": len(data)}
    except urllib.error.HTTPError as e:
        return {"status": e.code, "final_url": url, "bytes": 0, "http_error": True}
    except Exception as e:
        return {"status": None, "final_url": url, "error": type(e).__name__}


def github_search(query: str):
    url = "https://api.github.com/search/repositories?" + urllib.parse.urlencode({
        "q": query + " pushed:>2026-10-01",
        "sort": "updated",
        "order": "desc",
        "per_page": 10,
    })
    try:
        data, status = fetch_json(url)
        return {
            "query": query,
            "status": status,
            "items": [
                {
                    "full_name": x.get("full_name"),
                    "html_url": x.get("html_url"),
                    "description": x.get("description"),
                    "updated_at": x.get("updated_at"),
                    "stars": x.get("stargazers_count"),
                }
                for x in data.get("items", [])
            ],
        }
    except Exception as e:
        return {"query": query, "status": None, "error": type(e).__name__, "items": []}


def load_previous():
    try:
        return json.loads(STATE.read_text(encoding="utf-8"))
    except Exception:
        return {}


def main():
    now = datetime.now(timezone.utc).replace(microsecond=0).isoformat()
    previous = load_previous()
    discoveries = [github_search(q) for q in GITHUB_QUERIES]
    watches = {name: fetch_text(url) for name, url in WATCH_URLS.items()}

    # Compare repository names with the previous scan so genuinely new candidates
    # are separated from recurring known results.
    old_names = set(previous.get("discovered_repositories", []))
    current_names = {
        item["full_name"]
        for group in discoveries
        for item in group.get("items", [])
        if item.get("full_name")
    }
    new_names = sorted(current_names - old_names)

    result = {
        "schema": "IMA-LIVE-001-FRONTIER-1.0",
        "timestamp": now,
        "truth_rule": "Discovery is not integration. Runtime verification requires live evidence.",
        "discovered_repositories": sorted(current_names),
        "new_repository_candidates": new_names,
        "searches": discoveries,
        "watch_surfaces": watches,
        "known_regressions": KNOWN_REGRESSIONS,
        "live001_direction": [
            "MCP Apps/UI-in-host",
            "persistent live browser control",
            "Android device control without hidden access",
            "consent/revoke",
            "reconnect and session continuity",
            "action result verification",
            "provider-neutral intelligence adapters",
        ],
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    STATE.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    STATE.write_text(json.dumps({
        "timestamp": now,
        "discovered_repositories": sorted(current_names),
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("LIVE001_FRONTIER_SCAN=PASS")
    print(f"LIVE001_NEW_CANDIDATES={len(new_names)}")


if __name__ == "__main__":
    main()
