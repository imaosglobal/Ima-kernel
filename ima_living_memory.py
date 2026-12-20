"""Live wiring for IMA Living Memory (Ori, 2026-12-20).

Order enforced here: gates first (learning.intergenerational_memory),
then brain, then site, then personal -> shared -> intergenerational.
This adapter is NOT a second memory authority: consent status stays with
the existing universal memory consent store; this module only stores
explicit, consent-gated living-memory records with lineage, and retrieves
them for the native brain. Personal records never publish; shared and
intergenerational records are retrievable by others only when
can_publish() passes (validated != publishable).
"""
from __future__ import annotations

import hashlib
import os
import re
from dataclasses import asdict
from pathlib import Path
from uuid import uuid4

from learning.intergenerational_memory import LivingMemory, Provenance

_BASE = Path(os.environ.get("IMA_LIVING_MEMORY_DIR", "/tmp/ima_living_memory"))


def _owner_key(user_id: str) -> str:
    return hashlib.sha256(str(user_id).encode("utf-8")).hexdigest()[:24]


def _store(user_id: str) -> LivingMemory:
    return LivingMemory(_BASE / f"{_owner_key(user_id)}.jsonl")


def _shared_store() -> LivingMemory:
    return LivingMemory(_BASE / "shared.jsonl")


def _tokens(text: str) -> set[str]:
    return {t for t in re.findall(r"[\w\u0590-\u05FF]+", (text or "").lower()) if len(t) > 2}


def remember(user_id, claim, *, consent, scope="personal", kind="claim",
             evidence_state="observed", publish_consent=False,
             minor_origin=False, guardian_consent=False, adult_reconsent=False,
             source="ima-native-brain"):
    """Store one explicit memory. Fails closed without consent."""
    if not consent:
        return None
    if scope not in ("personal", "shared", "intergenerational"):
        raise ValueError("invalid scope")
    store = _store(user_id) if scope == "personal" else _shared_store()
    perms = {"scope": scope, "consent": True, "publish_consent": bool(publish_consent),
             "owner": _owner_key(user_id), "minor_origin": bool(minor_origin),
             "guardian_consent": bool(guardian_consent),
             "adult_reconsent": bool(adult_reconsent)}
    rec = store.record(
        record_id=f"lm-{uuid4().hex[:16]}", kind=kind, claim=str(claim)[:2000],
        provenance=Provenance("conversation", source, author=_owner_key(user_id)),
        evidence_state=evidence_state, permissions=perms)
    return rec


def _active(store, owner=None):
    revoked = {r.supersedes for r in store.records() if r.status == "revoked"}
    out = []
    for r in store.records():
        if r.status == "revoked" or r.record_id in revoked or r.purged:
            continue
        if owner and r.permissions.get("owner") != owner:
            continue
        out.append(r)
    return out


def recall(user_id, query, *, consent, limit=3):
    """Retrieve memories that may influence this person's answer.

    Personal: only with consent, only own records. Shared/intergenerational:
    only records passing can_publish() — validation alone never publishes.
    """
    if not consent:
        return []
    q = _tokens(query)
    hits = []
    for r in _active(_store(user_id), owner=_owner_key(user_id)):
        score = len(q & _tokens(r.claim))
        hits.append((score, r))
    shared = _shared_store()
    for r in _active(shared):
        ok, _ = shared.can_publish(r)
        if ok:
            hits.append((len(q & _tokens(r.claim)), r))
    hits.sort(key=lambda x: x[0], reverse=True)
    return [r for score, r in hits if score > 0][:limit]


def list_records(user_id):
    return _active(_store(user_id), owner=_owner_key(user_id))


def export_records(user_id):
    return [asdict(r) for r in list_records(user_id)]


def revoke(user_id, record_id):
    store = _store(user_id)
    rec = store.get(record_id)
    if rec is None or rec.permissions.get("owner") != _owner_key(user_id):
        raise KeyError(record_id)
    return store.revoke(record_id, by=_owner_key(user_id), reason="user-revocation")


def delete_all(user_id):
    """Real deletion: purge every personal record via tombstone, then
    remove the store file so no claim text remains on disk."""
    store = _store(user_id)
    count = len(list_records(user_id))
    for r in list_records(user_id):
        try:
            store.revoke(r.record_id, by=_owner_key(user_id), reason="user-deletion")
        except Exception:
            pass
    try:
        store.path.unlink(missing_ok=True)
    except Exception:
        pass
    return count
