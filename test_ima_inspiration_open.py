from ima_inspiration_open import SOURCES, Adoption, can_adopt, open_guardrails, next_source

def test_sources_cover_open_and_closed_winners():
    names = [s[0] for s in SOURCES]
    for n in ["ICQ/WhatsApp","ChatGPT","Muse","Wikipedia","Linux","Blender","Signal"]:
        assert n in names
    assert all(len(s)==4 and all(s) for s in SOURCES)

def test_never_closed_guardrails():
    g = open_guardrails()
    assert g["code_open"] and g["fork_allowed"] and g["memory_exportable"]
    assert g["personal_never_publishes"] and g["no_dark_patterns"]

def test_adopt_only_measured():
    assert can_adopt(Adoption("Duolingo","daily win","gentle doodle","d7",0.1))[0]
    assert not can_adopt(Adoption("Duolingo","daily win","gentle doodle","d7",None))[0]
    assert not can_adopt(Adoption("X","y","z","m",-0.1))[0]

def test_dark_and_closing_rejected_even_if_gain():
    assert not can_adopt(Adoption("X","guilt streak","guilt","d7",0.5,dark_pattern=True))[0]
    assert not can_adopt(Adoption("X","lock-in","closed","rev",0.5,closes_ima=True))[0]

def test_inspiration_never_ends():
    assert next_source([]) == SOURCES[0][0]
    assert next_source([s[0] for s in SOURCES]) is None

if __name__ == "__main__":
    test_sources_cover_open_and_closed_winners(); test_never_closed_guardrails()
    test_adopt_only_measured(); test_dark_and_closing_rejected_even_if_gain()
    test_inspiration_never_ends(); print("5/5")
