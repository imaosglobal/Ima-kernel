from core.world_learning_exchange import contract, observe, evaluate, feedback

def test_world_learning_contract():
    c=contract()
    assert c["status"]=="implemented"
    assert c["direction"]=="world <-> IMA"
    assert "preserve provenance and uncertainty" in c["principles"]

def test_observation_is_not_truth(tmp_path, monkeypatch):
    import core.world_learning_exchange as w
    monkeypatch.setattr(w,"STORE",tmp_path/"world.jsonl")
    r=observe(source_id="example",source_type="company",claim="test claim")
    assert r["evidence_state"]=="observed"
    assert r["promotion_allowed"] is False

def test_verified_result_can_be_promoted(tmp_path, monkeypatch):
    import core.world_learning_exchange as w
    monkeypatch.setattr(w,"STORE",tmp_path/"world.jsonl")
    r=evaluate("obs",evidence=["independent test"],method="experiment",result="passed",
               evidence_state="experimentally_verified",confidence=0.9)
    assert r["promotion_allowed"] is True

def test_feedback_is_recorded(tmp_path, monkeypatch):
    import core.world_learning_exchange as w
    monkeypatch.setattr(w,"STORE",tmp_path/"world.jsonl")
    r=feedback("obs",actor_id="person",actor_type="person",
               correction="the result was wrong",outcome="retested")
    assert r["event"]=="world_feedback"
