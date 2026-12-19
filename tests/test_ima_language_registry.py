import ima_language_registry as r


def test_world_numbers_honest():
    m = r.completeness_metrics()
    assert m["living_languages"] == 7170
    assert m["full"] == 25
    assert m["partial"] >= 80
    assert m["planned"] == 7170 - m["full"] - m["partial"]
    assert m["full_pct"] < 1  # a beginning, not "all done"


def test_any_locale_accepted():
    for tag in ["pa-IN", "qu_PE", "tlh", "x-unknown", "ckb-IQ", ""]:
        s = r.response_scaffold(tag)
        assert s["ui_language"] in r.FULL
        assert s["status"] in ("full", "partial", "planned")


def test_fallback_never_silent_hebrew():
    assert r.resolve_ui_language("pa-IN") == "en"
    assert r.resolve_ui_language("ckb") == "en"  # via ku bridge, not full
    assert r.resolve_ui_language("as") == "bn"   # bridge to full pack
    assert r.resolve_ui_language("he-IL") == "he"  # chosen Hebrew stays
    assert r.fallback_chain("yi")[1] == "he"


def test_script_detection_broad():
    assert r.detect_script("ਪੰਜਾਬੀ") == "Guru"
    assert r.detect_script("বাংলা") == "Beng"
    assert r.detect_script("ქართული") == "Geor"
    assert "pa" in r.script_candidates("ਪੰਜਾਬੀ")["candidates"]


def test_translation_routing_free_first():
    assert r.translation_route("he", "ar")["route"] == "ima-native"
    assert r.translation_route("pa", "en")["cost"] == 0
    assert r.translation_route("tlh", "en")["route"] == "bridge+honest"


def test_priority_by_speakers():
    top = r.completeness_metrics()["next_by_speakers"]
    assert top[0] == "pa"  # Punjabi, largest not-yet-full
