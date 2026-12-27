from ima_viral_loop import can_invite, make_invite, metrics, first_minute_value

def test_invite_only_after_help_and_consent():
    assert can_invite(True, True)
    assert not can_invite(True, False)
    assert not can_invite(False, True)
    assert make_invite("u", False, True) is None

def test_metrics_honest_unknown():
    assert metrics([],0,0)["truth"]=="unknown"
    assert first_minute_value("he")
