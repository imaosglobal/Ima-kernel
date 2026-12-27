"""Unified look assets: one background, one smiling face, everywhere."""
import hashlib, json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()

def test_canonical_assets_exist_and_served_copies_match():
    assert sha(ROOT/"assets/ima-background-canonical.svg") == sha(ROOT/"ima-ui/public/ima-background.svg")
    assert (ROOT/"assets/ima-profile-canonical.svg").exists()

def test_manifests_point_at_png_logo():
    for name in ["manifest.json", "manifest.webmanifest"]:
        m = json.loads((ROOT/"ima-ui/public"/name).read_text())
        srcs = [i["src"] for i in m["icons"]]
        assert "/Ima-kernel/icons/ima-512.svg" in srcs
        assert "/Ima-kernel/icons/ima-maskable-512.svg" in srcs
        assert m["theme_color"] == "#100e26"
        for i in m["icons"]:
            assert (ROOT/"ima-ui/public"/i["src"].replace("/Ima-kernel/","")).exists()

def test_index_uses_new_look():
    h = (ROOT/"ima-ui/index.html").read_text()
    assert "apple-touch-icon.svg" in h and "favicon.svg" in h
    assert "ima-background.svg" in h  # og/twitter image = dawn galaxy

def test_site_background_and_face():
    css = (ROOT/"ima-ui/src/presence.css").read_text()
    assert "ima-background.svg" in css
    face = (ROOT/"ima-ui/src/imaFaceAsset.js").read_text()
    assert "SMILING WITH TEETH" in face and "data:image/jpeg;base64," in face

def test_icons_are_svg_data_uri():
    for p in ["icons/ima-192.svg","icons/ima-512.svg","icons/ima-maskable-512.svg",
              "apple-touch-icon.svg","favicon.svg"]:
        t=(ROOT/"ima-ui/public"/p).read_text()
        assert t.startswith("<svg") and "data:image/jpeg;base64," in t
