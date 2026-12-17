import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from core.ima_presence import (Surface, SurfaceRegistry, ConsentScope,
                               authorize_action, HandoffToken,
                               ProvenanceEvent, default_registry)

def test_verified_requires_evidence():
    s = Surface("x", "pwa")
    try:
        s.declare("chat", "VERIFIED")
        assert False
    except ValueError:
        pass

def test_seeing_never_implies_acting():
    s = Surface("bg", "browserglass")
    cap = s.declare("see_screen", "VERIFIED", "frame observed")
    cap.lifecycle = "ACTIVE"
    consent = ConsentScope("ori", "bg", axes={"see_screen"})
    assert authorize_action(s, consent, "see_screen")[0]
    assert not authorize_action(s, consent, "act")[0]

def test_unverified_capability_blocked():
    s = Surface("bg", "browserglass")
    s.declare("act", "PLANNED", "code exists, no device")
    consent = ConsentScope("ori", "bg", axes={"act"})
    ok, reason = authorize_action(s, consent, "act")
    assert not ok and "not_verified" in reason

def test_consequential_needs_mandate():
    s = Surface("web", "pwa")
    cap = s.declare("act", "VERIFIED", "tested")
    cap.lifecycle = "ACTIVE"
    consent = ConsentScope("ori", "web", axes={"act"})
    assert not authorize_action(s, consent, "act", consequential="spend")[0]
    consent.consequential_mandate.add("spend")
    assert authorize_action(s, consent, "act", consequential="spend")[0]

def test_revocation_immediate():
    s = Surface("web", "pwa")
    cap = s.declare("chat", "VERIFIED", "live")
    cap.lifecycle = "ACTIVE"
    consent = ConsentScope("ori", "web", axes={"chat"})
    consent.revoke()
    assert not authorize_action(s, consent, "chat")[0]

def test_handoff_token():
    t = HandoffToken.issue("ori", "ima-web", "telegram")
    assert t.valid("telegram", t.signature())
    assert not t.valid("chrome", t.signature())
    assert not t.valid("telegram", "bad")

def test_provenance_verified_requires_evidence():
    try:
        ProvenanceEvent("web", "act", "scope", "", "VERIFIED")
        assert False
    except ValueError:
        pass

def test_default_registry_honest_matrix():
    m = default_registry().matrix()
    assert m["browserglass"]["see_screen"] == "PLANNED"
    assert m["universal-action-core"]["chat"] == "VERIFIED"
    assert m["telegram"]["chat"] == "UNKNOWN"

if __name__ == "__main__":
    for name, fn in sorted(globals().items()):
        if name.startswith("test_"):
            fn(); print("PASS", name)
