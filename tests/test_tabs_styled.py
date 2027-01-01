"""Regression guard: bottom tabs are never bare unstyled links (Ori 2027-01-01).

Root cause was malformed nested CSS in world.html, so its tab links fell
back to default blue underlined links, unlike the main site dock. The fix
is one shared guard in ima-connect.js, which both tab surfaces load:
the main app (ima-ui/index.html) and the world (ima-ui/public/world.html).
This test fails if the guard, its critical rules, or either loader goes away.
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[1]
CONNECT = (ROOT / "ima-ui/public/ima-connect.js").read_text(encoding="utf-8")
WORLD = (ROOT / "ima-ui/public/world.html").read_text(encoding="utf-8")
INDEX = (ROOT / "ima-ui/index.html").read_text(encoding="utf-8")
PUBLIC_APP = (ROOT / "ima-ui/src/PublicApp.jsx").read_text(encoding="utf-8")


def test_shared_guard_present():
    assert "IMA-TABS-GUARD" in CONNECT
    assert "ima-tabs-guard" in CONNECT


def test_world_tabs_never_bare_links():
    for rule in (
        "nav.tabs a,nav.tabs a:link,nav.tabs a:visited",
        "color:#fff!important",
        "text-decoration:none!important",
        "background:rgba(46,26,82,.92)!important",
        "border-radius:999px!important",
        "min-height:44px!important",
        "display:inline-flex!important",
        "nav.tabs a[aria-current]",
        "linear-gradient(135deg,#f7cf6b,#e08a1e)!important",
    ):
        assert rule in CONNECT, rule


def test_main_dock_tabs_styled_including_link_tabs():
    for rule in (
        ".ima-tabs.presence-dock .tab",
        ".ima-tabs.presence-dock a.tab:link",
        ".ima-tabs.presence-dock a.tab:visited",
        ".ima-tabs.presence-dock .tab.active",
    ):
        assert rule in CONNECT, rule
    # The main dock really has link tabs (world/editors) beside button tabs.
    assert 'className="ima-tabs presence-dock"' in PUBLIC_APP
    assert 'className="tab world-tab"' in PUBLIC_APP


def test_every_tab_surface_loads_the_guard():
    assert 'class="tabs"' in WORLD and "ima-connect.js" in WORLD
    assert "ima-connect.js" in INDEX
    # No other public page may grow a nav.tabs dock without the guard.
    for page in (ROOT / "ima-ui/public").glob("*.html"):
        html = page.read_text(encoding="utf-8", errors="ignore")
        if re.search(r'<nav[^>]+class="[^"]*\btabs\b', html):
            assert "ima-connect.js" in html, page.name


if __name__ == "__main__":
    test_shared_guard_present()
    test_world_tabs_never_bare_links()
    test_main_dock_tabs_styled_including_link_tabs()
    test_every_tab_surface_loads_the_guard()
    print("tabs-styled: 4/4 passed")
