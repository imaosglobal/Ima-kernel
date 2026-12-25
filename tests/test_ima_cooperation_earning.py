import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from ima_cooperation_earning import CHANNELS, summary, reply
def test_all_channels_have_gate_next_owner():
    assert all(len(c)==6 and all(c) for c in CHANNELS)
def test_statuses_honest():
    assert set(c[1] for c in CHANNELS) <= {"live","wired","built","gated"}
def test_no_income_claim():
    assert "אפס" in reply("he") and "zero" in reply("en")
def test_owners_valid():
    assert set(c[4] for c in CHANNELS) <= {"muse_alone","ori_tap","money_legal"}
if __name__ == "__main__":
    for n,f in list(globals().items()):
        if n.startswith("test_"): f(); print("ok",n)
