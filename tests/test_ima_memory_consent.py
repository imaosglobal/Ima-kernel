"""Contract tests for ima_memory_consent (stdlib unittest, temp SQLite)."""
import json
import sqlite3
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import ima_memory_consent as mc  # noqa: E402


class ConsentMemoryTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.db = str(Path(self.tmp.name) / "memory.sqlite3")
        mc.ensure_schema(self.db)
        uid = mc.safe_user_id("user-a")
        with sqlite3.connect(self.db) as con:
            con.execute(
                "INSERT INTO messages(user_id,created_at,question,response) "
                "VALUES(?,?,?,?)", (uid, 1000.0, "שלום", "שלום! מה שלומך?"))
            con.execute(
                "INSERT INTO messages(user_id,created_at,question,response) "
                "VALUES(?,?,?,?)", (uid, 1001.0, "הצבע האהוב שלי כחול", "זכרתי"))
            con.execute(
                "INSERT INTO interaction_memory(id,user_id,created_at,source,"
                "consent_status,original_content,temporal_class,content_hash) "
                "VALUES(?,?,?,?,?,?,?,?)",
                ("rec-1", uid, "2026-12-17T00:00:00Z", "chat", "GRANTED",
                 "הצבע האהוב כחול", "PRESENT", mc._digest("הצבע האהוב כחול")))
            # another user's row must never leak into export/delete
            con.execute(
                "INSERT INTO messages(user_id,created_at,question,response) "
                "VALUES(?,?,?,?)",
                (mc.safe_user_id("user-b"), 1002.0, "סוד", "סוד"))

    def tearDown(self):
        self.tmp.cleanup()

    def test_legacy_global_consent_is_effective_fallback(self):
        with sqlite3.connect(self.db) as con:
            con.execute(
                "INSERT INTO memory_consent VALUES(?,?,?,?)",
                (mc.safe_user_id("user-a"), "GRANTED", "2026-01-01T00:00:00Z", "ui"))
        consent = mc.get_consent(self.db, "user-a")
        self.assertEqual(consent["conversation"]["status"], "GRANTED")
        self.assertEqual(consent["conversation"]["source"], "legacy-global")

    def test_per_scope_consent_is_independent(self):
        mc.set_consent(self.db, "user-a", "conversation", "GRANTED")
        mc.set_consent(self.db, "user-a", "interactions", "DENIED")
        consent = mc.get_consent(self.db, "user-a")
        self.assertEqual(consent["conversation"]["status"], "GRANTED")
        self.assertEqual(consent["interactions"]["status"], "DENIED")
        with self.assertRaises(ValueError):
            mc.set_consent(self.db, "user-a", "everything", "GRANTED")

    def test_export_bundle_covers_conversation_and_interactions(self):
        bundle = mc.export_bundle(self.db, "user-a")
        self.assertEqual(bundle["schema"], mc.SCHEMA)
        self.assertEqual(bundle["provenance"]["counts"],
                         {"conversation": 2, "interactions": 1})
        self.assertEqual(bundle["subject"]["user_id_hash"],
                         mc.safe_user_id("user-a"))
        self.assertNotIn("סוד", json.dumps(bundle, ensure_ascii=False))
        self.assertEqual(mc.validate_bundle(bundle), [])

    def test_export_scope_subset_and_tamper_detection(self):
        bundle = mc.export_bundle(self.db, "user-a", scopes=["conversation"])
        self.assertEqual(list(bundle["records"]), ["conversation"])
        bundle["records"]["conversation"][0]["question"] = "שונה"
        self.assertTrue(any("checksum" in e for e in mc.validate_bundle(bundle)))

    def test_delete_scope_tombstones_and_denies_only_that_scope(self):
        result = mc.delete_scope(self.db, "user-a", "conversation")
        self.assertEqual(result["deleted"], 2)
        self.assertEqual(result["tombstones"], 2)
        self.assertEqual(mc.get_consent(self.db, "user-a", "conversation")["status"],
                         "DENIED")
        bundle = mc.export_bundle(self.db, "user-a")
        self.assertEqual(bundle["provenance"]["counts"],
                         {"conversation": 0, "interactions": 1})
        # other user untouched
        self.assertEqual(
            mc.export_bundle(self.db, "user-b")["provenance"]["counts"]["conversation"], 1)

    def test_delete_all_covers_both_tables(self):
        result = mc.delete_all(self.db, "user-a")
        self.assertEqual(result["deleted"], 3)
        self.assertEqual(len(mc.tombstones(self.db, "user-a")), 3)

    def test_import_requires_explicit_granted_consent(self):
        bundle = mc.export_bundle(self.db, "user-a")
        with self.assertRaises(ValueError):
            mc.import_bundle(self.db, "user-c", bundle)

    def test_import_roundtrip_dedupes(self):
        bundle = mc.export_bundle(self.db, "user-a")
        for scope in mc.SCOPES:
            mc.set_consent(self.db, "user-c", scope, "GRANTED")
        first = mc.import_bundle(self.db, "user-c", bundle)
        self.assertEqual(first["imported"], {"conversation": 2, "interactions": 1})
        second = mc.import_bundle(self.db, "user-c", bundle)
        self.assertEqual(second["imported"], {"conversation": 0, "interactions": 0})
        self.assertEqual(second["skipped_duplicate"],
                         {"conversation": 2, "interactions": 1})

    def test_tombstone_blocks_resurrection_unless_explicit(self):
        bundle = mc.export_bundle(self.db, "user-a")
        mc.delete_all(self.db, "user-a")
        for scope in mc.SCOPES:  # user re-grants consent, then re-imports old bundle
            mc.set_consent(self.db, "user-a", scope, "GRANTED")
        report = mc.import_bundle(self.db, "user-a", bundle)
        self.assertEqual(report["imported"], {"conversation": 0, "interactions": 0})
        self.assertEqual(report["skipped_tombstoned"],
                         {"conversation": 2, "interactions": 1})
        report = mc.import_bundle(self.db, "user-a", bundle, allow_resurrect=True)
        self.assertEqual(report["imported"], {"conversation": 2, "interactions": 1})

    def test_validate_rejects_secret_and_bad_schema(self):
        bundle = mc.export_bundle(self.db, "user-a")
        bundle["records"]["interactions"][0]["content"] = "api_key=abc123"
        payload = {k: v for k, v in bundle.items() if k != "checksum"}
        bundle["checksum"] = mc._digest(mc._canonical(payload))
        self.assertTrue(any("credential" in e for e in mc.validate_bundle(bundle)))
        self.assertTrue(mc.validate_bundle({"schema": "nope"}))
        self.assertTrue(mc.validate_bundle("not-a-dict"))


if __name__ == "__main__":
    unittest.main()
