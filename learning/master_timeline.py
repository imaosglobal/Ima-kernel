"""Canonical temporal context for IMA.

The Master Timeline is the temporal layer shared by IMA's memory, learning,
LIVE-001, product evolution and future planning. It is deliberately small and
append-only: historical facts are not rewritten when the present changes.

Contract:
PAST -> PRESENT -> FUTURE -> GAP -> ACTION -> VERIFY -> LEARN -> NEXT.

This module is usable without a database and therefore also works during
bootstrap/offline operation. Durable integrations may mirror the events later.
"""
from __future__ import annotations

import hashlib
import json
import os
import time
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STORE = ROOT / ".ima" / "timeline" / "MASTER_TIMELINE.jsonl"
SCHEMA_VERSION = "1.0.0"


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _iso(dt: datetime | None = None) -> str:
    return (dt or _now()).isoformat().replace("+00:00", "Z")


def _year() -> int:
    return _now().year


def _safe_json(value):
    if isinstance(value, dict):
        return {str(k): _safe_json(v) for k, v in value.items()}
    if isinstance(value, list):
        return [_safe_json(v) for v in value[:100]]
    if isinstance(value, (str, int, float, bool)) or value is None:
        return value
    return str(value)[:500]


def _load(limit: int = 500):
    if not STORE.exists():
        return []
    rows = []
    try:
        with STORE.open("r", encoding="utf-8") as f:
            for line in f:
                if line.strip():
                    rows.append(json.loads(line))
    except Exception:
        return []
    return rows[-limit:]


def append_event(*, kind: str, source: str, summary: str, happened_at: str | None = None,
                 status: str = "recorded", evidence: dict | None = None,
                 user_id: str | None = None, links: list[str] | None = None):
    event = {
        "schema_version": SCHEMA_VERSION,
        "id": hashlib.sha256(
            f"{time.time_ns()}|{kind}|{source}|{summary}".encode()
        ).hexdigest()[:24],
        "happened_at": happened_at or _iso(),
        "recorded_at": _iso(),
        "year": int((happened_at or _iso())[:4]),
        "kind": str(kind)[:80],
        "source": str(source)[:160],
        "summary": str(summary)[:1000],
        "status": str(status)[:80],
        "evidence": _safe_json(evidence or {}),
        "user_scope": bool(user_id),
        "links": [str(x)[:300] for x in (links or [])[:20]],
    }
    STORE.parent.mkdir(parents=True, exist_ok=True)
    with STORE.open("a", encoding="utf-8") as f:
        f.write(json.dumps(event, ensure_ascii=False, separators=(",", ":")) + "\n")
    return event


def context(*, now: datetime | None = None, horizon_years: int = 5, limit: int = 100):
    now = now or _now()
    current_year = now.year
    events = _load(limit)
    historical = [e for e in events if e.get("year", current_year) < current_year]
    current = [e for e in events if e.get("year") == current_year]
    future = [e for e in events if e.get("year", current_year) > current_year]
    return {
        "schema_version": SCHEMA_VERSION,
        "as_of": _iso(now),
        "current_year": current_year,
        "past": historical[-limit:],
        "present": current[-limit:],
        "future": future[-limit:],
        "planning_horizon": {
            "from_year": current_year,
            "to_year": current_year + max(1, int(horizon_years)),
        },
        "rule": "Use historical evidence, current reality and explicit future uncertainty together. Never present a forecast as a fact.",
    }


def record_live_event(summary: str, *, status: str = "recorded", evidence=None,
                      user_id=None, happened_at=None):
    return append_event(
        kind="LIVE-001",
        source="live_001_timeline",
        summary=summary,
        status=status,
        evidence=evidence,
        user_id=user_id,
        happened_at=happened_at,
    )


def evolution_prompt_context():
    c = context()
    return json.dumps({
        "as_of": c["as_of"],
        "current_year": c["current_year"],
        "past_count": len(c["past"]),
        "present_count": len(c["present"]),
        "future_count": len(c["future"]),
        "planning_horizon": c["planning_horizon"],
        "temporal_rule": c["rule"],
    }, ensure_ascii=False)


if __name__ == "__main__":
    print(json.dumps(context(), ensure_ascii=False, indent=2))
