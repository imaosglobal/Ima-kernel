"""Portable person-owned privacy & safety mandate for IMA.

Truth state: IMPLEMENTED (module + tests), NOT live-wired, NOT live-verified.
Absorption 2026-12-23, domain privacy_and_safety. See docs/IMA_PRIVACY_MANDATE.md.

Gap (scan 2026-12-23): confidential inference (Apple PCC, Google Private AI
Compute, WhatsApp Private Processing, TEE providers) protects data in use;
product toggles govern history/training per vendor; EU AI Act Art. 50 (in
force 2026-08-02) requires AI-interaction disclosure and machine-readable
marking. None gives the person ONE portable, revocable mandate covering:
per-data-class purposes (remember / train / share / advertise), retention,
provider-routing floor (on-device / confidential / no-train), third parties
described in memory, minors, deletion proof, and transparency marking.
Extends ima_memory_consent.py (per-scope memory consent/export/delete);
does not duplicate it. Stdlib only; moves no data, deletes nothing itself.
"""
from __future__ import annotations
import hashlib, json, time

SCHEMA = "IMA-PRIVACY-MANDATE-1.0"
DATA_CLASSES = ("conversation", "memory", "voice", "image", "location",
                "health", "children", "contacts", "files", "biometric")
PURPOSES = ("answer", "remember", "train", "share", "advertise", "research")
ROUTES = ("on_device", "confidential_tee", "no_train_provider", "any_provider")
_ROUTE_RANK = {r: i for i, r in enumerate(ROUTES)}  # lower = more private
_SECRET_MARKERS = ("begin private key", "bearer ", "authorization:", "api_key=",
                   "password=", "sk-", "ghp_")
# Hard denies no mandate can override.
_HARD_DENY = {("advertise", None), ("train", "children"), ("share", "children"),
              ("train", "biometric"), ("share", "biometric")}

def default_mandate(subject_is_minor: bool = False) -> dict:
    return {
        "schema": SCHEMA, "version": 1, "subject_is_minor": bool(subject_is_minor),
        "revoked": False, "expires_at": None,
        # purpose -> allowed data classes; default: answer only, remember opt-in
        "allow": {"answer": list(DATA_CLASSES), "remember": [],
                  "train": [], "share": [], "advertise": [], "research": []},
        "retention_days": {c: 30 for c in DATA_CLASSES},
        "min_route": "no_train_provider",
        "third_party_memory": "ask",   # ask | never | allow_with_notice
        "transparency_marking": True,  # AI-interaction + output marking (Art. 50)
        "deletion_proof_required": True,
    }

def _hard_denied(purpose: str, data_class: str, minor: bool) -> bool:
    if (purpose, None) in _HARD_DENY or (purpose, data_class) in _HARD_DENY:
        return True
    return minor and purpose in ("train", "share", "advertise", "research")

def evaluate(mandate: dict, *, data_class: str, purpose: str,
             route: str = "no_train_provider", about_third_party: bool = False,
             now: float | None = None) -> dict:
    """Return {decision: ALLOW|DENY|CONFIRM, reasons:[...]}. Fail closed."""
    now = time.time() if now is None else now
    reasons = []
    if data_class not in DATA_CLASSES or purpose not in PURPOSES or route not in ROUTES:
        return {"decision": "DENY", "reasons": ["unknown_class_purpose_or_route"]}
    if mandate.get("revoked"):
        return {"decision": "DENY", "reasons": ["mandate_revoked"]}
    if mandate.get("expires_at") and now > mandate["expires_at"]:
        return {"decision": "DENY", "reasons": ["mandate_expired"]}
    if _hard_denied(purpose, data_class, bool(mandate.get("subject_is_minor"))):
        return {"decision": "DENY", "reasons": ["hard_deny_never_overridable"]}
    if data_class not in mandate.get("allow", {}).get(purpose, []):
        return {"decision": "DENY", "reasons": [f"{purpose}_not_consented_for_{data_class}"]}
    if _ROUTE_RANK[route] > _ROUTE_RANK[mandate.get("min_route", "no_train_provider")]:
        return {"decision": "DENY", "reasons": ["route_below_privacy_floor"]}
    if about_third_party and purpose in ("remember", "share", "train"):
        mode = mandate.get("third_party_memory", "ask")
        if mode == "never":
            return {"decision": "DENY", "reasons": ["third_party_never"]}
        if mode == "ask":
            reasons.append("third_party_subject_did_not_consent_ask_first")
            return {"decision": "CONFIRM", "reasons": reasons}
        reasons.append("third_party_notice_required")
    if purpose in ("share", "train", "research"):
        return {"decision": "CONFIRM", "reasons": reasons + ["consequential_purpose_confirm_each_time"]}
    return {"decision": "ALLOW", "reasons": reasons or ["within_mandate"]}

def retention_due(mandate: dict, data_class: str, created_at: float,
                  now: float | None = None) -> bool:
    now = time.time() if now is None else now
    days = mandate.get("retention_days", {}).get(data_class, 0)
    return now >= created_at + days * 86400

def deletion_receipt(mandate: dict, *, data_class: str, records: int,
                     stores_checked: list[str], prev_hash: str = "") -> dict:
    """Hash-chained proof-of-deletion record. Contains no content."""
    body = {"schema": SCHEMA, "kind": "deletion_receipt", "data_class": data_class,
            "records_deleted": int(records), "stores_checked": sorted(stores_checked),
            "proof_required": bool(mandate.get("deletion_proof_required", True)),
            "prev_hash": prev_hash, "content_included": False}
    body["hash"] = hashlib.sha256(
        json.dumps(body, sort_keys=True).encode()).hexdigest()
    return body

def export_mandate(mandate: dict) -> str:
    text = json.dumps(mandate, sort_keys=True, ensure_ascii=False)
    if any(m in text.lower() for m in _SECRET_MARKERS):
        raise ValueError("refusing to export mandate containing secret markers")
    return text

def import_mandate(text: str) -> dict:
    if any(m in text.lower() for m in _SECRET_MARKERS):
        raise ValueError("refusing to import mandate containing secret markers")
    m = json.loads(text)
    if m.get("schema") != SCHEMA:
        raise ValueError("unknown mandate schema")
    for purpose, classes in m.get("allow", {}).items():
        if purpose not in PURPOSES or not set(classes) <= set(DATA_CLASSES):
            raise ValueError("invalid allow table")
    if m.get("min_route") not in ROUTES:
        raise ValueError("invalid min_route")
    return m
