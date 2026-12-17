#!/usr/bin/env python3
"""IMA Competitive Capability Observatory."""
from __future__ import annotations
import json, hashlib, time
from pathlib import Path
from typing import Any
ROOT = Path(__file__).resolve().parents[1]
CONFIG = ROOT / ".ima/intelligence/COMPETITIVE_CAPABILITY_OBSERVATORY.json"
LEDGER = ROOT / ".ima/intelligence/COMPETITIVE_CAPABILITY_LEDGER.jsonl"
AXES = ["task_completion","verification_rate","failure_recovery","latency","cost","language_coverage","regional_coverage","accessibility","privacy","permission_granularity","interoperability","provider_independence","user_agency","provenance","explainability","personalization","offline_resilience","device_coverage","safety","human_satisfaction"]
def _hash(value: Any) -> str:
    return hashlib.sha256(json.dumps(value,ensure_ascii=False,sort_keys=True,default=str).encode()).hexdigest()
def load_config() -> dict:
    return json.loads(CONFIG.read_text(encoding="utf-8"))
def record_observation(*, competitor: str, mechanism: str, source: str, capability: str, observed_behavior: str, proposed_ima_mechanism: str, benchmark: dict[str,float]|None=None, status: str="OBSERVED") -> dict:
    event={"event_id":_hash({"competitor":competitor,"mechanism":mechanism,"source":source,"timestamp_bucket":int(time.time()//3600)}),"timestamp":time.time(),"competitor":competitor,"mechanism":mechanism,"source":source,"capability":capability,"observed_behavior":observed_behavior,"proposed_ima_mechanism":proposed_ima_mechanism,"benchmark":benchmark or {},"status":status,"truth_state":"OBSERVED_BEHAVIOR","requires_verification":True}
    LEDGER.parent.mkdir(parents=True,exist_ok=True)
    with LEDGER.open("a",encoding="utf-8") as f: f.write(json.dumps(event,ensure_ascii=False)+"\n")
    return event
def compare(task: str, ima: dict[str,float], alternatives: dict[str,dict[str,float]]) -> dict:
    axes=[a for a in AXES if a in ima and any(a in v for v in alternatives.values())]
    rows={name:{a:metrics[a] for a in axes if a in metrics} for name,metrics in {"IMA":ima,**alternatives}.items()}
    winners={}
    for axis in axes:
        available={name:vals[axis] for name,vals in rows.items() if axis in vals}
        if available: winners[axis]=max(available,key=available.get)
    wins=sum(1 for w in winners.values() if w=="IMA")
    leads_measured=bool(winners) and wins==len(winners)
    complete=set(axes)>=set(AXES)
    return {"task":task,"axes_compared":axes,"results":rows,"axis_winners":winners,"ima_axis_wins":wins,"ima_leads_on_all_measured_axes":leads_measured,"measurement_complete":complete,"claim_allowed":leads_measured and complete,"note":"No global superiority claim is permitted from incomplete or unmeasured data."}
def extract_mechanism(observation: str) -> dict:
    return {"observation":observation,"questions":["What general principle makes this work?","Can the principle be separated from the competitor's brand or implementation?","Can IMA implement it provider-neutrally?","What new capability does it create?","How can it be tested in the real world?","Does it improve truth, verification, agency, privacy, accessibility or recovery?"],"pipeline":"inspiration -> mechanism -> new_solution -> real_world_use -> test -> verified_learning"}
# --- Universal Capability Absorption loop -----------------------------------
# Ori's mandate (2026-12-17): in every domain, always — learn what exists,
# what does not, what IMA can create; then create, operate, brand and connect
# global capabilities into IMA and out to every person, body and NGO.
# This is the smallest runnable slice: domain registry, scan cadence,
# evidence scoring, adopt/reject decision, PR-sized adoption task.
DOMAIN_REGISTRY = [
    {"domain": "live_translation", "cadence_days": 30,
     "watch": ["OpenAI Realtime", "Gemini Live", "DeepL Voice",
               "ElevenLabs", "Qwen LiveTranslate", "SeamlessM4T"],
     "ima_surface": "chat/PWA/Android/LIVE-001 captions+voice"},
    {"domain": "conversation_models", "cadence_days": 14,
     "watch": ["ChatGPT", "Gemini", "Claude", "Meta Muse", "DictaLM"],
     "ima_surface": "Universal Intelligence Gateway routing"},
    {"domain": "agents_and_tools", "cadence_days": 14,
     "watch": ["MCP registry", "A2A", "computer use", "browser agents"],
     "ima_surface": "Universal Action Core"},
    {"domain": "memory_and_identity", "cadence_days": 30,
     "watch": ["memory import/export", "portable identity", "consent UX"],
     "ima_surface": "consent memory with export/delete"},
    {"domain": "accessibility", "cadence_days": 30,
     "watch": ["Be My Eyes", "captions", "voice control", "AAC"],
     "ima_surface": "captions-first, screen-reader, low bandwidth"},
    {"domain": "children_family_education", "cadence_days": 30,
     "watch": ["Khanmigo", "child-safe AI", "parent controls"],
     "ima_surface": "family mode, parent-governed"},
    {"domain": "commerce_and_payments", "cadence_days": 30,
     "watch": ["agentic commerce", "approval flows", "wallets"],
     "ima_surface": "human-approved spending only"},
    {"domain": "devices_and_live_surfaces", "cadence_days": 30,
     "watch": ["XR", "wearables", "device control", "remote presence"],
     "ima_surface": "LIVE-001/BrowserGlass"},
    {"domain": "privacy_and_local_ai", "cadence_days": 30,
     "watch": ["on-device models", "TEE", "local inference"],
     "ima_surface": "personal stays personal"},
    {"domain": "distribution", "cadence_days": 14,
     "watch": ["app stores", "MCP registries", "messaging platforms"],
     "ima_surface": "PWA/Android/Telegram/extension"},
]

def evidence_score(*, source_primary: bool, live_tested: bool,
                   benchmarked: bool, license_clear: bool,
                   cost_known: bool) -> dict:
    """0-5 evidence strength. Marketing claims score low by construction."""
    parts = {"source_primary": source_primary, "live_tested": live_tested,
             "benchmarked": benchmarked, "license_clear": license_clear,
             "cost_known": cost_known}
    score = sum(1 for v in parts.values() if v)
    return {"score": score, "max": 5, "parts": parts,
            "truth_state": "VERIFIED" if score >= 4 else
                           "OBSERVED" if score >= 2 else "UNVERIFIED"}

def adoption_decision(*, evidence: dict, ima_fit: bool,
                      safety_review_needed: bool,
                      license_allows_use: bool) -> dict:
    """Adopt only what survives evidence, licence and IMA-fit checks."""
    if not license_allows_use:
        return {"decision": "REJECT_LICENSE",
                "reason": "Licence does not allow the intended IMA use."}
    if not ima_fit:
        return {"decision": "REJECT_FIT",
                "reason": "Mechanism conflicts with IMA agency/privacy/truth."}
    if evidence["score"] < 3:
        return {"decision": "OBSERVE_MORE",
                "reason": "Evidence too weak; scan again next cadence."}
    if safety_review_needed:
        return {"decision": "ADOPT_AFTER_SAFETY_REVIEW",
                "reason": "Actions/permissions need explicit review first."}
    return {"decision": "ADOPT",
            "reason": "Evidence, licence and IMA fit all pass."}

def next_scan_due(domain: str, *, last_scan_epoch: float,
                  now_epoch: float | None = None) -> dict:
    entry = next((d for d in DOMAIN_REGISTRY if d["domain"] == domain), None)
    if entry is None:
        return {"domain": domain, "known": False}
    now = time.time() if now_epoch is None else now_epoch
    due = last_scan_epoch + entry["cadence_days"] * 86400
    return {"domain": domain, "known": True,
            "cadence_days": entry["cadence_days"],
            "due_epoch": due, "overdue": now >= due}

def adoption_task(*, domain: str, mechanism: str, decision: dict) -> dict:
    """Turn an adopt decision into one PR-sized, brandable task."""
    entry = next((d for d in DOMAIN_REGISTRY if d["domain"] == domain), {})
    return {
        "domain": domain,
        "mechanism": mechanism,
        "decision": decision["decision"],
        "branch": f"muse/absorb-{domain.replace('_', '-')}",
        "slice": "contract + registry entry + tests + honest status first; "
                 "live adapter only with keys/budget and a canary",
        "ima_surface": entry.get("ima_surface", ""),
        "branding_surface": "capability page + in-product label naming the "
                            "mechanism, never the competitor's brand",
        "metrics": ["task_completion", "verification_rate", "latency",
                    "cost", "language_coverage", "accessibility",
                    "user_agency"],
        "claim_rule": "No superiority claim until compare() is complete.",
    }

if __name__=="__main__":
    print(json.dumps({"status":"READY","config":str(CONFIG.relative_to(ROOT)),"benchmark_axes":AXES,"absorption_domains":[d["domain"] for d in DOMAIN_REGISTRY],"principle":"Measure IMA against the strongest relevant alternative per task; never claim superiority without evidence."},ensure_ascii=False,indent=2))
