"""IMA World Learning Exchange: world <-> IMA learning with provenance."""
from __future__ import annotations
import hashlib, json, time
from pathlib import Path
from typing import Any, Dict, Iterable, Optional

ROOT = Path(__file__).resolve().parents[1]
STORE = ROOT / ".ima" / "learning" / "world_exchange.jsonl"
EVIDENCE_STATES = {"unverified","observed","corroborated","experimentally_verified","operationally_verified","rejected"}
SOURCE_TYPES = {"person","company","organization","researcher","university","government","nonprofit","community","open_source","model","document","experiment","sensor","other"}

def _canonical(value: Any) -> str:
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"))

def fingerprint(*parts: Any) -> str:
    return hashlib.sha256(_canonical(parts).encode("utf-8")).hexdigest()

def _append(record: Dict[str, Any]) -> Dict[str, Any]:
    STORE.parent.mkdir(parents=True, exist_ok=True)
    with STORE.open("a", encoding="utf-8") as fh:
        fh.write(_canonical(record) + "\n")
    return record

def observe(*, source_id: str, source_type: str, claim: str, evidence: Optional[Iterable[Any]]=None,
            method: str="observation", consent: str="public_or_authorized",
            source_url: Optional[str]=None, observed_at: Optional[str]=None,
            domain: Optional[str]=None) -> Dict[str, Any]:
    if source_type not in SOURCE_TYPES:
        source_type = "other"
    evidence_list = list(evidence or [])
    return _append({
        "event":"world_observation","id":fingerprint(source_id,claim,evidence_list),
        "timestamp":time.time(),"observed_at":observed_at,
        "source":{"id":source_id,"type":source_type,"url":source_url},
        "claim":str(claim),"evidence":evidence_list,"method":method,"domain":domain,
        "consent":consent,"evidence_state":"observed","promotion_allowed":False,
    })

def evaluate(observation_id: str, *, evidence: Iterable[Any], method: str, result: str,
             evidence_state: str, confidence: Optional[float]=None) -> Dict[str, Any]:
    state = evidence_state if evidence_state in EVIDENCE_STATES else "unverified"
    if confidence is not None:
        confidence = max(0.0, min(1.0, float(confidence)))
    return _append({
        "event":"verification","observation_id":observation_id,"timestamp":time.time(),
        "evidence":list(evidence),"method":method,"result":result,
        "evidence_state":state,"confidence":confidence,
        "promotion_allowed":state in {"experimentally_verified","operationally_verified"},
    })

def feedback(observation_id: str, *, actor_id: str, actor_type: str, correction: str,
             outcome: str, authorized: bool=True) -> Dict[str, Any]:
    return _append({
        "event":"world_feedback","observation_id":observation_id,"timestamp":time.time(),
        "actor":{"id":actor_id,"type":actor_type},"correction":correction,
        "outcome":outcome,"authorized":bool(authorized),
    })

def exchange(*, partner_id: str, partner_type: str, request: str, response: Any,
             authorization: str, privacy_scope: str="minimal") -> Dict[str, Any]:
    if not authorization:
        raise PermissionError("Explicit authorization is required for two-way exchange.")
    return _append({
        "event":"learning_exchange","timestamp":time.time(),
        "partner":{"id":partner_id,"type":partner_type},"request":request,
        "response":response,"authorization":authorization,"privacy_scope":privacy_scope,
    })

def contract() -> Dict[str, Any]:
    return {
        "status":"implemented","direction":"world <-> IMA",
        "principles":[
            "learn broadly, verify before promotion",
            "preserve provenance and uncertainty",
            "never infer truth from prestige",
            "private data stays consent-gated",
            "external teaching/sharing requires authorization",
            "feedback creates a testable correction, not automatic truth",
        ],
        "verification_states":sorted(EVIDENCE_STATES),
        "source_types":sorted(SOURCE_TYPES),
        "store":str(STORE.relative_to(ROOT)),
    }
