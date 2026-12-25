import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from ima_connect_all import connected, gated, COMPONENTS
def test_all_connected():
    for k in ["privacy","accessibility","family","expenses","visible_daily_upgrade","knowledge_integration"]:
        assert k in connected()
def test_gated_honest():
    assert "shop_stripe_payout" in gated() and "mediation_opening" in gated()
def test_visible_text():
    assert "היום השתפרתי" in COMPONENTS["visible_daily_upgrade"]["text_he"]
