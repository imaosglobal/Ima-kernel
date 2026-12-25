import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from ima_companion_lessons import *

def test_age_gates():
    assert companion_allowed(9)["allowed"] is False
    assert companion_allowed(15)["parent_visible"] is True
    assert companion_allowed(40)["allowed"] is True
    assert companion_allowed(None)["allowed"] is False

def test_break_and_goodbye():
    assert break_reminder(Session(age=15, minutes=200))
    assert break_reminder(Session(age=40, minutes=200)) is None
    assert "אל תעזוב" not in goodbye() and "כשתרצה" in goodbye()

def test_memory_proposal_not_stored():
    p = memory_proposal("אוהב תה")
    assert p["stored"] is False

def test_human_fallback_and_proactive():
    assert human_fallback(0.3)["escalate_to_human"] is True
    assert human_fallback(0.9)["escalate_to_human"] is False
    assert proactive_checkin(Session(age=70, proactive_consent=True, hour=10)) is True
    assert proactive_checkin(Session(age=70, proactive_consent=False, hour=10)) is False
    assert proactive_checkin(Session(age=70, proactive_consent=True, hour=23)) is False
