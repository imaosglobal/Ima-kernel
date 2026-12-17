"""Portable consent-memory contract for IMA (export / delete / import).

Truth state: IMPLEMENTED (this module + tests), NOT LIVE-VERIFIED and NOT yet
wired into app.py. See docs/IMA_CONSENT_MEMORY.md.

Why this exists (VERIFIED on main 06eaec5):
- app.py already exposes GET/PUT /ima-api/memory/consent,
  GET /ima-api/memory/export and DELETE /ima-api/memory, but they only cover
  ``interaction_memory`` (via .ima/memory/universal_interaction_memory.py).
- The actual chat Q/A rows live in ``public_memory.messages`` (appended when
  consent is GRANTED, read back by recall()). Export omits them and delete
  leaves them behind, so "delete my memory" is currently incomplete.
- Consent is a single global GRANTED/DENIED/UNKNOWN flag: no per-scope
  consent, no portable bundle format, no import validation, and no tombstone
  preventing a deleted record from being resurrected by a later import.

This module is the smallest complete contract closing those gaps without
touching app.py (owned by open PRs #195/#200):

- Consent scopes: ``conversation`` (public_memory.messages) and
  ``interactions`` (interaction_memory). Per-scope rows in a new
  ``memory_consent_scopes`` table; when a scope row is absent we fall back to
  the legacy global ``memory_consent`` row, so existing users keep their
  current effective consent.
- ``export_bundle``: versioned JSON bundle with provenance (source tables,
  counts, export time), the subject's hashed id only (same SHA-256 scheme as
  public_memory._safe_user_id), per-scope consent, and a SHA-256 checksum
  over the canonical JSON of the payload.
- ``delete_scope`` / ``delete_all``: deletes the rows, writes a tombstone
  per deleted record (id + content hash, never the content), and sets that
  scope's consent to DENIED.
- ``validate_bundle`` / ``import_bundle``: strict shape + checksum +
  credential-marker validation; import requires explicit GRANTED consent for
  every scope being imported, skips duplicates, and refuses to resurrect
  tombstoned records unless the caller passes ``allow_resurrect=True``
  (an explicit user decision, never a default).

Stdlib only. The caller supplies the SQLite path (the same file
public_memory uses, env PUBLIC_MEMORY_DB, default .ima/public_memory.sqlite3).
Legacy JSON memory files committed in the repo (unified_memory.json,
.ima_mom_memory.json, ima_memory.json, conversation_memory.json, memory.json)
are founder-era data, NOT per-user runtime memory, and are deliberately out
of scope here; see the doc.
"""
from __future__ import annotations

import hashlib
import json
import sqlite3
import time
import uuid
from datetime import datetime, timezone
from pathlib import Path

SCHEMA = "IMA-CONSENT-MEMORY-BUNDLE-1.0"
SCOPES = ("conversation", "interactions")
CONSENT_STATUSES = {"GRANTED", "DENIED", "UNKNOWN"}
_SCOPE_TABLE = {"conversation": "messages", "interactions": "interaction_memory"}
_SECRET_MARKERS = (
    "begin private key", "bearer ", "authorization:", "api_key=",
    "apikey=", "password=", "passwd=", "secret=",
)


def _utc_now() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def safe_user_id(user_id: str) -> str:
    """Identical to public_memory._safe_user_id so rows line up."""
    return hashlib.sha256(str(user_id or "anonymous").strip().encode()).hexdigest()


def _digest(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def _connect(db_path: str | Path) -> sqlite3.Connection:
    path = Path(db_path)
    path.parent.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(str(path), timeout=10)
    con.execute("PRAGMA journal_mode=WAL")
    return con


def ensure_schema(db_path: str | Path) -> None:
    """Create contract tables; create source tables only if missing, with
    DDL compatible with public_memory.py / universal_interaction_memory.py."""
    with _connect(db_path) as con:
        con.executescript(
            """
            CREATE TABLE IF NOT EXISTS messages (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              user_id TEXT NOT NULL, created_at REAL NOT NULL,
              question TEXT NOT NULL, response TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS interaction_memory (
              id TEXT PRIMARY KEY, user_id TEXT NOT NULL,
              created_at TEXT NOT NULL, source TEXT NOT NULL,
              language TEXT, interface TEXT, participants TEXT,
              consent_status TEXT NOT NULL, original_content TEXT NOT NULL,
              translation_refs TEXT, actions TEXT, outcome TEXT,
              verification TEXT, uncertainty TEXT,
              temporal_class TEXT NOT NULL, evidence_refs TEXT,
              authorized_learning INTEGER NOT NULL DEFAULT 0,
              content_hash TEXT);
            CREATE TABLE IF NOT EXISTS memory_consent (
              user_id TEXT PRIMARY KEY, status TEXT NOT NULL,
              updated_at TEXT NOT NULL, source TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS memory_consent_scopes (
              user_id TEXT NOT NULL, scope TEXT NOT NULL,
              status TEXT NOT NULL, updated_at TEXT NOT NULL,
              source TEXT NOT NULL, PRIMARY KEY (user_id, scope));
            CREATE TABLE IF NOT EXISTS memory_tombstones (
              id TEXT PRIMARY KEY, user_id TEXT NOT NULL,
              scope TEXT NOT NULL, record_id TEXT, content_hash TEXT,
              deleted_at TEXT NOT NULL, reason TEXT NOT NULL);
            CREATE INDEX IF NOT EXISTS idx_tombstones_user
              ON memory_tombstones(user_id, scope);
            """
        )


def _check_scope(scope: str) -> str:
    if scope not in SCOPES:
        raise ValueError(f"unknown consent scope: {scope!r} (expected one of {SCOPES})")
    return scope


# ---------------------------------------------------------------- consent

def get_consent(db_path, user_id: str, scope: str | None = None) -> dict:
    """Per-scope consent; falls back to the legacy global row when a scope
    has no explicit row yet (source reported as 'legacy-global')."""
    ensure_schema(db_path)
    uid = safe_user_id(user_id)
    scopes = [_check_scope(scope)] if scope else list(SCOPES)
    out = {}
    with _connect(db_path) as con:
        legacy = con.execute(
            "SELECT status, updated_at, source FROM memory_consent WHERE user_id=?",
            (uid,),
        ).fetchone()
        for s in scopes:
            row = con.execute(
                "SELECT status, updated_at, source FROM memory_consent_scopes "
                "WHERE user_id=? AND scope=?", (uid, s),
            ).fetchone()
            if row:
                out[s] = {"status": row[0], "updated_at": row[1], "source": row[2]}
            elif legacy:
                out[s] = {"status": legacy[0], "updated_at": legacy[1],
                          "source": "legacy-global"}
            else:
                out[s] = {"status": "UNKNOWN", "updated_at": None, "source": None}
    return out[scopes[0]] if scope else out


def set_consent(db_path, user_id: str, scope: str, status: str,
                source: str = "user") -> dict:
    _check_scope(scope)
    if status not in CONSENT_STATUSES:
        raise ValueError("invalid consent status")
    ensure_schema(db_path)
    uid, ts = safe_user_id(user_id), _utc_now()
    with _connect(db_path) as con:
        con.execute(
            "INSERT INTO memory_consent_scopes(user_id,scope,status,updated_at,source) "
            "VALUES(?,?,?,?,?) ON CONFLICT(user_id,scope) DO UPDATE SET "
            "status=excluded.status, updated_at=excluded.updated_at, source=excluded.source",
            (uid, scope, status, ts, source),
        )
    return {"scope": scope, "status": status, "updated_at": ts, "source": source}


# ---------------------------------------------------------------- export

def _export_scope(con, uid: str, scope: str) -> list[dict]:
    if scope == "conversation":
        rows = con.execute(
            "SELECT id, created_at, question, response FROM messages "
            "WHERE user_id=? ORDER BY id ASC", (uid,),
        ).fetchall()
        return [{"id": f"msg-{r[0]}", "created_at": r[1], "question": r[2],
                 "response": r[3],
                 "content_hash": _digest(r[2] + "\n" + r[3])} for r in rows]
    rows = con.execute(
        "SELECT id, created_at, source, language, interface, participants, "
        "consent_status, original_content, translation_refs, actions, outcome, "
        "verification, uncertainty, temporal_class, evidence_refs, "
        "authorized_learning, content_hash FROM interaction_memory "
        "WHERE user_id=? ORDER BY created_at ASC", (uid,),
    ).fetchall()
    keys = ["id", "created_at", "source", "language", "interface", "participants",
            "consent", "content", "translation_refs", "actions", "outcome",
            "verification", "uncertainty", "temporal_class", "evidence_refs",
            "authorized_learning", "content_hash"]
    out = []
    for row in rows:
        vals = list(row)
        for i in (5, 8, 9, 14):
            vals[i] = json.loads(vals[i] or "[]")
        vals[15] = bool(vals[15])
        vals[16] = vals[16] or _digest(vals[7])
        out.append(dict(zip(keys, vals)))
    return out


def _canonical(payload: dict) -> str:
    return json.dumps(payload, ensure_ascii=False, sort_keys=True,
                      separators=(",", ":"))


def export_bundle(db_path, user_id: str, scopes=None) -> dict:
    """Portable, checksummed JSON bundle. Export is a user right and does
    not require GRANTED consent (you may export in order to leave)."""
    ensure_schema(db_path)
    uid = safe_user_id(user_id)
    chosen = [_check_scope(s) for s in scopes] if scopes else list(SCOPES)
    with _connect(db_path) as con:
        records = {s: _export_scope(con, uid, s) for s in chosen}
    payload = {
        "schema": SCHEMA,
        "exported_at": _utc_now(),
        "subject": {"user_id_hash": uid},
        "consent": get_consent(db_path, user_id),
        "records": records,
        "provenance": {
            "source_tables": {s: _SCOPE_TABLE[s] for s in chosen},
            "counts": {s: len(records[s]) for s in chosen},
            "exporter": "ima_memory_consent.export_bundle",
            "note": "Legacy repo JSON memory files are not per-user runtime "
                    "memory and are not included.",
        },
    }
    return {**payload, "checksum": _digest(_canonical(payload))}


# ---------------------------------------------------------------- delete

def delete_scope(db_path, user_id: str, scope: str,
                 reason: str = "user-delete") -> dict:
    """Delete one scope's rows, tombstone each record, deny that scope."""
    _check_scope(scope)
    ensure_schema(db_path)
    uid, ts = safe_user_id(user_id), _utc_now()
    with _connect(db_path) as con:
        records = _export_scope(con, uid, scope)
        for rec in records:
            con.execute(
                "INSERT INTO memory_tombstones(id,user_id,scope,record_id,"
                "content_hash,deleted_at,reason) VALUES(?,?,?,?,?,?,?)",
                (str(uuid.uuid4()), uid, scope, rec["id"],
                 rec.get("content_hash"), ts, reason),
            )
        cur = con.execute(
            f"DELETE FROM {_SCOPE_TABLE[scope]} WHERE user_id=?", (uid,))
        deleted = cur.rowcount
    consent = set_consent(db_path, user_id, scope, "DENIED",
                          source="delete-scope")
    return {"scope": scope, "deleted": deleted,
            "tombstones": len(records), "consent": consent}


def delete_all(db_path, user_id: str, reason: str = "user-delete-all") -> dict:
    results = {s: delete_scope(db_path, user_id, s, reason=reason) for s in SCOPES}
    return {"deleted": sum(r["deleted"] for r in results.values()),
            "scopes": results}


def tombstones(db_path, user_id: str) -> list[dict]:
    ensure_schema(db_path)
    with _connect(db_path) as con:
        rows = con.execute(
            "SELECT scope, record_id, content_hash, deleted_at, reason "
            "FROM memory_tombstones WHERE user_id=? ORDER BY deleted_at ASC",
            (safe_user_id(user_id),),
        ).fetchall()
    return [{"scope": r[0], "record_id": r[1], "content_hash": r[2],
             "deleted_at": r[3], "reason": r[4]} for r in rows]


# ---------------------------------------------------------------- import

def _contains_secret(text: str) -> bool:
    lower = (text or "").lower()
    return any(marker in lower for marker in _SECRET_MARKERS)


def validate_bundle(bundle) -> list[str]:
    """Return a list of validation errors; empty means importable shape."""
    errors: list[str] = []
    if not isinstance(bundle, dict):
        return ["bundle must be a JSON object"]
    if bundle.get("schema") != SCHEMA:
        errors.append(f"schema must be {SCHEMA}")
    checksum = bundle.get("checksum")
    payload = {k: v for k, v in bundle.items() if k != "checksum"}
    if not checksum or checksum != _digest(_canonical(payload)):
        errors.append("checksum mismatch (bundle corrupted or tampered)")
    records = bundle.get("records")
    if not isinstance(records, dict) or not records:
        errors.append("records must be a non-empty object keyed by scope")
        return errors
    for scope, rows in records.items():
        if scope not in SCOPES:
            errors.append(f"unknown scope: {scope}")
            continue
        if not isinstance(rows, list):
            errors.append(f"records.{scope} must be a list")
            continue
        for i, rec in enumerate(rows):
            if not isinstance(rec, dict) or not rec.get("id"):
                errors.append(f"records.{scope}[{i}] missing id")
                continue
            if scope == "conversation":
                if not isinstance(rec.get("question"), str) or \
                        not isinstance(rec.get("response"), str):
                    errors.append(f"records.{scope}[{i}] needs question/response strings")
                elif _contains_secret(rec["question"] + rec["response"]):
                    errors.append(f"records.{scope}[{i}] contains credential-like content")
            else:
                if not isinstance(rec.get("content"), str) or not rec["content"]:
                    errors.append(f"records.{scope}[{i}] needs non-empty content")
                elif _contains_secret(rec["content"]):
                    errors.append(f"records.{scope}[{i}] contains credential-like content")
                if rec.get("consent") not in CONSENT_STATUSES:
                    errors.append(f"records.{scope}[{i}] has invalid consent value")
    return errors


def import_bundle(db_path, user_id: str, bundle: dict,
                  allow_resurrect: bool = False) -> dict:
    """Import a validated bundle into this user's memory.

    Requires explicit GRANTED consent for every scope present in the bundle
    (set it first via set_consent — importing is never implicit consent).
    Duplicates (same content hash already stored) and tombstoned records
    are skipped and reported, never silently merged.
    """
    errors = validate_bundle(bundle)
    if errors:
        raise ValueError("invalid bundle: " + "; ".join(errors))
    ensure_schema(db_path)
    uid = safe_user_id(user_id)
    consent = get_consent(db_path, user_id)
    for scope in bundle["records"]:
        if consent[scope]["status"] != "GRANTED":
            raise ValueError(
                f"import requires explicit GRANTED consent for scope {scope!r}")
    report = {"imported": {}, "skipped_duplicate": {}, "skipped_tombstoned": {}}
    with _connect(db_path) as con:
        dead = {(r[0], r[1]) for r in con.execute(
            "SELECT scope, content_hash FROM memory_tombstones WHERE user_id=?",
            (uid,)).fetchall()}
        for scope, rows in bundle["records"].items():
            existing = {r["content_hash"] for r in _export_scope(con, uid, scope)}
            imported = dup = tomb = 0
            for rec in rows:
                chash = rec.get("content_hash") or _digest(
                    rec.get("content") or (rec["question"] + "\n" + rec["response"]))
                if (scope, chash) in dead and not allow_resurrect:
                    tomb += 1
                    continue
                if chash in existing:
                    dup += 1
                    continue
                if scope == "conversation":
                    con.execute(
                        "INSERT INTO messages(user_id,created_at,question,response) "
                        "VALUES(?,?,?,?)",
                        (uid, float(rec.get("created_at") or time.time()),
                         rec["question"], rec["response"]))
                else:
                    # id is a global PK: importing another account's bundle
                    # must not collide (or silently drop) — mint a fresh id,
                    # identity is carried by the content hash.
                    new_id = rec["id"]
                    if con.execute("SELECT 1 FROM interaction_memory WHERE id=?",
                                   (new_id,)).fetchone():
                        new_id = str(uuid.uuid4())
                    cur = con.execute(
                        "INSERT OR IGNORE INTO interaction_memory(id,user_id,"
                        "created_at,source,language,interface,participants,"
                        "consent_status,original_content,translation_refs,actions,"
                        "outcome,verification,uncertainty,temporal_class,"
                        "evidence_refs,authorized_learning,content_hash) "
                        "VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                        (new_id, uid, rec.get("created_at") or _utc_now(),
                         rec.get("source") or "import", rec.get("language"),
                         rec.get("interface"),
                         json.dumps(rec.get("participants") or [], ensure_ascii=False),
                         "GRANTED", rec["content"],
                         json.dumps(rec.get("translation_refs") or [], ensure_ascii=False),
                         json.dumps(rec.get("actions") or [], ensure_ascii=False),
                         rec.get("outcome"), rec.get("verification"),
                         rec.get("uncertainty"),
                         rec.get("temporal_class") or "PRESENT",
                         json.dumps(rec.get("evidence_refs") or [], ensure_ascii=False),
                         int(bool(rec.get("authorized_learning"))), chash))
                existing.add(chash)
                imported += 1
            report["imported"][scope] = imported
            report["skipped_duplicate"][scope] = dup
            report["skipped_tombstoned"][scope] = tomb
    return report
