import json
import tempfile
import unittest
from pathlib import Path
import importlib.util

SPEC = importlib.util.spec_from_file_location(
    "live001_frontier_scan",
    Path(__file__).resolve().parents[1] / "scripts" / "live001_frontier_scan.py",
)
mod = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(mod)


class TestLive001FrontierScan(unittest.TestCase):
    def test_known_regressions_are_present(self):
        ids = {x["id"] for x in mod.KNOWN_REGRESSIONS}
        self.assertIn("android-chromium-tabs", ids)
        self.assertIn("device-reconnect", ids)
        self.assertIn("live-browser-actions", ids)

    def test_scan_schema_is_stable(self):
        self.assertEqual(mod.KNOWN_REGRESSIONS[0]["id"], "chatgpt-inline-ui")
        self.assertTrue(mod.WATCH_URLS["ima_live_mcp"].endswith("/mcp"))


if __name__ == "__main__":
    unittest.main()
