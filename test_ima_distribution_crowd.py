import ima_distribution_crowd as m

def test_all_free():
    assert m.free_channels() and all(c["cost_usd"] == 0 for c in m.free_channels())
    assert len(m.FREE_CHANNELS) >= 20

def test_paid_named_not_used():
    names = {c["name"] for c in m.FREE_CHANNELS}
    assert not any(p["name"] in names for p in m.PAID_SHELVES_NOT_USED)

def test_every_channel_has_gate_and_audience():
    assert all(c["gate"] and c["audience"] and c["needs"] for c in m.FREE_CHANNELS)

def test_launch_spike_last():
    nxt = m.next_channels()
    assert nxt.index("Product Hunt") > nxt.index("AlternativeTo")

def test_ori_rules_cover_today_feedback():
    joined = " ".join(m.ORI_RULES)
    for k in ["full body", "not Muse-like", "show here before uploading",
              "Hebrew bold at center", "no pink/white circle", "open always"]:
        assert k in joined

def test_uniform_look_all_surfaces():
    ok = {s: m.UNIFIED_LOOK["background"] for s in m.UNIFIED_LOOK["surfaces"]}
    assert m.look_is_uniform(ok)
    ok["external_logo"] = "old.jpg"
    assert not m.look_is_uniform(ok)

def test_crowd_loop_closed():
    assert len(m.CROWD_LOOP) == 6 and "teach back" in m.CROWD_LOOP[-1]

if __name__ == "__main__":
    for name, fn in sorted(globals().items()):
        if name.startswith("test_"):
            fn(); print("ok", name)
    print("7/7")
