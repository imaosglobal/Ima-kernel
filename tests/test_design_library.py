import json, pathlib
root = pathlib.Path(__file__).resolve().parents[1]
pub = root / "ima-ui" / "public"
d = json.loads((pub / "ima-design.json").read_text())
assert d["components"] and d["templates"] and d["rules"]
css = (pub / "ima-design.css").read_text()
for cls in ["ima-btn", "ima-card", "ima-chip", "ima-input", "ima-hero", "ima-brick-road"]:
    assert cls in css, cls
html = (pub / "design-library.html").read_text()
assert "ima-design.css" in html and "IMADesign" in html and 'dir="rtl"' in html
a=json.loads((pub/"ima-design-archive.json").read_text())
assert a["eternal"] and [y["year"] for y in a["years"]]==[2025,2026,2027] and a["connections"] and a["bestSymbol"]
assert d["archive"]["file"]=="ima-design-archive.json" and all("year" in c for c in d["components"])
assert "הארכיון הנצחי" in html and "archive" in (pub/"ima-design.js").read_text()
print("design library ok", len(d["components"]), "components")
