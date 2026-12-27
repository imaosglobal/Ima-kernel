"""Unified look + external-logo guard.

Regression (2026-12-27): Ori's installed app still showed the campaign
poster as its external logo. The campaign poster is brand/merchandise
only — never IMA herself, never a profile, never a logo/icon.
"""
import base64, hashlib, json, re, struct
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ICON_192 = "/Ima-kernel/icons/ima-character-20261227-192.png"
ICON_512 = "/Ima-kernel/icons/ima-character-20261227-512.png"
ICON_MASKABLE = "/Ima-kernel/icons/ima-character-20261227-maskable-512.png"

def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()

def png_size(data):
    assert data[:8] == b"\x89PNG\r\n\x1a\n"
    return struct.unpack(">II", data[16:24])

def icon_assets():
    text = (ROOT/"ima-ui/scripts/ima-character-icon-assets.mjs").read_text()
    out = {}
    for name, body in re.findall(r"'([^']+\.png)':\s*((?:'[^']*'\s*\+?\s*)+),", text):
        out[name] = base64.b64decode("".join(re.findall(r"'([^']*)'", body)))
    return out

def test_canonical_assets_exist_and_served_copies_match():
    assert sha(ROOT/"assets/ima-background-canonical.svg") == sha(ROOT/"ima-ui/public/ima-background.svg")
    assert (ROOT/"assets/ima-profile-canonical.svg").exists()

def test_manifests_point_at_versioned_png_character_logo():
    for name in ["manifest.json", "manifest.webmanifest"]:
        m = json.loads((ROOT/"ima-ui/public"/name).read_text())
        srcs = [i["src"] for i in m["icons"]]
        assert srcs == [ICON_192, ICON_512, ICON_MASKABLE]
        assert all(i["type"] == "image/png" for i in m["icons"])
        assert m["theme_color"] == "#100e26"
        for shortcut in m.get("shortcuts", []):
            assert [i["src"] for i in shortcut["icons"]] == [ICON_192]

def test_generated_png_icons_have_real_dimensions():
    assets = icon_assets()
    expected = {
        "ima-character-20261227-192.png": (192, 192),
        "ima-character-20261227-512.png": (512, 512),
        "ima-character-20261227-maskable-512.png": (512, 512),
        "apple-touch-icon.png": (180, 180),
        "favicon-64.png": (64, 64),
        "favicon-32.png": (32, 32),
    }
    assert set(assets) == set(expected)
    for name, size in expected.items():
        assert png_size(assets[name]) == size
    build = (ROOT/"ima-ui/package.json").read_text()
    assert "generate-character-icons.mjs" in build

def test_index_and_sw_use_character_png_not_campaign_or_svg():
    for rel in ["ima-ui/index.html", "index.html"]:
        h = (ROOT/rel).read_text()
        assert "apple-touch-icon.png" in h and "favicon-" in h
        assert "manifest.json?v=20261227-character" in h
        assert "ima-192.svg" not in h and "favicon.svg" not in h
    sw = (ROOT/"ima-ui/public/sw.js").read_text()
    assert "ima-shell-v14" in sw
    assert ICON_192 in sw and ICON_512 in sw and ICON_MASKABLE in sw
    assert "ima-192.svg" not in sw and "ima-512.svg" not in sw

def test_daily_doodle_never_replaces_character_favicon():
    doodle = (ROOT/"ima-ui/src/imaDoodle.js").read_text()
    assert "ima-character-20261227-192.png?doodle=" in doodle
    assert "doodleFaviconSvg(doodleFor(date))" not in doodle.split("applyDailyFavicon")[1]

def test_android_launcher_icon_is_character():
    for app in ["android/app", "android/ima-native-provider/app"]:
        manifest = (ROOT/app/"src/main/AndroidManifest.xml").read_text()
        assert 'android:icon="@mipmap/ic_launcher"' in manifest
        assert 'android:roundIcon="@mipmap/ic_launcher"' in manifest
        gradle = (ROOT/app/"build.gradle").read_text()
        assert "generateImaLauncherIcons" in gradle
        for density, size in [("mdpi",48),("hdpi",72),("xhdpi",96),("xxhdpi",144),("xxxhdpi",192)]:
            data = base64.b64decode((ROOT/app/f"src/main/icon-assets/ic_launcher-{density}.png.b64").read_text())
            assert png_size(data) == (size, size)

def test_no_campaign_poster_as_logo_anywhere():
    surfaces = [
        "ima-ui/index.html", "index.html",
        "ima-ui/public/manifest.json", "ima-ui/public/manifest.webmanifest",
        "ima-ui/public/sw.js", "ima-ui/src/imaDoodle.js",
        "android/app/src/main/AndroidManifest.xml",
        "android/ima-native-provider/app/src/main/AndroidManifest.xml",
    ]
    for rel in surfaces:
        text = (ROOT/rel).read_text().lower()
        assert "poster" not in text, rel
        assert "campaign" not in text or rel.endswith("sw.js"), rel

def test_site_background_and_face():
    css = (ROOT/"ima-ui/src/presence.css").read_text()
    assert "ima-background.svg" in css
    face = (ROOT/"ima-ui/src/imaFaceAsset.js").read_text()
    assert "SMILING WITH TEETH" in face and "data:image/jpeg;base64," in face

def test_legacy_svg_icons_are_full_body_character():
    for p in ["icons/ima-192.svg","icons/ima-512.svg","icons/ima-maskable-512.svg",
              "apple-touch-icon.svg","favicon.svg"]:
        t = (ROOT/"ima-ui/public"/p).read_text()
        assert t.startswith("<svg") and "data:image/jpeg;base64," in t
        assert "full-body character" in t or "אמא" in t
