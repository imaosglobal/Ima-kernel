from ima_learn_inward_outward import SOURCES, RULE, LearningCycle, cycle_ok, can_reach_out, rule, completeness

def test_rule_encoded():
    r = rule()
    assert r["learns_from_everyone_always"] and r["inward_into_herself"]
    assert r["outward_to_the_world"] and r["active_cooperation_with_sources"]
    assert r["never_closes"] and r["personal_never_outward"]

def test_every_source_both_directions_and_cooperation():
    c = completeness()
    assert c["sources"] == 12 and c["all_inward"] and c["all_outward"]
    assert c["all_cooperation"] and c["all_measured_both_ways"]

def test_cycle_requires_both_directions():
    base = dict(source="Muse", learned_inward="background work",
                taught_outward="maternal language", cooperation="shared browser",
                measured_gain=0.1)
    assert cycle_ok(LearningCycle(**base))[0]
    assert not cycle_ok(LearningCycle(**{**base, "taught_outward": ""}))[0]
    assert not cycle_ok(LearningCycle(**{**base, "learned_inward": ""}))[0]
    assert not cycle_ok(LearningCycle(**{**base, "cooperation": ""}))[0]

def test_personal_and_claimed_partnership_rejected():
    base = dict(source="X", learned_inward="a", taught_outward="b",
                cooperation="c", measured_gain=0.5)
    assert not cycle_ok(LearningCycle(**{**base, "personal_data": True}))[0]
    assert not cycle_ok(LearningCycle(**{**base, "claimed_partnership": True}))[0]
    assert not cycle_ok(LearningCycle(**{**base, "measured_gain": None}))[0]

def test_outreach_gate():
    c = LearningCycle("ChatGPT", "first minute", "updates", "through IMA", 0.1)
    assert not can_reach_out(c)
    c.outreach_approved = True
    assert can_reach_out(c)

if __name__ == "__main__":
    test_rule_encoded(); test_every_source_both_directions_and_cooperation()
    test_cycle_requires_both_directions(); test_personal_and_claimed_partnership_rejected()
    test_outreach_gate(); print("5/5")
