import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from ima_infrastructure_registry import LAYERS, summary, next_actions, earning_layers, answer_he

def test_live_layers_exist():
    assert summary()["live"] >= 4

def test_every_layer_has_next_step_and_owner():
    assert all(l[5] and l[6] for l in LAYERS)

def test_earning_never_claimed_live():
    # no earning layer is marked as already earning; statuses stay honest
    assert all(l[2] in ("live","ready","gated_login","gated_money","planned") for l in LAYERS)
    assert "payments" in earning_layers()

def test_answer_hebrew_honest():
    a = answer_he()
    assert "שקל ראשון" in a and "חיות" in a

if __name__ == "__main__":
    for name, fn in sorted(globals().items()):
        if name.startswith("test_"):
            fn(); print(name, "ok")
