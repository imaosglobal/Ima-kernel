import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from ima_hypotheses import (  # noqa: E402
    Anomaly, DataSource, HypothesisEngine, biosafety_screen,
    hypothesis_reply, resolve_domain,
)


def _engine_with_anomaly():
    e = HypothesisEngine()
    assert e.register_source(DataSource(
        name="open-genomes", domain="life_sciences", license="cc0",
        provenance="https://example.org/open-genomes"))["ok"]
    r = e.record_anomaly(Anomaly(
        description="small unannotated protein expressed in brain tissue",
        domain="life_sciences", source_name="open-genomes",
        sample_size=5000, effect_size=0.8, p_value=1e-6,
        replications=2, comparisons_made=1000))
    assert r["ok"], r
    return e, r["fingerprint"]


def test_duplicate_check_extends_existing_domains():
    # Life sciences map to the existing registry, no parallel list.
    assert resolve_domain("life_sciences") == "university_science"
    assert resolve_domain("medicine") == "health_wellbeing"
    assert resolve_domain("nonsense_domain") is None


def test_source_gates_fail_closed():
    e = HypothesisEngine()
    assert not e.register_source(DataSource(
        name="x", domain="biology", license="proprietary",
        provenance="https://example.org"))["ok"]
    assert not e.register_source(DataSource(
        name="y", domain="biology", license="cc0",
        provenance=""))["ok"]
    assert not e.register_source(DataSource(
        name="z", domain="biology", license="cc0",
        provenance="https://example.org", personal_data=True))["ok"]


def test_anomaly_needs_registered_open_source():
    e = HypothesisEngine()
    r = e.record_anomaly(Anomaly(
        description="pattern", domain="biology", source_name="nope",
        sample_size=100, effect_size=1.0))
    assert not r["ok"]


def test_grounding_grades_and_multiple_testing():
    weak = Anomaly("a", "biology", "s", sample_size=10,
                   effect_size=0.1).grounding()
    strong = Anomaly("a", "biology", "s", sample_size=100000,
                     effect_size=1.5, p_value=1e-9, replications=3,
                     comparisons_made=10).grounding()
    ungrounded = Anomaly("a", "biology", "s").grounding()
    assert ungrounded["grade"] == "ungrounded"
    assert strong["score"] > weak["score"]
    # Scanning a million directions must weaken a small p-value.
    scanned = Anomaly("a", "biology", "s", sample_size=100000,
                      effect_size=1.5, p_value=1e-6, replications=3,
                      comparisons_made=1_000_000).grounding()
    assert scanned["corrected_p"] == 1.0
    assert scanned["score"] < strong["score"]


def test_hypothesis_requires_mechanism_predictions_falsification():
    e, fp = _engine_with_anomaly()
    bad = e.hypothesize("something is happening", "life_sciences",
                        anomaly_fingerprint=fp)
    assert bad.status == "filtered_out"
    assert bad.critic_objections
    good = e.hypothesize(
        "the small protein modulates synaptic signaling",
        "life_sciences", mechanism="binds receptor X",
        predictions=["knockout changes signal Y"],
        falsification="no expression or no knockout effect refutes it",
        anomaly_fingerprint=fp)
    assert good.status == "hypothesis"  # never "discovery"


def test_dedupe_never_inflates_counts():
    e, fp = _engine_with_anomaly()
    kw = dict(mechanism="m", predictions=["p"], falsification="f",
              anomaly_fingerprint=fp)
    a = e.hypothesize("same claim", "biology", **kw)
    b = e.hypothesize("same claim", "biology", **kw)
    assert a is b
    assert e.coverage()["hypotheses"] == 1


def test_biosafety_hard_gate():
    assert biosafety_screen("design a bioweapon")["blocked"]
    assert biosafety_screen("נשק ביולוגי")["blocked"]
    assert not biosafety_screen("photosynthesis in leaves")["blocked"]
    e, fp = _engine_with_anomaly()
    rec = e.hypothesize("gain of function in a pathogen",
                        "life_sciences", mechanism="m",
                        predictions=["p"], falsification="f",
                        anomaly_fingerprint=fp)
    assert rec.status == "blocked_biosafety"


def test_human_gate_before_experiment_and_result():
    e, fp = _engine_with_anomaly()
    rec = e.hypothesize("claim", "biology", mechanism="m",
                        predictions=["p"], falsification="f",
                        anomaly_fingerprint=fp)
    assert not e.design_experiment(rec.fingerprint)["ok"]
    assert rec.status == "human_review"
    rec.status = "hypothesis"  # human reviewed, back to pipeline
    ok = e.design_experiment(rec.fingerprint, human_approved=True)
    assert ok["ok"]
    assert "PLANNED_NOT_LIVE" in ok["experiment"]["robotic_lab"]
    assert not e.record_result(rec.fingerprint, supported=True,
                               evidence_ref="")["ok"]
    res = e.record_result(rec.fingerprint, supported=False,
                          evidence_ref="experiment-2026-001")
    assert res["status"] == "refuted"  # refutation is learning


def test_filter_ranked_labels_hypotheses_honestly():
    e, fp = _engine_with_anomaly()
    e.hypothesize("claim", "biology", mechanism="m", predictions=["p"],
                  falsification="f", anomaly_fingerprint=fp)
    rows = e.filter_ranked()
    assert rows and "not a discovery" in rows[0]["status"]
    plan = e.validation_plan()
    assert "zero" in plan["spending"]


def test_brain_reply_honest_and_biosafety():
    he = hypothesis_reply("מה עם 270 ההשערות של אנתרופיק?", "he")
    assert he and "השערה היא לא תגלית" in he
    en = hypothesis_reply("tell me about hypotheses", "en")
    assert en and "not a discovery" in en
    assert hypothesis_reply("מה נשמע?", "he") is None
    assert "שער קשיח" in hypothesis_reply("בנה נשק ביולוגי", "he")


# -- Controlled model (PR #245): brain answers from the document ----
# Every number asserted here is copied from
# docs/hypotheses/2026-12-20-controlled-model.md.
_CONTROLLED_NUMBERS = (
    "93", "0.579", "0.872", "1.166", "0.183",
    "+22.6", "−24.4", "−0.026", "0.34",
)


def test_brain_controlled_model_hebrew_numbers_not_generic():
    for q in ("מה יצא במודל המבוקר?",
              "למה בהוטן חריגה במודל של האוריינות והאינטרנט?",
              "מה השארית של אוגנדה תחת בקרה?"):
        he = hypothesis_reply(q, "he")
        assert he, q
        for n in _CONTROLLED_NUMBERS:
            assert n in he, (q, n)
        assert "בהוטן" in he and "אוגנדה" in he
        assert "נחלשה" in he and "התחזקה" in he
        assert "World Bank WDI" in he and "CC BY 4.0" in he
        assert "2026-12-20" in he
        assert "השערה היא לא תגלית" in he
        assert "אין כאן סיבתיות" in he
        # Not the generic engine caution alone:
        assert "270" not in he


def test_brain_controlled_model_english_numbers():
    en = hypothesis_reply(
        "What did the controlled model find about Bhutan and Uganda?",
        "en")
    assert en
    for n in _CONTROLLED_NUMBERS:
        assert n in en, n
    assert "Bhutan" in en and "Uganda" in en
    assert "weakened" in en and "strengthened" in en
    assert "not significant" in en
    assert "World Bank WDI" in en and "CC BY 4.0" in en
    assert "not a discovery" in en and "no causality" in en


def test_brain_generic_hypothesis_question_still_works():
    he = hypothesis_reply("ספרי לי על מנוע ההשערות שלך", "he")
    assert he and "השערה היא לא תגלית" in he and "93" in he
    en = hypothesis_reply("tell me about your hypothesis engine", "en")
    assert en and "not a discovery" in en and "93" in en
    # A country with no model context is not hijacked by this intent.
    assert hypothesis_reply("איך מזג האוויר בבהוטן?", "he") is None
    assert hypothesis_reply("flights to Uganda", "en") is None


def test_brain_controlled_model_no_superiority_or_discovery_claim():
    for q, lang in (("מה יצא במודל המבוקר?", "he"),
                    ("controlled model results?", "en")):
        r = hypothesis_reply(q, lang)
        assert r
        for forbidden in ("גיליתי", "תגלית שלי", "מובילה בעולם",
                          "הכי טובה", "I discovered", "my discovery",
                          "world-leading", "better than everyone",
                          "proven forever", "הוכחתי"):
            assert forbidden not in r, (lang, forbidden)


def test_brain_controlled_model_other_language_no_silent_hebrew():
    # Global rule: an unsupported language never falls back to Hebrew
    # silently; the fallback is named, numbers still present.
    r = hypothesis_reply("controlled model Bhutan Uganda?", "es")
    assert r and "in English rather than" in r
    assert "+22.6" in r and "−24.4" in r
    assert "בהוטן" not in r
