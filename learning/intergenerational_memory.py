"""IMA Living Memory — provenance-aware intergenerational knowledge.

Standard-library only. This module is a storage/contract layer: it does not
promote claims to truth and does not publish private memories without consent.
"""
from __future__ import annotations

from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
from hashlib import sha256
import json
from pathlib import Path
from typing import Any, Iterable, Optional


DEFAULT_PATH = Path("learning/intergenerational_memory.jsonl")
SCHEMA_VERSION = "1.0.0"


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _canonical_json(value: Any) -> str:
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"))


def content_hash(value: Any) -> str:
    return sha256(_canonical_json(value).encode("utf-8")).hexdigest()


@dataclass
class Provenance:
    source_type: str
    source_id: str
    captured_at: str = field(default_factory=_now)
    author: Optional[str] = None
    context: Optional[str] = None
    evidence_refs: list[str] = field(default_factory=list)


@dataclass
class MemoryRecord:
    record_id: str
    kind: str
    claim: str
    provenance: Provenance
    evidence_state: str = "unknown"
    confidence: Optional[float] = None
    permissions: dict[str, Any] = field(default_factory=dict)
    lineage: list[str] = field(default_factory=list)
    status: str = "observed"
    created_at: str = field(default_factory=_now)
    updated_at: str = field(default_factory=_now)
    supersedes: Optional[str] = None
    content_hash: str = ""

    def seal(self) -> "MemoryRecord":
        payload = asdict(self)
        payload["content_hash"] = ""
        self.content_hash = content_hash(payload)
        return self


class LivingMemory:
    """Append-only knowledge lineage with explicit consent and uncertainty."""

    PUBLIC_STATES = {"validated", "published", "taught"}
    PRIVATE_STATES = {"private", "restricted"}

    def __init__(self, path: Path | str = DEFAULT_PATH):
        self.path = Path(path)

    def _append(self, record: MemoryRecord) -> MemoryRecord:
        record.seal()
        self.path.parent.mkdir(parents=True, exist_ok=True)
        with self.path.open("a", encoding="utf-8") as handle:
            handle.write(_canonical_json(asdict(record)) + "\n")
        return record

    def record(
        self,
        *,
        record_id: str,
        kind: str,
        claim: str,
        provenance: Provenance,
        evidence_state: str = "unknown",
        confidence: Optional[float] = None,
        permissions: Optional[dict[str, Any]] = None,
        lineage: Optional[Iterable[str]] = None,
        status: str = "observed",
        supersedes: Optional[str] = None,
    ) -> MemoryRecord:
        if not provenance.source_id:
            raise ValueError("source_id is required")
        if not claim.strip():
            raise ValueError("claim is required")
        if confidence is not None and not 0 <= confidence <= 1:
            raise ValueError("confidence must be between 0 and 1")

        record = MemoryRecord(
            record_id=record_id,
            kind=kind,
            claim=claim,
            provenance=provenance,
            evidence_state=evidence_state,
            confidence=confidence,
            permissions=permissions or {"scope": "private", "consent": False},
            lineage=list(lineage or []),
            status=status,
            supersedes=supersedes,
        )
        return self._append(record)

    def revise(
        self,
        *,
        record_id: str,
        new_claim: str,
        provenance: Provenance,
        reason: str,
        evidence_state: str = "unknown",
        confidence: Optional[float] = None,
        permissions: Optional[dict[str, Any]] = None,
    ) -> MemoryRecord:
        parent = self.get(record_id)
        if parent is None:
            raise KeyError(record_id)
        lineage = parent.lineage + [parent.record_id]
        revision = self.record(
            record_id=f"{record_id}@{len(lineage) + 1}",
            kind=parent.kind,
            claim=new_claim,
            provenance=provenance,
            evidence_state=evidence_state,
            confidence=confidence,
            permissions=permissions or parent.permissions,
            lineage=lineage,
            status="revised",
            supersedes=record_id,
        )
        revision.provenance.context = (
            (revision.provenance.context + " | " if revision.provenance.context else "")
            + "revision_reason=" + reason
        )
        # Re-seal after the reason was attached.
        self._rewrite_last(revision)
        return revision

    def _rewrite_last(self, record: MemoryRecord) -> None:
        lines = self.path.read_text(encoding="utf-8").splitlines()
        record.seal()
        lines[-1] = _canonical_json(asdict(record))
        self.path.write_text("\n".join(lines) + "\n", encoding="utf-8")

    def records(self) -> list[MemoryRecord]:
        if not self.path.exists():
            return []
        result = []
        for line in self.path.read_text(encoding="utf-8").splitlines():
            if not line.strip():
                continue
            raw = json.loads(line)
            result.append(MemoryRecord(**raw))
        return result

    def get(self, record_id: str) -> Optional[MemoryRecord]:
        for record in reversed(self.records()):
            if record.record_id == record_id:
                return record
        return None

    def verify(self, record: MemoryRecord) -> bool:
        expected = record.content_hash
        payload = asdict(record)
        payload["content_hash"] = ""
        return expected == content_hash(payload)

    def can_publish(self, record: MemoryRecord) -> tuple[bool, str]:
        scope = record.permissions.get("scope")
        consent = bool(record.permissions.get("consent"))
        if scope in self.PRIVATE_STATES or not consent:
            return False, "explicit consent is required before publication"
        if record.status not in self.PUBLIC_STATES and record.evidence_state != "validated":
            return False, "record is not validated"
        if not record.provenance.source_id:
            return False, "provenance is missing"
        return True, "publishable"

    def lineage(self, record_id: str) -> list[MemoryRecord]:
        wanted = self.get(record_id)
        if wanted is None:
            return []
        ids = wanted.lineage + [wanted.record_id]
        index = {item.record_id: item for item in self.records()}
        return [index[item] for item in ids if item in index]


def verify_store(path: Path | str = DEFAULT_PATH) -> dict[str, Any]:
    memory = LivingMemory(path)
    records = memory.records()
    invalid = [item.record_id for item in records if not memory.verify(item)]
    return {
        "schema_version": SCHEMA_VERSION,
        "records": len(records),
        "valid": not invalid,
        "invalid_records": invalid,
        "path": str(path),
    }
