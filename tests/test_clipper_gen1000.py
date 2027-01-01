"""Clipper generation 1000 product presentation (Ori, 2027-01-01).

Honest concept: image, spec, generations, category, prices as
estimates, generation 1000 with no invented price, never for sale.
"""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]
PAGE = (ROOT / "ima-ui/public/clipper-gen1000.html").read_text(encoding="utf-8")
SVG = (ROOT / "ima-ui/public/clipper-gen1000.svg").read_text(encoding="utf-8")
SPEC = (ROOT / "creator/inventions/automatic-nail-clipper/GEN1000.md").read_text(encoding="utf-8")
DATA = (ROOT / "ima-ui/src/services/inventions.js").read_text(encoding="utf-8")
SECTION = (ROOT / "ima-ui/src/InventionsSection.jsx").read_text(encoding="utf-8")


def test_page_shows_gen1000_honestly():
    assert "דור 1000" in PAGE and "יד שמחזיקה יד" in PAGE
    assert "לא מוצר, לא למכירה" in PAGE
    assert "אין הזמנה ואין תשלום" in PAGE
    assert 'src="clipper-gen1000.svg"' in PAGE
    assert "checkout" not in PAGE.lower()


def test_generations_categories_prices():
    for gen in ["דור 1", "דור 2", "דור 3", "דור 4", "דור 1000", "וממנו הלאה"]:
        assert gen in PAGE and gen in DATA
    assert "גוף וטיפוח" in PAGE
    assert "₪394" in PAGE and "₪2,621" in PAGE
    assert "אין מחיר" in PAGE  # gen1000: no invented price
    assert "priceTbd: true" in DATA


def test_shop_card_links_product_page():
    assert "productPage: 'clipper-gen1000.html'" in DATA
    assert "generations" in SECTION and "inv.productPage" in SECTION
    assert "category: 'body'" in DATA


def test_spec_and_image():
    assert "אורי כהן" in SPEC and "כל הזכויות שמורות" in SPEC
    assert "לא למכירה" in SPEC
    assert SVG.startswith("<svg") and "דור 1000" in SVG
