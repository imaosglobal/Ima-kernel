#!/usr/bin/env python3
"""IMA content metrics — real, dated, public-surface measurements only.

Fills leadership metrics with content that exists today: live pages,
embed, health endpoints, and native-brain answer-language samples.
Unknown stays null. No tracking, no personal data, no fake engagement.
HTTP 429 from any provider is a hard stop for that provider.
"""
from __future__ import annotations

import argparse
import json
import re
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone

SITE = "https://imaosglobal.github.io/Ima-kernel"
API = "https://ima-915m.onrender.com"
# Earning/distribution surfaces are measured too (2026-12-26): donate,
# funding, support and campaign pages were live but invisible to metrics,
# so a dead money page would have read as "all pages live".
# /version.json is measured too (2026-12-27): on 2026-12-26 Pages served
# an old bundle while new code merged elsewhere, and metrics read all-live.
# The served version is now recorded in every snapshot, so merged-but-not-
# served is visible the same day instead of caught by Ori on his phone.
PAGES = ["/", "/partners.html", "/donate-he.html", "/funding.html",
         "/support.html", "/campaign.html", "/embed/ima-embed.js",
         "/llms.txt", "/sitemap.xml", "/manifest.webmanifest",
         "/version.json"]
HEALTH = [f"{API}/health",
          "https://ima-universal-action-core.onrender.com/health",
          "https://ima-browserglass.onrender.com/healthz"]
# (language, message, script regex the answer should contain)
SAMPLES = [
    ("he", "שלום, מה שלומך?", r"[\u0590-\u05FF]"),
    ("en", "Hello, how are you?", r"[A-Za-z]"),
    ("ar", "مرحبا، كيف حالك؟", r"[\u0600-\u06FF]"),
    ("es", "Hola, ¿cómo estás?", r"[A-Za-záéíóúñ]"),
]


class RateLimited(RuntimeError):
    pass


def fetch(url: str, data: bytes | None = None, timeout: float = 30.0,
          headers: dict | None = None):
    req = urllib.request.Request(url, data=data, headers={
        "User-Agent": "ima-content-metrics/1.0 (public surfaces only)",
        "Content-Type": "application/json", **(headers or {})})
    start = time.monotonic()
    for attempt in (1, 2):  # one retry for transient connection drops only
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                body = resp.read()
                return resp.status, round(time.monotonic() - start, 3), body
        except urllib.error.HTTPError as exc:
            if exc.code == 429:
                raise RateLimited(f"429 from {url}; hard stop") from exc
            return exc.code, round(time.monotonic() - start, 3), exc.read()
        except Exception:
            if attempt == 2:
                raise
            # Brief backoff: a cold-starting service can close the first
            # connection and the immediate retry (2026-12-24 es sample).
            time.sleep(1.0)


def summarize_brain(brain: list) -> dict:
    """Separate transport failure from language mismatch.

    A sample that never answered (connection closed, cold start) is not a
    language failure: 2026-12-24 measured 3 answered, 3 matched, 1 transport
    error, which the legacy "3/4" alone misread as a language gap. Legacy
    field kept for snapshot continuity; answered/matched fields are exact.
    """
    answered = [b for b in brain if b.get("answered")]
    matched = sum(1 for b in brain if b.get("language_match"))
    return {
        "brain_answered": f"{len(answered)}/{len(brain)}",
        "brain_language_match": f"{matched}/{len(brain)}",
        "brain_language_match_answered": (
            f"{matched}/{len(answered)}" if answered else None),
    }


def ask_brain(session, lang, message, pattern, fetch_fn=fetch,
              sleep=time.sleep) -> dict:
    """One brain sample, with one recorded retry on transport failure.

    2026-12-25: the Arabic sample died with IncompleteRead after fetch's
    own retry, while he/en/es answered ima-native — a cold-start transport
    drop misread as a missing language. A sample gets one more attempt
    after a short backoff; attempts and any first error stay in the
    snapshot, so recovery is measured, never hidden. HTTP 429 is a hard
    stop and is never retried.
    """
    entry = {"language": lang, "answered": False, "language_match": None,
             "provider": None, "seconds": None, "attempts": 0}
    payload = json.dumps({
        "message": message,
        "personalization": {"language": lang,
                            "source": "ima-content-metrics"},
    }).encode()
    for attempt in (1, 2):
        entry["attempts"] = attempt
        try:
            status, secs, raw = fetch_fn(
                f"{API}/ima-api/chat", payload,
                headers={"Authorization": f"Bearer {session}"})
            data = json.loads(raw)
            ans = data.get("answer")
            answer = str(data.get("response")
                         or (ans.get("response") if isinstance(ans, dict)
                             else ans)
                         or data.get("reply") or data.get("text") or "")
            entry.update(answered=bool(answer), seconds=secs,
                         provider=data.get("provider"),
                         language_match=bool(re.search(pattern, answer)))
            entry.pop("error", None)
            entry.pop("error_kind", None)
            return entry
        except RateLimited:
            raise
        except Exception as exc:  # recorded, not hidden
            if attempt == 1:
                entry["first_error"] = str(exc)
                sleep(2.0)
            else:
                entry["error"] = str(exc)
                entry["error_kind"] = "transport"
    return entry


def parse_served_version(body: bytes) -> str | None:
    """The exact build the public site serves, or None if unreadable.

    Unknown stays unknown: a missing/malformed version.json is recorded
    as null, never guessed from a commit or a merge.
    """
    try:
        version = json.loads(body).get("version")
    except Exception:
        return None
    return version if isinstance(version, str) and version else None


def collect() -> dict:
    pages = {}
    served_version = None
    for path in PAGES:
        try:
            status, secs, body = fetch(SITE + path)
            pages[path] = {"status": status, "seconds": secs,
                           "bytes": len(body)}
            if path == "/version.json" and status == 200:
                served_version = parse_served_version(body)
        except Exception as exc:  # recorded, not hidden
            pages[path] = {"status": None, "error": str(exc)}
    health = {}
    for url in HEALTH:
        try:
            status, secs, _ = fetch(url)
            health[url] = {"status": status, "seconds": secs}
        except Exception as exc:
            health[url] = {"status": None, "error": str(exc)}
    brain = []
    try:
        _, _, raw = fetch(f"{API}/ima-api/session")
        session = json.loads(raw).get("token")
    except Exception:
        session = None
    for lang, message, pattern in SAMPLES:
        if session:
            entry = ask_brain(session, lang, message, pattern)
        else:
            entry = {"language": lang, "answered": False,
                     "language_match": None, "provider": None,
                     "seconds": None, "attempts": 0,
                     "error": "no session", "error_kind": "transport"}
        brain.append(entry)
    live_pages = sum(1 for p in pages.values() if p.get("status") == 200)
    return {
        "schema": "ima-content-metrics/1",
        "captured_at": datetime.now(timezone.utc).isoformat(),
        "source": "public live surfaces only; no tracking, no secrets",
        "content": {
            "pages_checked": len(pages),
            "pages_live_200": live_pages,
            "served_version": served_version,
            "pages": pages,
            "health": health,
            "brain_samples": brain,
            **summarize_brain(brain),
        },
        "outside_unknown": {
            "users": None, "installs": None, "embeds_active": None,
            "retention_d30": None, "store_orders_verified": 0,
            "note": "Unknown is null, never zero or invented.",
        },
        "improvement_loop": [
            "Compare with previous dated snapshot in docs/metrics/.",
            "Pick the largest honest gap (dead page, language mismatch, "
            "slow endpoint, empty metric with a real source available).",
            "Ship one verified slice closing it; re-measure same day.",
            "Never buy/fake engagement; 429 = hard stop for that provider.",
        ],
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out")
    args = parser.parse_args()
    data = collect()
    text = json.dumps(data, ensure_ascii=False, indent=2)
    if args.out:
        with open(args.out, "w", encoding="utf-8") as fh:
            fh.write(text + "\n")
    print(text)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
