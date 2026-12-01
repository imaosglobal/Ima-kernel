import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
POLICY = ROOT / ".ima" / "policies" / "CARE_AND_RESTORATION_POLICY.json"
LOOP = ROOT / ".ima" / "loop" / "unified_loop.py"

class CareAndRestorationPolicyTests(unittest.TestCase):
    def test_policy_is_canonical_and_complete(self):
        data = json.loads(POLICY.read_text(encoding="utf-8"))
        self.assertEqual(data["status"], "canonical")
        self.assertIn("NOTICE", data["care_cycle"])
        self.assertIn("PROTECT_WITHIN_AUTHORITY", data["care_cycle"])
        self.assertIn("RESTORE_AGENCY", data["care_cycle"])
        self.assertIn("FOLLOW_UP", data["care_cycle"])
        self.assertIn("child_first_rules", data)
        self.assertIn("self_care_rule", data)
        self.assertIn("canonical_loop_integration", data)

    def test_unified_loop_references_policy(self):
        text = LOOP.read_text(encoding="utf-8")
        self.assertIn("CARE_AND_RESTORATION_POLICY.json", text)
        self.assertIn("care_and_restoration_rule", text)
        self.assertIn("restoration_targets", text)

if __name__ == "__main__":
    unittest.main()
