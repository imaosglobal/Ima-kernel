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
    return {"task":task,"axes_compared":axes,"results":rows,"axis_winners":winners,"ima_axis_wins":wins,"ima_leads_on_all_measured_axes":bool(winners) and wins==len(winners),"claim_allowed":bool(winners) and wins==len(winners),"note":"No global superiority claim is permitted from incomplete or unmeasured data."}
def extract_mechanism(observation: str) -> dict:
    return {"observation":observation,"questions":["What general principle makes this work?","Can the principle be separated from the competitor's brand or implementation?","Can IMA implement it provider-neutrally?","What new capability does it create?","How can it be tested in the real world?","Does it improve truth, verification, agency, privacy, accessibility or recovery?"],"pipeline":"inspiration -> mechanism -> new_solution -> real_world_use -> test -> verified_learning"}
if __name__=="__main__":
    print(json.dumps({"status":"READY","config":str(CONFIG.relative_to(ROOT)),"benchmark_axes":AXES,"principle":"Measure IMA against the strongest relevant alternative per task; never claim superiority without evidence."},ensure_ascii=False,indent=2))
