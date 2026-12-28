"""Universal knowledge runtime: normalize, gate, and audit knowledge inputs.

This layer does not copy protected works by default. It records discoverable
metadata, provenance, rights, verification state, and lawful-use boundaries.
It is intentionally model/provider agnostic.
"""

from __future__ import annotations

import hashlib
import time
from typing import Any, Dict, Iterable, List


MEDIA_TYPES = {
    "text", "book", "article", "poetry", "lyrics", "audio", "music",
    "video", "film", "image", "art", "dataset", "paper", "software",
    "web", "interactive", "podcast", "lecture", "other",
}

TRUTH_STATES = {
    "VERIFIED",
    "OBSERVED",
    "IMPLEMENTED",
    "LICENSED",
    "ACCESSIBLE",
    "DISCOVERED",
    "HYPOTHESIS",
    "UNKNOWN",
}

PROTECTED_MEDIA = {"book", "article", "poetry", "lyrics", "audio", "video", "film"}


def _fingerprint(record: Dict[str, Any]) -> str:
    stable = "|".join(
        str(record.get(k, "")).strip().lower()
        for k in ("creator", "title", "url", "stable_id", "media_type")
    )
    return hashlib.sha256(stable.encode("utf-8")).hexdigest()


def normalize_source(record: Dict[str, Any]) -> Dict[str, Any]:
    """Return an auditable source record without ingesting protected expression."""
    if not isinstance(record, dict):
        raise TypeError("knowledge source must be a dict")

    media_type = str(record.get("media_type", "web")).lower()
    if media_type not in MEDIA_TYPES:
        media_type = "other"

    truth_state = str(record.get("truth_state", "DISCOVERED")).upper()
    if truth_state not in TRUTH_STATES:
        truth_state = "UNKNOWN"

    rights = str(record.get("rights", "unknown")).lower()
    allowed_uses = record.get("allowed_uses") or []

    normalized = {
        "creator": record.get("creator"),
        "title": record.get("title"),
        "date": record.get("date"),
        "version": record.get("version"),
        "url": record.get("url"),
        "stable_id": record.get("stable_id"),
        "media_type": media_type,
        "language": record.get("language"),
        "region": record.get("region"),
        "source": record.get("source"),
        "provenance": record.get("provenance") or [],
        "rights": rights,
        "license": record.get("license"),
        "allowed_uses": allowed_uses,
        "truth_state": truth_state,
        "evidence": record.get("evidence") or [],
        "relationships": record.get("relationships") or [],
        "content_available": bool(record.get("content")),
        "content_ingest_allowed": _content_ingest_allowed(
            media_type, rights, allowed_uses
        ),
        "created": record.get("created", time.time()),
    }
    normalized["fingerprint"] = _fingerprint(normalized)
    return normalized


def _content_ingest_allowed(
    media_type: str, rights: str, allowed_uses: Iterable[str]
) -> bool:
    uses = {str(x).lower() for x in allowed_uses}
    if media_type in PROTECTED_MEDIA:
        return rights in {
            "public_domain",
            "open_license",
            "licensed",
            "user_provided",
        } or "ingest" in uses
    return True


def validate_source(record: Dict[str, Any]) -> Dict[str, Any]:
    """Validate metadata/evidence before a source can enter the knowledge graph."""
    normalized = normalize_source(record)
    checks: List[str] = []
    failures: List[str] = []

    if normalized["url"] or normalized["stable_id"]:
        checks.append("source_identifier")
    else:
        failures.append("missing_source_identifier")

    if normalized["provenance"]:
        checks.append("provenance_present")
    else:
        failures.append("missing_provenance")

    if normalized["truth_state"] in {"VERIFIED", "OBSERVED"}:
        if normalized["evidence"]:
            checks.append("evidence_present")
        else:
            failures.append("missing_evidence_for_claimed_truth_state")

    if normalized["media_type"] in PROTECTED_MEDIA:
        if normalized["content_available"] and not normalized["content_ingest_allowed"]:
            failures.append("protected_content_not_authorized_for_ingest")
        else:
            checks.append("rights_gate")

    return {
        "verified": not failures,
        "confidence": 1.0 if not failures else max(0.0, 1.0 - 0.2 * len(failures)),
        "checks": checks,
        "failures": failures,
        "record": normalized,
    }


def prepare_learning_batch(records: Iterable[Dict[str, Any]]) -> Dict[str, Any]:
    """Normalize, validate, and deduplicate a multimodal discovery batch."""
    accepted = []
    rejected = []
    seen = set()

    for raw in records:
        try:
            result = validate_source(raw)
        except (TypeError, ValueError) as exc:
            rejected.append({"record": raw, "failures": [str(exc)]})
            continue

        fingerprint = result["record"]["fingerprint"]
        if fingerprint in seen:
            continue
        seen.add(fingerprint)

        if result["verified"]:
            accepted.append(result["record"])
        else:
            rejected.append(result)

    return {
        "accepted": accepted,
        "rejected": rejected,
        "accepted_count": len(accepted),
        "rejected_count": len(rejected),
        "deduplicated_count": len(seen),
        "generated": time.time(),
    }
