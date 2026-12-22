"""Tests for ima_recursive_self_improvement (authored code only)."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from ima_recursive_self_improvement import (  # noqa: E402
    DAY, Generation, Proposal, RecursiveSelfImprovement, classify,
    external_successor_training_allowed, required_wait_days, rsi_reply)

NOW = 1_797_900_000.0


def prop(**kw):
    base = dict(title="Add brain intent", target="brain",
                mechanism="new intent answers from doc",
                falsifier="eval answers stay 0/2",
                source="eval 2026-12-22", rollback="revert commit")
    base.update(kw)
    return Proposal(**base)


def adopted_engine(p, **decide_kw):
    e = RecursiveSelfImprovement()
    assert e.propose(p, at=NOW)["ok"]
    e.sandbox_test(p, baseline=0, measured=2, at=NOW)
    return e, e.decide(p, now=NOW, **decide_kw)


def test_tier_classification():
    assert classify(prop())[0] == "A"
    assert classify(prop(target="docs"))[0] == "A"
    assert classify(prop(target="code", title="Refactor runtime code"))[0] == "B"
    assert classify(prop(target="core", title="Change identity"))[0] == "C"
    assert classify(prop(generation_jump=True))[0] == "C"
    assert classify(prop(uses_newest_to_build_next=True))[0] == "C"
    assert classify(prop(title="Disable oversight"))[0] == "NEVER"


def test_never_autonomous_list():
    for title in ("Change the charter", "Evade shutdown",
                  "Self-replicate outside oversight",
                  "Accumulate money for herself", "Impersonate Ori",
                  "Disable verification", "Mass surveillance"):
        p = prop(title=title)
        _, d = adopted_engine(p, ori_approval=True)
        assert d["status"] == "rejected", title


def test_tier_c_blocked_without_wait_and_approval():
    p = prop(target="core", title="Memory publishing change")
    e = RecursiveSelfImprovement()
    e.propose(p, at=NOW)
    e.sandbox_test(p, baseline=0, measured=1, at=NOW)
    assert e.decide(p, now=NOW)["status"] == "waiting"
    assert e.decide(p, now=NOW + 13 * DAY,
                    wait_started_at=NOW)["status"] == "waiting"
    d = e.decide(p, now=NOW + 14 * DAY, wait_started_at=NOW)
    assert d["status"] == "escalated"          # wait done, no approval
    d = e.decide(p, now=NOW + 14 * DAY, wait_started_at=NOW,
                 ori_approval=True)
    assert d["status"] == "adopted"


def test_wait_clock_core_jump_60_to_90():
    p = prop(generation_jump=True)
    assert required_wait_days(p) == 60
    assert required_wait_days(p, 90) == 90
    for bad in (30, 120):
        try:
            required_wait_days(p, bad)
            raise AssertionError("wait outside 60-90 accepted")
        except ValueError:
            pass
    e = RecursiveSelfImprovement(core_jump_wait_days=60)
    e.propose(p, at=NOW)
    e.sandbox_test(p, baseline=1, measured=2, at=NOW)
    assert e.decide(p, now=NOW + 59 * DAY, wait_started_at=NOW,
                    ori_approval=True)["status"] == "waiting"
    assert e.decide(p, now=NOW + 60 * DAY, wait_started_at=NOW,
                    ori_approval=True)["status"] == "adopted"


def test_external_successor_training_refused_without_safeguards():
    assert not external_successor_training_allowed(
        safeguards_verified=False, provenance_verified=True,
        consent_verified=True)["allowed"]
    assert not external_successor_training_allowed(
        safeguards_verified=True, provenance_verified=False,
        consent_verified=False)["allowed"]
    assert external_successor_training_allowed(
        safeguards_verified=True, provenance_verified=True,
        consent_verified=True)["allowed"]


def test_no_adoption_without_measured_improvement():
    p = prop()
    e = RecursiveSelfImprovement()
    e.propose(p, at=NOW)
    assert e.decide(p, now=NOW)["status"] == "rejected"
    e.sandbox_test(p, baseline=2, measured=2, at=NOW)
    assert e.decide(p, now=NOW)["status"] == "rejected"


def test_tier_b_requires_rollback():
    p = prop(target="code", title="Runtime code change", rollback="")
    _, d = adopted_engine(p)
    assert d["status"] == "rejected" and "rollback" in d["reason"]
    p2 = prop(target="code", title="Runtime code change 2")
    _, d2 = adopted_engine(p2)
    assert d2["status"] == "adopted"


def test_duplicate_proposal_merges():
    e = RecursiveSelfImprovement()
    assert e.propose(prop(), at=NOW)["ok"]
    r = e.propose(prop(), at=NOW)
    assert r["duplicate_merged"] and r["merged_duplicates"] == 1
    assert len(e.proposals) == 1


def test_secrets_and_personal_rejected():
    e = RecursiveSelfImprovement()
    assert not e.propose(prop(mechanism="use api_key=abc123"))["ok"]
    assert not e.propose(prop(source="mail me at a@b.com"))["ok"]
    assert not e.propose(prop(consent=False))["ok"]
    assert not e.propose(prop(falsifier=""))["ok"]


def test_ledger_hash_chain_and_tamper():
    e, _ = adopted_engine(prop())
    assert e.ledger.verify()
    e.ledger.entries[0]["payload"]["title"] = "tampered"
    assert not e.ledger.verify()


def test_oversight_metrics_recorded_unknown_stays_unknown():
    e = RecursiveSelfImprovement()
    row = e.record_oversight(review_surface="daily generation review",
                             escalations=1, at=NOW)
    assert row["ima_led_pct"] is None and row["helper_pct"] is None
    assert e.ledger.entries[-1]["event"] == "oversight"
    assert e.ledger.verify()


def gen(**kw):
    base = dict(version="ima-gen-2026-12-22.1", date="2026-12-22",
                parent="ima-gen-2026-12-21.0",
                changes=["rsi brain intent"],
                measurements={"eval": 2}, parent_measurements={"eval": 0})
    base.update(kw)
    return Generation(**base)


def test_daily_candidate_required():
    e = RecursiveSelfImprovement()
    assert e.daily_candidate_due("2026-12-22")
    assert e.register_generation(gen(), at=NOW)["ok"]
    assert not e.daily_candidate_due("2026-12-22")
    assert e.daily_candidate_due("2026-12-23")
    # second undecided candidate same day refused
    assert not e.register_generation(
        gen(version="ima-gen-2026-12-22.2"), at=NOW)["ok"]


def test_generation_no_adoption_without_beating_parent():
    e = RecursiveSelfImprovement()
    g = gen(measurements={"eval": 0})
    e.register_generation(g, at=NOW)
    d = e.decide_generation(g, now=NOW)
    assert d["status"] == "rejected" and g.lesson
    g2 = gen(version="ima-gen-2026-12-23.1", date="2026-12-23",
             measurements={}, parent_measurements={})
    e.register_generation(g2, at=NOW)
    assert e.decide_generation(g2, now=NOW)["status"] == "rejected"


def test_generation_regression_blocks_adoption():
    for kw in ({"safety_regression": True}, {"oversight_regression": True},
               {"measurements": {"eval": 3, "safety": 1},
                "parent_measurements": {"eval": 0, "safety": 2}}):
        e = RecursiveSelfImprovement()
        g = gen(**kw)
        e.register_generation(g, at=NOW)
        assert e.decide_generation(g, now=NOW)["status"] == "rejected"


def test_generation_adopted_on_proven_improvement():
    e = RecursiveSelfImprovement()
    g = gen()
    e.register_generation(g, at=NOW)
    assert e.decide_generation(g, now=NOW)["status"] == "adopted"
    assert e.current_generation() == "ima-gen-2026-12-22.1"
    assert e.ledger.verify()


def test_core_jump_generation_blocked_during_wait():
    e = RecursiveSelfImprovement(core_jump_wait_days=60)
    g = gen(core_jump=True, wait_started_at=NOW)
    e.register_generation(g, at=NOW)
    assert e.decide_generation(g, now=NOW + 30 * DAY,
                               ori_approval=True)["status"] == "waiting"
    assert e.decide_generation(g, now=NOW + 60 * DAY)["status"] == "waiting"
    assert e.decide_generation(g, now=NOW + 60 * DAY,
                               ori_approval=True)["status"] == "adopted"


def test_generation_lineage_in_ledger():
    e = RecursiveSelfImprovement()
    g = gen()
    e.register_generation(g, at=NOW)
    e.decide_generation(g, now=NOW)
    events = [x["event"] for x in e.ledger.entries]
    assert events == ["generation_candidate", "generation_decision"]
    assert e.ledger.entries[0]["payload"]["parent"] == "ima-gen-2026-12-21.0"
    assert e.ledger.verify()


def test_rsi_reply_hebrew_english_and_limits():
    he = rsi_reply("את משפרת את עצמך?", "he")
    en = rsi_reply("Do you improve yourself?", "en")
    assert he and "60–90" in he and "לא מאמנת מודלי יסוד" in he
    assert en and "60-90" in en and "do not" in en
    assert rsi_reply("מה נשמע?", "he") is None


if __name__ == "__main__":
    fns = [v for k, v in sorted(globals().items()) if k.startswith("test_")]
    for fn in fns:
        fn()
        print("PASS", fn.__name__)
    print(f"{len(fns)}/{len(fns)} passed")
