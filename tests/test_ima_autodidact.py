import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from ima_autodidact import Autodidact, Observation


def test_no_consent_no_learning():
    a = Autodidact()
    r = a.observe(Observation("users like voice", "site", consent=False))
    assert not r["ok"]


def test_no_provenance_no_learning():
    a = Autodidact()
    r = a.observe(Observation("users like voice", " ", consent=True))
    assert not r["ok"]


def test_secret_refused():
    a = Autodidact()
    r = a.observe(Observation("api_key=abc123", "chat", consent=True))
    assert not r["ok"]


def test_adopt_only_on_measured_improvement():
    a = Autodidact()
    fp = a.observe(Observation("voice answers feel alive", "feedback",
                               consent=True))["fingerprint"]
    h = a.hypothesize("speak answers aloud by default in voice mode",
                      "voice", [fp])
    a.test_and_decide(h, baseline=0.5, measured=0.8, metric="satisfaction")
    assert h.status == "adopted"
    h2 = a.hypothesize("longer answers", "voice", [fp])
    a.test_and_decide(h2, baseline=0.8, measured=0.6, metric="satisfaction")
    assert h2.status == "rejected"


def test_gated_domains_escalate_never_adopt():
    a = Autodidact()
    fp = a.observe(Observation("cheaper provider exists", "research",
                               consent=True))["fingerprint"]
    h = a.hypothesize("switch paid provider", "money", [fp])
    a.test_and_decide(h, baseline=0.1, measured=0.99, metric="cost")
    assert h.status == "escalated"


def test_unsupported_hypothesis_rejected():
    a = Autodidact()
    h = a.hypothesize("magic", "general", ["deadbeef"])
    assert h.status == "rejected"


def test_daily_question_and_center():
    a = Autodidact()
    q = a.daily_question("2026-12-19", ["live voice translation", ""])
    assert q["focus"] == "live voice translation"
    assert a.center == "IMA" and a.owns_ima is False
