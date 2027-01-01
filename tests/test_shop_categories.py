"""Shop presentation contract (Ori, 2027-01-01).

Every product and invention is shown like a product: a full scene
visual (never a missing/fallback icon), a category, and a price or an
honest price-TBD. Categories and price sorting exist in both views.
No fake checkout: inventions stay concept + interest only.
Text-level checks only; nothing here executes site code.
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[1]
INV_DATA = (ROOT / "ima-ui/src/services/inventions.js").read_text()
INV_UI = (ROOT / "ima-ui/src/InventionsSection.jsx").read_text()
STORE_UI = (ROOT / "ima-ui/src/StoreCommunity.jsx").read_text()
STORE_DATA = (ROOT / "ima-ui/src/services/storeAdapter.js").read_text()


def test_every_invention_has_category_and_scene():
    ids = re.findall(r"id: '([a-z0-9-]+)',\s+status: 'concept',\s+visual: '([a-z]+)', category: '([a-z]+)'", INV_DATA)
    ids += [(i, v, c) for i, c, v in re.findall(
        r"id: '([a-z0-9-]+)', category: '([a-z]+)',\s+status: 'concept',\s+visual: '([a-z]+)'", INV_DATA)]
    assert len(ids) >= 14, ids
    for _id, visual, category in ids:
        assert re.search(rf"^\s{{2}}{visual}:", INV_UI, re.M), f"no scene for visual {visual}"
        assert category in {"body", "health", "home", "digital", "concept"}


def test_categories_and_price_sort_in_both_views():
    for ui in (INV_UI, STORE_UI):
        assert "aria-pressed" in ui
        assert "'low'" in ui and "'high'" in ui
        assert "מחיר: מהנמוך לגבוה" in ui
    assert "INVENTION_CATEGORIES" in INV_DATA
    assert "inventionPriceKey" in INV_DATA


def test_every_product_has_category_price_visual():
    products = re.findall(r"\{ id: '([a-z0-9-]+)', visual: '([a-z]+)', color: '[^']+', category: '([a-z]+)', priceUsd: (\d+)", STORE_DATA)
    assert len(products) >= 13, products
    for _id, visual, _cat, price in products:
        assert int(price) > 0
        assert re.search(rf"{visual}:", STORE_UI), f"no shape for {visual}"


def test_no_fake_checkout_for_inventions():
    assert "inventionNotForSale" in INV_UI
    assert "registerInventionInterest" in INV_UI
    for banned in ("pay now", "add to cart", "hosted_checkout"):
        assert banned not in INV_UI.lower()
