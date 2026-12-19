from ima_domain_learning import DOMAINS, DomainLearning


def test_all_domains_registered():
    assert len(DOMAINS) >= 40
    for d in ["languages", "space", "motherhood_children", "money_finance",
              "vehicles", "literature_poetry", "institutions_governments"]:
        assert d in DOMAINS


def test_gated_never_auto_adopt():
    dl = DomainLearning()
    out = dl.record_cycle("money_finance", outcome="adopted", metric=1.0)
    assert out["outcome"] == "escalated"


def test_measured_outcomes_and_coverage():
    dl = DomainLearning()
    assert dl.record_cycle("languages", outcome="adopted", metric=0.9)["ok"]
    assert not dl.record_cycle("languages", outcome="guessed")["ok"]
    assert not dl.record_cycle("nope", outcome="adopted")["ok"]
    c = dl.coverage()
    assert c["touched"] == 1 and c["adopted"] == 1
    assert dl.next_focus()["cycles"] == 0
