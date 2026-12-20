"""Character single-source + measurable traffic loop (2026-12-20)."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HEYGEN = "dynamic.heygen.ai"


def read(p):
    return (ROOT / p).read_text(encoding="utf-8")


def test_app_surfaces_use_single_character_source():
    for p in ("ima-ui/src/PublicApp.jsx", "ima-ui/src/StoreCommunity.jsx", "ima-ui/src/App.jsx"):
        src = read(p)
        assert "IMA_CHARACTER.referenceImageUrl" in src, p
        assert HEYGEN not in src, f"hardcoded character URL in {p}"


def test_campaign_shows_canonical_character_and_attributed_cta():
    html = read("ima-ui/public/campaign.html")
    assert HEYGEN in html and "og:image" in html
    assert 'class="head"' not in html.split("</style>")[1]
    assert "ref=campaign" in html and "utm_campaign=ima-launch" in html


def test_analytics_carries_attribution_and_server_accepts_funnel_events():
    js = read("ima-ui/src/services/analytics.js")
    assert "ima-attribution" in js and "utm_campaign" in js
    app = read("app.py")
    assert '"invite_family"' in app and '"login"' in app
    pub = read("ima-ui/src/PublicApp.jsx")
    assert "ref=share" in pub and "ima_share_clicked" in pub


def test_readme_first_screen_has_face_cta_and_honesty():
    head = read("README.md")[:2000]
    assert HEYGEN in head and "Talk to her now" in head
    assert "ref=github-readme" in head and "What is not yet" in head
