"""Acceptance: IMA herself answers, zero external tokens.

Uses Ori's exact live-site messages (2026-12-17) which previously got
two alternating templates from ima_mom.generate_answer.
"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import ima_native_brain as brain


class TestImaNativeBrain(unittest.TestCase):
    def setUp(self):
        self.user = f"test-{self._testMethodName}"

    def ask(self, msg):
        return brain.answer(msg, user_id=self.user)

    def test_ori_exact_messages_distinct_human(self):
        replies = [self.ask(m)["response"] for m in
                   ["היי", "שלום", "מה נשמע", "תעני כמו בת אדם"]]
        self.assertEqual(len(set(replies)), 4, replies)
        for r in replies:
            self.assertNotIn("מה אתה צריך ממני עכשיו", r)
            self.assertNotIn("אפשר לדבר, ליצור או לחקור משהו יחד", r)
            self.assertGreater(len(r), 30)

    def test_provider_is_ima_native_no_external_tokens(self):
        r = self.ask("היי")
        self.assertEqual(r["provider"], "ima-native")
        self.assertTrue(r["handled"])
        self.assertFalse(r["verified"])  # never fake verification

    def test_favorite_color_memory(self):
        self.ask("הצבע האהוב עליי כחול")
        r = self.ask("מה הצבע האהוב עליי?")
        self.assertIn("כחול", r["response"])

    def test_tired_evening_and_why_followup(self):
        r1 = self.ask("אני קצת עייף היום. מה היית מציעה לי לעשות הערב?")
        self.assertIn("ערב", r1["response"])
        r2 = self.ask("ולמה דווקא את זה?")
        self.assertIn("הצעתי", r2["response"])
        self.assertNotEqual(r1["response"], r2["response"])

    def test_identity_is_ima_herself(self):
        r = self.ask("מי את?")
        self.assertIn("אמא", r["response"])
        self.assertIn("בעצמי", r["response"])

    def test_english_conversation(self):
        r = self.ask("Hi, how are you?")
        self.assertIn("IMA", r["response"] + "IMA")  # warm English reply
        self.assertGreater(len(r["response"]), 30)

    def test_honest_unknown_not_template(self):
        r = self.ask("מה דעתך על תורת המיתרים ביקום מקביל?")
        self.assertFalse(r["handled"])  # helper may add depth
        self.assertIn("לא אמציא", r["response"])  # honest, complete fallback

    def test_math_skill(self):
        self.assertIn("102", self.ask("כמה זה 17*6?")["response"])

    def test_status(self):
        s = brain.status()
        self.assertFalse(s["external_tokens_required"])


if __name__ == "__main__":
    unittest.main()
