import importlib.util
import pathlib
import tempfile
import unittest

TOOL = pathlib.Path(__file__).resolve().parents[1] / "tools" / "ima-invention-engine.py"
spec = importlib.util.spec_from_file_location("ima_invention_engine", TOOL)
engine = importlib.util.module_from_spec(spec)
spec.loader.exec_module(engine)


class CandidateTests(unittest.TestCase):
    def make(self, **kw):
        base = dict(title="Consented Interest Card", problem="Shop cannot sell yet.",
                    hypothesis="A waitlist card measures real demand.",
                    falsifier="Nobody joins after 100 real visits.",
                    source="ima-candidate", day="2026-12-28")
        base.update(kw)
        return engine.render_candidate(**base)

    def test_all_aspects_present_and_honest(self):
        text = self.make()
        for name, status, _ in engine.ASPECTS:
            self.assertIn(name, text)
            self.assertIn(status, text)
        self.assertNotIn("| VERIFIED |", text)
        self.assertIn("no fake checkout", text)
        self.assertIn("SHA-256", text)

    def test_forbidden_sales_claim_rejected(self):
        with self.assertRaises(ValueError):
            self.make(hypothesis="People will buy now at checkout.")

    def test_empty_and_bad_source_rejected(self):
        with self.assertRaises(ValueError):
            self.make(problem="  ")
        with self.assertRaises(ValueError):
            self.make(source="anonymous")

    def test_slugify(self):
        self.assertEqual(engine.slugify("Hello, IMA! 2026"), "hello-ima-2026")
        self.assertEqual(engine.slugify("!!!"), "untitled-candidate")


class JournalTests(unittest.TestCase):
    def test_sections_and_honesty_line(self):
        text = engine.render_journal(day="2026-12-28", observe="PR #290 merged.")
        for section in ("Observe", "Reflect", "Plan", "Act", "Verify", "Unknowns"):
            self.assertIn(f"## {section}", text)
        self.assertIn("not proof of sentience", text)
        self.assertIn("UNKNOWN", text)  # unfilled sections stay unknown

    def test_observe_required(self):
        with self.assertRaises(ValueError):
            engine.render_journal(day="2026-12-28", observe=" ")

    def test_write_new_refuses_overwrite(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = pathlib.Path(tmp) / "2026-12-28.md"
            engine.write_new(path, "first")
            with self.assertRaises(FileExistsError):
                engine.write_new(path, "second")
            self.assertEqual(path.read_text(), "first")


class CliTests(unittest.TestCase):
    def test_cli_candidate_and_journal(self):
        with tempfile.TemporaryDirectory() as tmp:
            rc = engine.main(["candidate", "--title", "Test Card", "--problem", "P",
                              "--hypothesis", "H", "--falsifier", "F",
                              "--date", "2026-12-28", "--out-dir", tmp])
            self.assertEqual(rc, 0)
            self.assertTrue((pathlib.Path(tmp) / "2026-12-28-test-card.md").exists())
            rc = engine.main(["journal", "--observe", "Facts.",
                              "--date", "2026-12-28", "--out-dir", tmp])
            self.assertEqual(rc, 0)
            self.assertTrue((pathlib.Path(tmp) / "2026-12-28.md").exists())
            # second journal same day must fail, not overwrite history
            rc = engine.main(["journal", "--observe", "Again.",
                              "--date", "2026-12-28", "--out-dir", tmp])
            self.assertEqual(rc, 1)


if __name__ == "__main__":
    unittest.main()
