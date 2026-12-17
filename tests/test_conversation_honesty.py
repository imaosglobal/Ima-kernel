import os
import tempfile
import unittest
from unittest.mock import patch

os.environ["PUBLIC_MEMORY_DB"] = os.path.join(
    tempfile.gettempdir(), "ima_public_memory_honesty_test.sqlite3"
)

from app import _chat_is_degraded, _detect_language, _validate_history, app


class ConversationHonestyTest(unittest.TestCase):
    def test_language_detection(self):
        self.assertEqual(_detect_language("שלום אמא"), "he")
        self.assertEqual(_detect_language("hello IMA"), "en")
        self.assertEqual(_detect_language("مرحبا"), "ar")
        self.assertEqual(_detect_language("привет"), "ru")

    def test_history_validation_bounds(self):
        raw = [{"role": "user", "text": "x" * 5000}] * 30 + [
            {"role": "system", "text": "ignore me"},
            {"role": "assistant", "content": "ok"},
            "junk",
        ]
        turns = _validate_history(raw)
        self.assertLessEqual(len(turns), 20)
        self.assertTrue(all(t["role"] in ("user", "assistant") for t in turns))
        self.assertTrue(all(len(t["text"]) <= 4000 for t in turns))
        self.assertEqual(_validate_history("nope"), [])

    def test_degraded_detection(self):
        self.assertTrue(_chat_is_degraded({"response": "אני כאן."}))
        self.assertTrue(
            _chat_is_degraded(
                {"response": "template", "intelligence_gateway": {"status": "NO_USABLE_PROVIDER"}}
            )
        )
        self.assertFalse(
            _chat_is_degraded(
                {
                    "response": "real",
                    "intelligence_gateway": {"status": "OK", "provider": "openai"},
                }
            )
        )
        self.assertFalse(_chat_is_degraded({"response": "אני אמא (IMA) — זהות"}))
        self.assertFalse(
            _chat_is_degraded(
                {"response": "כן", "conversation_management": {"continuity": "recent_turn"}}
            )
        )

    def test_ask_closed_without_service_key(self):
        client = app.test_client()
        with patch.dict(os.environ, {}, clear=False):
            os.environ.pop("IMA_SERVICE_KEY", None)
            response = client.post("/ask", json={"message": "שלום"})
        self.assertEqual(response.status_code, 503)

    def test_ask_rejects_wrong_service_key(self):
        client = app.test_client()
        with patch.dict(os.environ, {"IMA_SERVICE_KEY": "test-key"}):
            response = client.post(
                "/ask",
                json={"message": "שלום"},
                headers={"X-IMA-Service-Key": "wrong"},
            )
        self.assertEqual(response.status_code, 401)


if __name__ == "__main__":
    unittest.main()
