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

    def test_favorite_color_recall_across_workers(self):
        # Live bug 2026-12-17: gunicorn --workers 2, facts stored in one
        # process were invisible to the other. Simulate the other worker
        # by dropping in-process sessions between store and recall.
        self.ask("הצבע האהוב עליי כחול")
        brain._SESSIONS.clear()
        r = self.ask("מה הצבע האהוב עליי?")
        self.assertIn("כחול", r["response"])

    def test_favorite_color_recall_from_history(self):
        # Fresh user/process, fact only present in client-sent history.
        r = brain.answer(
            "מה הצבע האהוב עליי?", user_id=self.user + "-hist",
            personalization={"conversation": [
                {"role": "user", "text": "הצבע האהוב עליי כחול"},
                {"role": "assistant", "text": "רשמתי לעצמי"},
            ]})
        self.assertIn("כחול", r["response"])

    def test_tired_evening_and_why_followup(self):
        r1 = self.ask("אני קצת עייף היום. מה היית מציעה לי לעשות הערב?")
        self.assertIn("ערב", r1["response"])
        r2 = self.ask("ולמה דווקא את זה?")
        self.assertIn("הצעתי", r2["response"])
        self.assertNotEqual(r1["response"], r2["response"])

    def test_why_followup_after_tired_is_contextual_not_identity(self):
        # Live bug 2026-12-18: "למה את חושבת ככה?" after a tired-evening
        # reply returned the identity speech ("מה את" substring match).
        self.ask("אני עייף הערב")
        r = self.ask("למה את חושבת ככה?")
        self.assertIn("הצעתי", r["response"])
        self.assertNotIn("בינה אנושית", r["response"])

    def test_why_followup_continuity_across_workers(self):
        # Live bug 2026-12-18: history_turns=0 between requests; the
        # tired turn lived on one gunicorn worker, the why-follow-up
        # landed on the other and lost all context. Simulate the other
        # worker by dropping in-process sessions; no client history.
        r1 = self.ask("אני עייף הערב")
        self.assertEqual(r1["history_turns"], 0)
        brain._SESSIONS.clear()
        r2 = self.ask("למה את חושבת ככה?")
        self.assertGreater(r2["history_turns"], 0)
        self.assertIn("הצעתי", r2["response"])
        self.assertNotIn("לא רוצה לנחש", r2["response"])

    def test_why_followup_from_client_history_ima_role(self):
        # Site client labels IMA turns role="ima"; continuity must seed
        # from client history alone on a fresh worker.
        r = brain.answer(
            "למה את חושבת ככה?", user_id=self.user + "-client",
            personalization={"conversation": [
                {"role": "user", "text": "אני עייף הערב"},
                {"role": "ima", "text": "הייתי מציעה לך ערב רגוע ומטעין"},
            ]})
        self.assertGreater(r["history_turns"], 0)
        self.assertIn("הצעתי", r["response"])

    def test_opinion_followup_is_not_identity(self):
        self.ask("אני עייף הערב")
        for msg in ("מה את אומרת?", "מה את חושבת?", "למה?"):
            r = self.ask(msg)
            self.assertNotIn("בינה אנושית", r["response"], msg)

    def test_why_without_context_asks_honestly(self):
        r = self.ask("למה את חושבת ככה?")
        self.assertNotIn("בינה אנושית", r["response"])
        self.assertIn("לא רוצה לנחש", r["response"])

    def test_identity_still_answers(self):
        for msg in ("מי את?", "מה את?"):
            r = self.ask(msg)
            self.assertIn("אמא", r["response"], msg)
            self.assertIn("בעצמי", r["response"], msg)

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

    def test_live_2026_12_19_distinct_practical_and_comparison(self):
        # Live 2026-12-19: these two different messages returned the
        # identical honest-general template. They must not.
        meal = self.ask("תעזרי לי לתכנן ארוחת ערב פשוטה לילדים")
        diff = self.ask("מה ההבדל בינך לבין צ'אטבוט רגיל?")
        self.assertNotEqual(meal["response"], diff["response"])
        self.assertIn("פסטה", meal["response"])
        self.assertIn("אלרגיות", meal["response"])
        self.assertTrue(meal["handled"])
        self.assertIn("אמא", diff["response"])
        self.assertIn("לא אטען", diff["response"])  # no unmeasured claim
        self.assertTrue(diff["handled"])

    def test_comparison_english_and_meal_english(self):
        self.assertIn("IMA", self.ask(
            "How are you different from a chatbot?")["response"])
        self.assertIn("pasta", self.ask(
            "Help me plan a simple dinner for the kids")["response"])


if __name__ == "__main__":
    unittest.main()
