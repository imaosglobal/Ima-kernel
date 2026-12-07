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

if __name__ == "__main__":
    unittest.main()
