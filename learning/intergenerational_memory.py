"""IMA Living Memory — provenance-aware intergenerational knowledge.

Standard-library only. Storage/contract layer: does not promote claims to
truth, never publishes personal memory, honors consent revocation/deletion,
and gates minors. Personal records must never land in a git repo tree.
"""
from __future__ import annotations

from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
from hashlib import sha256
import json
import os
from pathlib import Path
import re
from typing import Any, Iterable, Optional
from uuid import uuid4

DEFAULT_PATH = Path(os.environ.get("IMA_LIVING_MEMORY_PATH", Path.home() / ".ima" / "living_memory.jsonl"))
SCHEMA_VERSION = "1.1.0"
SCOPES = {"private", "personal", "shared", "intergenerational", "restricted"}
PUBLISHABLE_SCOPES = {"shared", "intergenerational"}
KINDS = {"experience", "observation", "claim", "evidence", "knowledge", "lesson", "teaching", "revision"}
EVIDENCE_STATES = {"unknown", "observed", "supported", "tested", "validated", "disputed", "superseded"}
STATUSES = {"observed", "validated", "published", "taught", "revised", "revoked", "superseded"}
_SECRET = re.compile(r"(api[_-]?key|password|passwd|secret|bearer\s|private[_-]?key|BEGIN [A-Z ]*PRIVATE KEY|sk-[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{16,})", re.I)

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
    parent_hash: str = ""
    revoked: bool = False
    purged: bool = False

    def seal(self) -> "MemoryRecord":
        payload = asdict(self); payload["content_hash"] = ""
        self.content_hash = content_hash(payload)
        return self

class LivingMemory:
    PUBLIC_STATES = {"validated", "published", "taught"}
    PRIVATE_STATES = {"private", "restricted", "personal"}

    def __init__(self, path: Path | str = DEFAULT_PATH):
        self.path = Path(path).expanduser()

    def _in_repo_tree(self) -> bool:
        p = self.path.resolve() if not self.path.is_absolute() else self.path
        for parent in [p.parent, *p.parents]:
            if (parent / ".git").exists():
                return True
        return False

    def records(self) -> list[MemoryRecord]:
        if not self.path.exists():
            return []
        result = []
        for line in self.path.read_text(encoding="utf-8").splitlines():
            if not line.strip():
                continue
            raw = json.loads(line)
            prov = raw.get("provenance") or {}
            raw["provenance"] = prov if isinstance(prov, Provenance) else Provenance(**{k: prov.get(k) for k in ("source_type","source_id","captured_at","author","context","evidence_refs") if prov.get(k) is not None})
            raw.setdefault("parent_hash", ""); raw.setdefault("revoked", False); raw.setdefault("purged", False)
            result.append(MemoryRecord(**{k: v for k, v in raw.items() if k in MemoryRecord.__dataclass_fields__}))
        return result

    def get(self, record_id: str) -> Optional[MemoryRecord]:
        found = None
        for record in self.records():
            if record.record_id == record_id:
                found = record
            if record.status == "revoked" and record.supersedes == record_id and found is not None:
                found.revoked = True
                if found.permissions.get("scope") in self.PRIVATE_STATES:
                    found.claim = "[purged]"; found.purged = True
        return found

    def _append(self, record: MemoryRecord) -> MemoryRecord:
        existing = self.records()
        record.parent_hash = existing[-1].content_hash if existing else ""
        record.seal()
        self.path.parent.mkdir(parents=True, exist_ok=True)
        with self.path.open("a", encoding="utf-8") as handle:
            handle.write(_canonical_json(asdict(record)) + "\n")
        return record

    def record(self, *, record_id, kind, claim, provenance, evidence_state="unknown",
               confidence=None, permissions=None, lineage=None, status="observed", supersedes=None) -> MemoryRecord:
        if not isinstance(provenance, Provenance) or not provenance.source_id:
            raise ValueError("provenance with source_id is required")
        if not claim.strip():
            raise ValueError("claim is required")
        if _SECRET.search(claim) or _SECRET.search(provenance.context or ""):
            raise ValueError("secrets must not be stored in living memory")
        if kind not in KINDS: raise ValueError(f"invalid kind: {kind}")
        if evidence_state not in EVIDENCE_STATES: raise ValueError(f"invalid evidence_state: {evidence_state}")
        if status not in STATUSES: raise ValueError(f"invalid status: {status}")
        if confidence is not None and not 0 <= confidence <= 1:
            raise ValueError("confidence must be between 0 and 1")
        perms = dict(permissions or {"scope": "private", "consent": False})
        scope = perms.get("scope", "private")
        if scope not in SCOPES: raise ValueError(f"invalid scope: {scope}")
        if perms.get("minor_origin"):
            if not perms.get("guardian_consent"):
                raise ValueError("minor-origin memory requires guardian consent")
            if scope not in ("private", "personal") and not perms.get("adult_reconsent"):
                raise ValueError("minor-origin memory stays personal until adult re-consent")
        if scope in self.PRIVATE_STATES and self._in_repo_tree():
            raise ValueError("personal/private records must not be stored in a git repo tree")
        if any(r.record_id == record_id for r in self.records()):
            raise ValueError(f"duplicate record_id: {record_id}")
        return self._append(MemoryRecord(record_id=record_id, kind=kind, claim=claim,
            provenance=provenance, evidence_state=evidence_state, confidence=confidence,
            permissions=perms, lineage=list(lineage or []), status=status, supersedes=supersedes))

    def revise(self, *, record_id, new_claim, provenance, reason, evidence_state="unknown",
               confidence=None, permissions=None) -> MemoryRecord:
        parent = self.get(record_id)
        if parent is None: raise KeyError(record_id)
        if parent.revoked: raise ValueError("cannot revise a revoked record")
        prov = Provenance(provenance.source_type, provenance.source_id, provenance.captured_at,
                          provenance.author, ((provenance.context + " | ") if provenance.context else "") + "revision_reason=" + reason,
                          list(provenance.evidence_refs))
        return self.record(record_id=f"{record_id}@{uuid4().hex[:12]}", kind=parent.kind,
            claim=new_claim, provenance=prov, evidence_state=evidence_state, confidence=confidence,
            permissions=permissions or parent.permissions,
            lineage=parent.lineage + [parent.record_id], status="revised", supersedes=record_id)

    def revoke(self, record_id: str, *, by: str, reason: str) -> MemoryRecord:
        """Consent revocation / deletion: tombstone blocks publish/teach;
        personal claim is purged from the store file, lineage hash kept."""
        target = self.get(record_id)
        if target is None: raise KeyError(record_id)
        if target.revoked: raise ValueError("already revoked")
        tombstone = self.record(record_id=f"{record_id}#revoked-{uuid4().hex[:12]}", kind="revision",
            claim="[revoked]", provenance=Provenance("revocation", by, context="reason=" + reason,
            evidence_refs=[target.content_hash]),
            permissions={"scope": "private", "consent": False}, lineage=target.lineage + [record_id],
            status="revoked", supersedes=record_id)
        if target.permissions.get("scope") in self.PRIVATE_STATES:
            lines = []
            for line in self.path.read_text(encoding="utf-8").splitlines():
                raw = json.loads(line)
                if raw.get("record_id") == record_id:
                    raw["claim"] = "[purged]"; raw["purged"] = True; raw["revoked"] = True
                    if isinstance(raw.get("provenance"), dict):
                        raw["provenance"]["author"] = None; raw["provenance"]["context"] = None
                lines.append(_canonical_json(raw))
            self.path.write_text("\n".join(lines) + "\n", encoding="utf-8")
        return tombstone

    def verify(self, record: MemoryRecord) -> bool:
        if record.purged:
            return any(r.status == "revoked" and r.supersedes == record.record_id for r in self.records())
        payload = asdict(record); expected = payload["content_hash"]; payload["content_hash"] = ""
        return expected == content_hash(payload)

    def can_publish(self, record: MemoryRecord) -> tuple[bool, str]:
        perms = record.permissions; scope = perms.get("scope")
        if record.revoked or record.status == "revoked": return False, "record is revoked"
        if scope not in PUBLISHABLE_SCOPES: return False, "personal/private memory never publishes"
        if not perms.get("consent") or not perms.get("publish_consent"):
            return False, "explicit consent and publish consent are required"
        if perms.get("minor_origin") and not perms.get("adult_reconsent"):
            return False, "minor-origin memory requires adult re-consent before publication"
        if record.status not in self.PUBLIC_STATES and record.evidence_state != "validated":
            return False, "record is not validated"
        if not record.provenance.source_id: return False, "provenance is missing"
        return True, "publishable"

    def lineage(self, record_id: str) -> list[MemoryRecord]:
        wanted = self.get(record_id)
        if wanted is None: return []
        ids = wanted.lineage + [wanted.record_id]
        return [r for r in (self.get(i) for i in ids) if r is not None]

def verify_store(path: Path | str = DEFAULT_PATH) -> dict[str, Any]:
    memory = LivingMemory(path); records = memory.records()
    invalid = [r.record_id for r in records if not memory.verify(r)]
    chain_ok = all(records[i].parent_hash == (records[i-1].content_hash if i else "") for i in range(len(records)) if records[i].parent_hash or i == 0)
    return {"schema_version": SCHEMA_VERSION, "records": len(records),
            "valid": not invalid and chain_ok, "invalid_records": invalid,
            "hash_chain_ok": chain_ok, "path": str(path)}
