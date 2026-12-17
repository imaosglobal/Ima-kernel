from pathlib import Path
import importlib.util
ROOT=Path(__file__).resolve().parents[1]
SPEC=importlib.util.spec_from_file_location("observatory",ROOT/"tools/ima-competitive-observatory.py")
mod=importlib.util.module_from_spec(SPEC); SPEC.loader.exec_module(mod)
def test_partial_data_is_not_a_global_claim():
    out=mod.compare("example",{"task_completion":1.0,"privacy":1.0},{"competitor":{"task_completion":0.9}})
    # Leading on measured axes is not a global claim from incomplete data.
    assert out["ima_leads_on_all_measured_axes"] is True
    assert out["measurement_complete"] is False
    assert out["claim_allowed"] is False
    assert "privacy" not in out["axes_compared"]
def test_complete_measurement_can_allow_claim():
    ima={axis:1.0 for axis in mod.AXES}
    rival={axis:0.5 for axis in mod.AXES}
    out=mod.compare("example",ima,{"competitor":rival})
    assert out["measurement_complete"] is True
    assert out["claim_allowed"] is True
def test_mechanism_pipeline_is_canonical():
    assert mod.extract_mechanism("x")["pipeline"]=="inspiration -> mechanism -> new_solution -> real_world_use -> test -> verified_learning"
def test_evidence_score_penalises_marketing_claims():
    weak=mod.evidence_score(source_primary=False,live_tested=False,benchmarked=False,license_clear=False,cost_known=False)
    assert weak["score"]==0 and weak["truth_state"]=="UNVERIFIED"
    strong=mod.evidence_score(source_primary=True,live_tested=True,benchmarked=True,license_clear=True,cost_known=True)
    assert strong["score"]==5 and strong["truth_state"]=="VERIFIED"
def test_adoption_decision_gates():
    strong=mod.evidence_score(source_primary=True,live_tested=True,benchmarked=True,license_clear=True,cost_known=True)
    assert mod.adoption_decision(evidence=strong,ima_fit=True,safety_review_needed=False,license_allows_use=False)["decision"]=="REJECT_LICENSE"
    assert mod.adoption_decision(evidence=strong,ima_fit=False,safety_review_needed=False,license_allows_use=True)["decision"]=="REJECT_FIT"
    weak=mod.evidence_score(source_primary=True,live_tested=False,benchmarked=False,license_clear=False,cost_known=False)
    assert mod.adoption_decision(evidence=weak,ima_fit=True,safety_review_needed=False,license_allows_use=True)["decision"]=="OBSERVE_MORE"
    assert mod.adoption_decision(evidence=strong,ima_fit=True,safety_review_needed=True,license_allows_use=True)["decision"]=="ADOPT_AFTER_SAFETY_REVIEW"
    assert mod.adoption_decision(evidence=strong,ima_fit=True,safety_review_needed=False,license_allows_use=True)["decision"]=="ADOPT"
def test_domain_registry_and_scan_cadence():
    domains={d["domain"] for d in mod.DOMAIN_REGISTRY}
    assert "live_translation" in domains
    due=mod.next_scan_due("live_translation",last_scan_epoch=0,now_epoch=31*86400)
    assert due["known"] is True and due["overdue"] is True
    assert mod.next_scan_due("nope",last_scan_epoch=0)["known"] is False
def test_adoption_task_is_pr_sized():
    task=mod.adoption_task(domain="live_translation",mechanism="s2st routing",decision={"decision":"ADOPT"})
    assert task["branch"]=="muse/absorb-live-translation"
    assert "canary" in task["slice"]
