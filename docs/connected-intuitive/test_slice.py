from ima_connected import *
def test_settings_minimal():
    assert visible_settings() == ["language", "voice", "accessibility"]
    assert "pitch" in AUTO_SETTINGS and "pitch" not in VISIBLE_SETTINGS
def test_chat_her_present():
    assert chat_caption("listening") == "מקשיבה לך"
    assert CHARACTER_GATES["in_chat_header"] and CHARACTER_GATES["click_opens_chat"]
def test_character():
    assert character_ok()
def test_donation_proof():
    assert donation_honest() and DONATION["goal_ils"] == 30000
    assert "publish_transparency" in DONATION["proof_steps"]
def test_loop():
    assert set(LOOP_ROLES["human"]) == set(LOOP_ROLES["robot"])
    assert LOOP_ROLES["adopt_only_on_proven_improvement"]
if __name__ == "__main__":
    for n, f in sorted(globals().items()):
        if n.startswith("test_"): f(); print("PASS", n)
