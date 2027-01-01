from pathlib import Path
root=Path(__file__).resolve().parents[1]
html=(root/"ima-ui/public/robot.html").read_text(encoding="utf-8")
actions=(root/"creator/inventions/ima-humanoid-robot/ACTIONS.md").read_text(encoding="utf-8")
daily=(root/"creator/inventions/ima-humanoid-robot/DAILY_ACTIONS.md").read_text(encoding="utf-8")
for word in ["מעירה בעדינות","מצעים","בוחרת בגדים","להתלבש בכבוד","מצחצחת שיניים","מטפלת בשיער","בלי הסכמה אין מגע","דור 1000"]:
    assert word in html, word
for word in ["קימה עדינה","מיטה ומצעים","הלבשה","שיניים","שיער","פרטיות, כבוד ובטיחות"]:
    assert word in actions and word in daily, word
assert "לא מוצר, לא למכירה" in html
assert "checkout" not in html.lower()
print("robot daily actions: ok")
