import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

class UniversalInventionLoopTests(unittest.TestCase):
    def test_canonical_module_exists(self):
        p = ROOT / "kernel/runtime/CANONICAL/IMA_UNIVERSAL_INVENTION_LOOP.js"
        self.assertTrue(p.exists())
        text = p.read_text()
        for token in ("ABSTRACT_MECHANISM", "TRANSFER", "GENERATE_APPLICATIONS", "IMA"):
            self.assertIn(token, text)

    def test_runtime_integrates_the_loop(self):
        text = (ROOT / "kernel/runtime/CANONICAL/IMA_RUNTIME.js").read_text()
        self.assertIn("IMA_UNIVERSAL_INVENTION_LOOP", text)
        self.assertIn("universal_invention", text)

    def test_universal_loop_composes_existing_canonical_layers(self):
        p = ROOT / "kernel/runtime/CANONICAL/IMA_UNIVERSAL_INVENTION_LOOP.js"
        text = p.read_text()
        for token in ("IMA_INNOVATION_LOOP", "IMA_CONTINUOUS_LEARNING", "IMA_CONTINUOUS_BETTERMENT", "IMA_TRUTH_GATE", "IMA_HUMAN_AGENCY_GATE", "SELF_DESIGN_POLICY"):
            self.assertIn(token, text)
        self.assertIn("CANONICAL_ORCHESTRATOR", text)
        self.assertIn("Do not create a parallel learning", text)

if __name__ == "__main__":
    unittest.main()
