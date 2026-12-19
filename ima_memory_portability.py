"""Cross-assistant memory portability for IMA (import AND export).

Truth state: IMPLEMENTED (this module + tests), NOT LIVE-VERIFIED and NOT
yet wired into app.py / the site UI. See docs/IMA_MEMORY_PORTABILITY.md.

Why this exists (capability absorption scan 2026-12-19, memory_and_identity):
- Claude (since ~2026-03) and Gemini (since 2026-03-26) import memory from
  rival assistants by prompt-and-paste (Gemini also takes chat-history ZIPs
  up to 5 GB). ChatGPT documents no memory import.
- None of the large providers exports memory as a structured file another
  assistant can read: what moves out is a pasted summary or a chat ZIP, and
  dates, provenance and links between facts are lost.
- Open proposals exist (Portable Memory .mem bundles, PAM v1.0) but no
  standards body has adopted one and no large provider reads them.

IMA-native mechanism — the user's memory belongs to the user, both ways:
1. ``parse_pasted_summary``: accept the same paste format Claude/Gemini
   import uses, but every parsed item lands as ``pending_review`` with
   provenance (source assistant, import time). Nothing becomes IMA memory
   until the user approves item by item (``approve_items``).
2. ``export_bundle``: structured, checksummed JSON another tool can read —
   the export direction the large providers do not offer.
3. ``render_paste_export``: the same items as paste-ready text, so a user
   leaving IMA can carry memory into Claude/Gemini import today.
4. Tombstone hashes are honoured on import: a deleted memory is not
   resurrected by re-importing an old summary, unless the user explicitly
   passes ``allow_resurrect=True``.
5. Credential-looking lines are rejected at parse time, never stored.

Stdlib only. This module stores nothing itself; callers persist approved
items through the existing consent-memory contract
(ima_memory_consent.py), which owns consent scopes and tombstones.
"""
from __future__ import annotations

import hashlib
import json
import re
from datetime import datetime, timezone

SCHEMA = "IMA-PORTABLE-MEMORY-1.0"
KINDS = ("fact", "preference", "relationship", "goal", "project",
         "instruction", "context")
_SECRET_MARKERS = (
    "begin private key", "bearer ", "authorization:", "api_key=",
    "apikey=", "password=", "passwd=", "secret=", "sk-",
)
_BULLET = re.compile(r"^\s*(?:[-*•·]|\d+[.)])\s+")
_HEADING = re.compile(r"^\s*#{1,6}\s+")
_FENCE = re.compile(r"^\s*```")


def _utc_now() -> str:
    return (datetime.now(timezone.utc).replace(microsecond=0)
            .isoformat().replace("+00:00", "Z"))


def _normalize(text: str) -> str:
    return re.sub(r"\s+", " ", text.strip().lower()).strip(" .")


def item_id(text: str) -> str:
    """Stable id from normalized content, so the same fact imported twice
    (or exported and re-imported) deduplicates instead of duplicating."""
    return hashlib.sha256(_normalize(text).encode("utf-8")).hexdigest()[:32]


def _looks_secret(text: str) -> bool:
    low = text.lower()
    return any(m in low for m in _SECRET_MARKERS)


def parse_pasted_summary(text: str, *, source: str) -> dict:
    """Parse a memory summary pasted from another assistant.

    Accepts bullet/numbered lines and plain lines; skips headings, code
    fences and blank lines. Returns pending-review items plus rejected
    lines (credential-looking) — rejected content is reported by count
    and reason only, never echoed back.
    """
    items, seen, rejected = [], set(), 0
    for raw in (text or "").splitlines():
        line = _BULLET.sub("", raw).strip()
        if not line or _HEADING.match(raw) or _FENCE.match(raw):
            continue
        if _looks_secret(line):
            rejected += 1
            continue
        iid = item_id(line)
        if iid in seen:
            continue
        seen.add(iid)
        items.append({
            "id": iid,
            "text": line,
            "kind": "fact",
            "status": "pending_review",
            "provenance": {"source": source, "via": "paste_import",
                           "imported_at": _utc_now()},
        })
    return {"items": items, "rejected_secret_lines": rejected,
            "source": source, "truth_state": "PENDING_USER_REVIEW"}


def approve_items(parsed: dict, approved_ids, *,
                  tombstone_hashes=(), allow_resurrect: bool = False) -> dict:
    """Only explicitly approved ids become memory. Tombstoned content
    (previously deleted by the user) is refused unless the user makes an
    explicit resurrect decision."""
    approved = set(approved_ids or ())
    tomb = set(tombstone_hashes or ())
    accepted, refused_tombstone, still_pending = [], [], []
    for item in parsed.get("items", []):
        if item["id"] not in approved:
            still_pending.append(item["id"])
        elif item["id"] in tomb and not allow_resurrect:
            refused_tombstone.append(item["id"])
        else:
            accepted.append({**item, "status": "approved"})
    return {"accepted": accepted,
            "refused_tombstone_ids": refused_tombstone,
            "still_pending_ids": still_pending}


def _checksum(payload: dict) -> str:
    canonical = json.dumps(payload, ensure_ascii=False, sort_keys=True)
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def export_bundle(items, *, subject_hash: str) -> dict:
    """Structured export another assistant/tool can read. Only approved
    items leave; pending-review items are never exported as memory."""
    approved = [i for i in items if i.get("status") == "approved"]
    payload = {
        "schema": SCHEMA,
        "exported_at": _utc_now(),
        "subject_hash": subject_hash,
        "items": [{"id": i["id"], "text": i["text"],
                   "kind": i.get("kind", "fact"),
                   "provenance": i.get("provenance", {})}
                  for i in approved],
        "counts": {"approved": len(approved),
                   "withheld_pending": len(items) - len(approved)},
    }
    return {**payload, "checksum": _checksum(payload)}


def validate_bundle(bundle: dict) -> dict:
    if not isinstance(bundle, dict) or bundle.get("schema") != SCHEMA:
        return {"valid": False, "reason": "unknown schema"}
    payload = {k: v for k, v in bundle.items() if k != "checksum"}
    if bundle.get("checksum") != _checksum(payload):
        return {"valid": False, "reason": "checksum mismatch"}
    for item in bundle.get("items", []):
        if _looks_secret(str(item.get("text", ""))):
            return {"valid": False, "reason": "credential-looking item"}
        if item.get("id") != item_id(str(item.get("text", ""))):
            return {"valid": False, "reason": "item id does not match text"}
    return {"valid": True, "items": len(bundle.get("items", []))}


def bundle_to_pending(bundle: dict) -> dict:
    """A bundle from elsewhere still goes through user review on arrival:
    structured does not mean trusted."""
    check = validate_bundle(bundle)
    if not check["valid"]:
        raise ValueError(f"invalid bundle: {check['reason']}")
    items = [{**i, "status": "pending_review"} for i in bundle["items"]]
    return {"items": items, "rejected_secret_lines": 0,
            "source": "ima-portable-bundle",
            "truth_state": "PENDING_USER_REVIEW"}


def render_paste_export(items) -> str:
    """Paste-ready text for another assistant's memory import
    (Claude/Gemini style). Approved items only."""
    approved = [i for i in items if i.get("status") == "approved"]
    lines = ["What IMA remembers about me (exported by me, "
             "review before saving):"]
    lines += [f"- {i['text']}" for i in approved]
    return "\n".join(lines) + "\n"


def merge_items(existing, incoming) -> dict:
    """Dedupe by content id; existing (already reviewed) wins."""
    by_id = {i["id"]: i for i in existing}
    added = 0
    for item in incoming:
        if item["id"] not in by_id:
            by_id[item["id"]] = item
            added += 1
    return {"items": list(by_id.values()), "added": added,
            "duplicates_skipped": len(incoming) - added}
