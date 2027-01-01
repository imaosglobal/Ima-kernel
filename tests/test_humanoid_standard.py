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
