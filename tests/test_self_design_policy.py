import json, unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
class SelfDesignPolicyTests(unittest.TestCase):
    def test_policy(self):
        p=json.loads((ROOT/".ima/policies/SELF_DESIGN_POLICY.json").read_text())
        self.assertEqual(p["status"],"canonical")
        self.assertIn("propose",p["loop"])
        self.assertIn("human override", " ".join(p["autonomy_rules"]))
        self.assertIn("forever_rule",p)
    def test_controller_exists_and_is_bounded(self):
        c=(ROOT/".ima/evolution/self_design_controller.py").read_text()
        self.assertIn("canonical loop",c)
        self.assertIn("DENIED",c)
        self.assertIn("tests",c)
        self.assertIn("git apply -R",c)
        self.assertNotIn("git reset --hard HEAD",c)
if __name__=="__main__": unittest.main()
