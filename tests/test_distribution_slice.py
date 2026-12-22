"""Slice D tests: Telegram adapter routing/gates, manifest validity, MCP metadata.
Run: python3 -m unittest tests.test_distribution_slice -v  (from pr/ root)
"""
import json
import sys
import unittest
from pathlib import Path

PR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PR / "distribution" / "telegram"))
sys.path.insert(0, str(PR / "distribution" / "mcp"))

from ima_telegram_adapter import (  # noqa: E402
    CHILD_BLOCK_TEXT, CONSENT_TEXT, UNAVAILABLE_TEXT, ConsentStore,
    handle_update, hash_user_id, verify_webhook_secret,
)
from validate_server_json import validate  # noqa: E402


def upd(text, chat_type="private", uid=42):
    return {"message": {"text": text, "message_id": 1,
                        "chat": {"id": 7, "type": chat_type},
                        "from": {"id": uid, "first_name": "Test"}}}


def fake_ask(message, uid, age_band, brain_url):
    return f"IMA[{age_band}]: {message}"


class TelegramGates(unittest.TestCase):
    def setUp(self):
        self.store = ConsentStore()

    def send(self, text, **kw):
        return handle_update(upd(text, **kw), self.store, salt="s", ask=fake_ask)

    def test_no_consent_no_brain(self):
        self.assertEqual(self.send("hello")["text"], CONSENT_TEXT)
        self.assertEqual(self.send("/start")["text"], CONSENT_TEXT)

    def test_consent_then_age_then_brain(self):
        self.send("/agree")
        self.assertIn("how old", self.send("hello")["text"].lower())
        self.send("/adult")
        self.assertEqual(self.send("מה שלומך?")["text"], "IMA[adult]: מה שלומך?")

    def test_child_blocked_and_nothing_kept(self):
        self.send("/agree")
        self.assertEqual(self.send("10")["text"], CHILD_BLOCK_TEXT)
        self.assertEqual(self.store._state, {})

    def test_teen_mode_no_personal_memory_flag(self):
        seen = {}
        def ask(m, uid, band, url):
            seen["band"] = band
            return "ok"
        handle_update(upd("/agree"), self.store, salt="s", ask=ask)
        handle_update(upd("16"), self.store, salt="s", ask=ask)
        handle_update(upd("hi"), self.store, salt="s", ask=ask)
        self.assertEqual(seen["band"], "teen")

    def test_group_chat_no_brain_call(self):
        self.assertIn("private", self.send("hi", chat_type="group")["text"])

    def test_forget_always_works(self):
        self.send("/agree"); self.send("/adult"); self.send("hi")
        self.assertIn("Deleted", self.send("/forget")["text"])
        self.assertEqual(self.send("hi")["text"], CONSENT_TEXT)

    def test_brain_failure_is_honest(self):
        def boom(*a):
            raise RuntimeError("down")
        handle_update(upd("/agree"), self.store, salt="s", ask=boom)
        handle_update(upd("/adult"), self.store, salt="s", ask=boom)
        r = handle_update(upd("hi"), self.store, salt="s", ask=boom)
        self.assertEqual(r["text"], UNAVAILABLE_TEXT)

    def test_foreign_provider_never_presented_as_ima(self):
        import io
        from ima_telegram_adapter import _brain_ask
        class Resp(io.BytesIO):
            def __enter__(self): return self
            def __exit__(self, *a): return False
        def opener(req, timeout=0):
            return Resp(json.dumps({"provider": "some-other-ai",
                                    "response": "hi"}).encode())
        self.assertEqual(_brain_ask("hi", "tg_x", "adult", "https://x", opener),
                         UNAVAILABLE_TEXT)
        def opener_ok(req, timeout=0):
            return Resp(json.dumps({"provider": "ima-native",
                                    "response": "שלום"}).encode())
        self.assertEqual(_brain_ask("hi", "tg_x", "adult", "https://x", opener_ok),
                         "שלום")

    def test_webhook_secret_and_hashing(self):
        self.assertTrue(verify_webhook_secret("abc", "abc"))
        self.assertFalse(verify_webhook_secret("abc", ""))
        self.assertFalse(verify_webhook_secret(None, "abc"))
        self.assertNotIn("42", hash_user_id("42", "salt"))

    def test_no_token_in_code(self):
        src = (PR / "distribution/telegram/ima_telegram_adapter.py").read_text()
        self.assertNotRegex(src, r"\d{6,}:[A-Za-z0-9_-]{30,}")  # bot-token shape
        env = (PR / "distribution/telegram/.env.example").read_text()
        self.assertIn("REPLACE_WITH_BOTFATHER_TOKEN", env)


class Manifests(unittest.TestCase):
    def test_extension_manifest_next(self):
        m = json.loads((PR / "ima-chrome-extension/manifest.next.json").read_text())
        self.assertEqual(m["manifest_version"], 3)
        self.assertEqual(m["side_panel"]["default_path"], "sidepanel.html")
        self.assertIn("sidePanel", m["permissions"])
        self.assertNotIn("cookies", m["permissions"])
        self.assertNotIn("<all_urls>", m["permissions"] + m["host_permissions"])
        self.assertTrue((PR / "ima-chrome-extension/sidepanel.html").exists())
        js = (PR / "ima-chrome-extension/sidepanel.js").read_text()
        self.assertIn('provider !== "ima-native"', js)
        self.assertNotIn("innerHTML", js)

    def test_twa_templates_are_valid_json_with_placeholders(self):
        twa = json.loads((PR / "distribution/twa/twa-manifest.json").read_text())
        self.assertEqual(twa["host"], "imaosglobal.github.io")
        self.assertEqual(twa["startUrl"], "/Ima-kernel/")
        self.assertIn("REPLACE_WITH_PACKAGE_ID", twa["packageId"])
        links = json.loads((PR / "distribution/twa/assetlinks.json.template").read_text())
        self.assertEqual(links[0]["target"]["namespace"], "android_app")
        self.assertIn("REPLACE_WITH", links[0]["target"]["sha256_cert_fingerprints"][0])


class McpMetadata(unittest.TestCase):
    def test_server_json_valid_and_consistent(self):
        data = json.loads((PR / "distribution/mcp/server.json").read_text())
        self.assertEqual(validate(data), [])

    def test_validator_rejects_overclaim_shape(self):
        data = json.loads((PR / "distribution/mcp/server.json").read_text())
        data["description"] = "x" * 101
        data["remotes"] = [{"type": "streamable-http", "url": "http://insecure.example/mcp"}]
        self.assertGreaterEqual(len(validate(data)), 2)


if __name__ == "__main__":
    unittest.main()
