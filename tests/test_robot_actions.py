from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = (ROOT / "ima-ui/public/robot.html").read_text(encoding="utf-8")
SPEC = (ROOT / "creator/inventions/ima-humanoid-robot/ACTIONS.md").read_text(encoding="utf-8")


def test_eight_exact_stages_present():
    for title in ["מבקשת רשות", "היד נחה בכף שלה", "ממפה חמש ציפורניים",
                  "יעד לכל ציפורן", "רק קצה הציפורן נכנס", "שלושה שומרים עוצרים",
                  "שבבים לתא סגור", "דיווח פשוט"]:
        assert title in PAGE, title


def test_safety_and_honesty():
    for phrase in ["העור לעולם לא פוגש להב", "אי־ודאות", "לא למכירה",
                   "לא מאבחנת", "מפנה לרופא", "בהסכמה"]:
        assert phrase in PAGE, phrase
    assert "אין מחיר" in PAGE


def test_all_actions_present():
    for title in ["מדברת ומקשיבה", "מחבקת ועוזרת בבית", "עורכת תמונות",
                  "מלמדת ויוצרת", "שומרת על הבית", "מחברת הכול",
                  "מלווה בחוץ", "מתעדכנת ומתקנת"]:
        assert title in PAGE, title


def test_spec_matches_page():
    for phrase in ["שמונה שלבים", "0.05–0.15", "±0.2", "אורי כהן", "1000 חזון"]:
        assert phrase in SPEC, phrase
    assert "overflow" not in PAGE
