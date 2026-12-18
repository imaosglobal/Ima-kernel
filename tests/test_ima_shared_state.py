import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

TOOL = Path(__file__).resolve().parent.parent / "tools" / "ima-shared-state.py"
spec = importlib.util.spec_from_file_location("ima_shared_state", TOOL)
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)


def make_root(tmp: str) -> Path:
    root = Path(tmp)
    (root / "docs").mkdir()
    (root / "tools").mkdir()
    (root / "docs" / "IMA_SHARED_AGENT_STATE.md").write_text("# state\n")
    (root / "docs" / "IMA_MUSE_MASTER_CONTEXT.md").write_text("# master\n")
    return root


class SharedStateTest(unittest.TestCase):
    def test_snapshot_center_is_ima_and_no_agent_owns_her(self):
        with tempfile.TemporaryDirectory() as tmp:
            snap = mod.build_snapshot(make_root(tmp), "test")
            self.assertEqual(snap["center"], "IMA")
            self.assertTrue(all(a["owns_ima"] is False for a in snap["agents"]))
            self.assertEqual(mod.check_snapshot(snap), [])

    def test_checker_rejects_agent_as_center(self):
        with tempfile.TemporaryDirectory() as tmp:
            snap = mod.build_snapshot(make_root(tmp), "test")
            snap["center"] = "Muse"
            self.assertTrue(any("center" in e for e in mod.check_snapshot(snap)))

    def test_checker_rejects_ownership_claim(self):
        with tempfile.TemporaryDirectory() as tmp:
            snap = mod.build_snapshot(make_root(tmp), "test")
            snap["agents"][0]["owns_ima"] = True
            self.assertTrue(any("owns_ima" in e for e in mod.check_snapshot(snap)))

    def test_checker_rejects_secret_shaped_strings(self):
        with tempfile.TemporaryDirectory() as tmp:
            snap = mod.build_snapshot(make_root(tmp), "test")
            snap["known_gaps"].append("key is sk-" + "a" * 24)
            self.assertTrue(any("secret" in e for e in mod.check_snapshot(snap)))

    def test_doc_hashes_detect_drift(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = make_root(tmp)
            snap = mod.build_snapshot(root, "test")
            self.assertEqual(mod.check_snapshot(snap, root), [])
            (root / "docs" / "IMA_SHARED_AGENT_STATE.md").write_text("# changed\n")
            self.assertTrue(any("stale hash" in e
                                for e in mod.check_snapshot(snap, root)))

    def test_missing_doc_recorded_honestly(self):
        with tempfile.TemporaryDirectory() as tmp:
            snap = mod.build_snapshot(make_root(tmp), "test")
            missing = [d for d in snap["canonical_docs"] if not d["present"]]
            self.assertTrue(missing)
            self.assertTrue(all(d["sha256"] is None for d in missing))

    def test_generate_and_check_cli_roundtrip(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = make_root(tmp)
            out = root / "docs" / "IMA_SHARED_STATE.json"
            self.assertEqual(mod.main(["generate", "--root", str(root),
                                       "--written-by", "test"]), 0)
            data = json.loads(out.read_text())
            self.assertEqual(data["provenance"]["written_by"], "test")
            self.assertEqual(mod.main(["check", "--root", str(root)]), 0)


if __name__ == "__main__":
    unittest.main()
