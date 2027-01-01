"""IMA humanoid robot concept: filed, shown as product, honest limits."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def test_robot_filed_with_rights_and_honest_status():
    doc = read("creator/inventions/ima-humanoid-robot/README.md")
    for needle in [
        "Ori Cohen", "2027-01-01", "concept only", "not for sale",
        "All rights reserved", "Publication here is not", "MIT",
        "הסכמה לפני מגע", "דור 1000", "מחיר עוד לא נקבע",
        "קוצץ חמש הציפורניים", "פרלקסה מלאה", "מתמטיקה יחסית",
    ]:
        assert needle in doc, needle


def test_robot_in_shop_with_visual_category_and_no_fake_price():
    data = read("ima-ui/src/services/inventions.js")
    assert "id: 'ima-humanoid-robot'" in data
    assert "visual: 'humanoid'" in data
    assert "category: 'digital'" in data
    assert "priceTbd: true" in data.split("ima-humanoid-robot")[1].split("},")[0]
    section = read("ima-ui/src/InventionsSection.jsx")
    assert "humanoid:" in section
    assert "#ffd97a" in section  # golden heart in the product scene


def test_robot_indexed():
    index = read("creator/inventions/README.md")
    assert "ima-humanoid-robot/" in index
    assert "הרובוט ההומנואיד של אמא" in index
