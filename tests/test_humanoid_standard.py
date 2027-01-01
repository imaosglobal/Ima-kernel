import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]

def test_spec_honest_not_adopted():
    t = (ROOT / "docs/IMA_HUMANOID_STANDARD.md").read_text(encoding="utf-8")
    for s in ["not adopted", "No IMA humanoid robot exists", "Consent", "Generations", "Partners"]:
        assert s in t

def test_conformance_json():
    d = json.loads((ROOT / "docs/ima-humanoid-conformance.json").read_text(encoding="utf-8"))
    assert d["honesty"]["adopted_by_any_body"] is False
    assert d["honesty"]["robot_exists"] is False
    assert "consent-before-touch" in d["must"]
    assert [g["id"] for g in d["generations"]] == [0, 1, 2, 3, 1000]

def test_public_page_honest():
    t = (ROOT / "ima-ui/public/robot-standard.html").read_text(encoding="utf-8")
    for s in ["לא מאומץ", "אין רובוט עדיין", "לא למכירה", "הסכמה לפני מגע"]:
        assert s in t
    assert "קנה עכשיו" not in t

def test_invention_pointer_rights():
    t = (ROOT / "creator/inventions/ima-humanoid-robot/STANDARD.md").read_text(encoding="utf-8")
    assert "אורי כהן" in t and "פרסום אינו רישיון" in t


def test_places_professions_learning_v02():
    t = (ROOT / "docs/IMA_HUMANOID_STANDARD.md").read_text(encoding="utf-8")
    for s in ["Hospital and clinic", "Hotel and lodging", "Airport and transport",
              "Ordinary home", "Regulated professions", "learning pipeline",
              "Context isolation", "Consciousness is not claimed"]:
        assert s in t

def test_conformance_v02_honest_inner_life():
    d = json.loads((ROOT / "docs/ima-humanoid-conformance.json").read_text(encoding="utf-8"))
    assert d["version"].startswith("0.")
    assert "hospital-clinic" in d["place_profiles"]
    assert "airport-transport" in d["place_profiles"]
    assert d["inner_life_honesty"]["consciousness_claimed"] is False
    assert d["inner_life_honesty"]["proven_agi_claimed"] is False
    assert d["honesty"]["robot_exists"] is False

def test_public_page_places_and_consciousness():
    t = (ROOT / "ima-ui/public/robot-standard.html").read_text(encoding="utf-8")
    for s in ["בית חולים", "בית מלון", "שדה תעופה", "תודעה לא נטענת", "כל מקצוע"]:
        assert s in t


def test_medical_super_assistant_v03():
    t=(ROOT/"docs/IMA_HUMANOID_STANDARD.md").read_text(encoding="utf-8")
    for s in ["Super-doctor","super-assistant","triage support","licensed human","called a doctor","red-flag"]:
        assert s in t
    d=json.loads((ROOT/"docs/ima-humanoid-conformance.json").read_text(encoding="utf-8"))
    assert d["version"].startswith("0.3")
    m=d["medical_super_assistant"]
    assert m["diagnosis_by_robot"] is False and m["called_doctor"] is False
    assert m["licensed_human_responsible"] is True
    h=(ROOT/"ima-ui/public/robot-standard.html").read_text(encoding="utf-8")
    assert "רופאת־על" in h and "היא לא רופאה" in h
