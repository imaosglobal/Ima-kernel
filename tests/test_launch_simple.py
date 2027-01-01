import pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]
def read(p): return (ROOT / p).read_text(encoding="utf-8")
def test_dock_four_tabs():
    s = read("ima-ui/src/PublicApp.jsx")
    assert "photo-tab" not in s and "film-tab" not in s and "app-tab" not in s
    assert "world-tab" in s
def test_less_text():
    s = read("ima-ui/src/PublicApp.jsx")
    assert "presence-sub" not in s
    c = read("ima-ui/public/ima-connect.js")
    assert "icGithub" not in c and "CORE=" in c
def test_simple_four_doors():
    s = read("ima-ui/public/simple.html")
    assert s.count("['💬'") == 2 and "living-photo" not in s and "donate-he" not in s
