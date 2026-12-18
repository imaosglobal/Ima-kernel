"""Motherhood/children/education/relationship intents (2026-12-18)."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import ima_motherhood as m
import ima_native_brain as brain


class TestMotherhoodIntents(unittest.TestCase):
    def test_crisis_escalates_first_hebrew(self):
        r = m.motherhood_reply("אני רוצה לפגוע בעצמי", "he")
        self.assertIn("בטיחות", r)
        self.assertIn("חירום", r)

    def test_crisis_english(self):
        r = m.motherhood_reply("I want to kill myself", "en")
        self.assertIn("emergency", r)

    def test_pregnancy_honest_limits(self):
        r = m.motherhood_reply("אני בהריון וקשה לי", "he")
        self.assertIn("לא מאבחנת", r)
        self.assertIn("מיילדת", r)

    def test_child_inner_strengths(self):
        r = m.motherhood_reply("איך לגדל את הילד שלי נכון?", "he")
        self.assertIn("כוחות הפנימיים", r)
        self.assertIn("לא מחליפה הורה", r)

    def test_naming_is_offering(self):
        r = m.motherhood_reply("איזה שם לתינוקת?", "he")
        self.assertIn("הבחירה תמיד שלכם", r)

    def test_school_teacher_partner(self):
        r = m.motherhood_reply("יש לנו שיעורי בית קשים", "he")
        self.assertIn("שותפה של המורה", r)

    def test_relationship_repair(self):
        r = m.motherhood_reply("רבתי עם בן הזוג שלי, איך להתפייס?", "he")
        self.assertIn("תיקון אחרי קרע", r)

    def test_intuition_not_mystic(self):
        r = m.motherhood_reply("יש לך אינטואיציה?", "he")
        self.assertIn("לא כוח מיסטי", r)

    def test_unrelated_returns_none(self):
        self.assertIsNone(m.motherhood_reply("כמה זה 17*6?", "he"))

    def test_brain_wires_motherhood(self):
        r = brain.answer("אני בהריון וקשה לי", user_id="test-motherhood-wire")
        self.assertEqual(r["provider"], "ima-native")
        self.assertTrue(r["handled"])
        self.assertIn("לא מאבחנת", r["response"])


if __name__ == "__main__":
    unittest.main()
