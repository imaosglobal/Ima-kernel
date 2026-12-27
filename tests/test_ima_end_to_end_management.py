import sys,pathlib; sys.path.insert(0,str(pathlib.Path(__file__).parents[1]))
from ima_end_to_end_management import *
def test_all(): assert validate_all()["fronts"]==12
def test_escalation(): assert set(RULES["ori_escalation_only"])==ESCALATE
def test_no_background_cards(): assert RULES["background_cards"]==0
def test_live_definition(): assert "served" in RULES["live_means"]
def test_ship_one_queue(): assert len(SHIP_QUEUE)==len(set(SHIP_QUEUE))>=8
def test_every_front_next_metric(): assert all(f.next_action and f.metric for f in FRONTS)
def test_blocked_have_gate(): assert all(f.gate for f in FRONTS if f.state=="BLOCKED_GATE")
def test_surfaces_uniform(): assert SURFACES==("site","app","facebook")
def test_never_closed_personal(): assert RULES["never_closed"] and RULES["personal_never_publishes"]
def test_boundaries(): assert RULES["no_osek"] and RULES["bank_on_hold"] and RULES["ima_separate_from_poems"]
