import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

class TestIdentityBinding(unittest.TestCase):
    def test_identity_binding_is_canonical_and_complete(self):
        p = ROOT / ".ima" / "identity" / "IDENTITY_BINDING.json"
        data = json.loads(p.read_text(encoding="utf-8"))
        self.assertEqual(data["status"], "canonical")
        self.assertEqual(data["identity_source"], "IMA_IDENTITY.md")
        for key in (
            "core","conversation","memory","learning","self_design",
            "web_product","mobile_and_device","providers_and_tools",
            "research","care","distribution","analytics_and_feedback",
            "documentation_and_tests","future_surfaces"
        ):
            self.assertIn(key, data["identity_expression_surfaces"])
        self.assertIn("micro_surface_rule", data)
        self.assertIn("human_control_rule", data)
        self.assertEqual(
            data["change_protocol"],
            ["observe","identify_gap","propose","simulate_or_patch","test",
             "verify","compare_with_baseline","accept_or_reject","record","learn"]
        )

    def test_identity_source_exists(self):
        self.assertTrue((ROOT / "IMA_IDENTITY.md").exists())
        self.assertTrue((ROOT / "docs/IMA_DYNAMIC_HUMAN_IDENTITY_AND_MOVEMENT_CHARTER.md").exists())

if __name__ == "__main__":
    unittest.main()
