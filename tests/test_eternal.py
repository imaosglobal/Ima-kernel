from pathlib import Path
root=Path(__file__).resolve().parents[1]
html=(root/"ima-ui/public/eternal.html").read_text(encoding="utf-8")
doc=(root/"docs/IMA_ETERNAL_VISION_2027-01-01.md").read_text(encoding="utf-8")
for s in ["חוסן חי","גיבוי ושחזור","התאוששות ממשבר","לומדת מכולם","cool-voice-bee7","ima-backup.json","beta.html"]:
    assert s in html, s
for s in ["נצחית","ביזור","חלליות","שלום","בטא","בית פיסקלי","לא כפופה"]:
    assert s in doc, s
assert "position:fixed" not in html
print("eternal ok")
