"""Authored tests: distribution-blitz generator + strings + share loop.
Runs only this slice's own node code into a temp dir."""
import json, subprocess, tempfile, unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LANGS = "he en ar es fr de pt it ru zh ja ko hi nl pl uk tr fa ur bn ta th vi id sw".split()

def node(script):
    r = subprocess.run(["node", "--input-type=module", "-e", script],
                       capture_output=True, text=True, cwd=ROOT)
    assert r.returncode == 0, r.stderr
    return r.stdout

class Blitz(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.mkdtemp()
        out = subprocess.run(["node", "ima-ui/scripts/generate-distribution-pages.mjs", cls.tmp],
                             capture_output=True, text=True, cwd=ROOT)
        assert out.returncode == 0, out.stderr
        cls.gen_log = out.stdout

    def test_25_landings_answers_cards(self):
        for code in LANGS:
            d = Path(self.tmp) / code
            self.assertTrue((d / "index.html").exists(), code)
            self.assertTrue((d / "share-card.svg").exists(), code)
            self.assertEqual(len(list((d / "answers").glob("*.html"))), 6, code)

    def test_hreflang_and_dir(self):
        he = (Path(self.tmp) / "he/index.html").read_text()
        self.assertIn('lang="he" dir="rtl"', he)
        for code in LANGS:
            self.assertIn(f'hreflang="{code}"', he)
        self.assertIn('hreflang="x-default"', he)
        self.assertIn('"@type":"WebApplication"', he)
        self.assertIn('"@type":"FAQPage"', he)
        sw = (Path(self.tmp) / "sw/answers/what-is-ima.html").read_text()
        self.assertIn("still learning to answer this in Kiswahili", sw)  # honest fallback

    def test_sitemap_and_utm(self):
        sm = (Path(self.tmp) / "sitemap.xml").read_text()
        self.assertIn("xmlns:xhtml", sm)
        self.assertEqual(sm.count("<url>"), 3 + 7)  # root/partners/campaign + he set w/ alternates
        rows = (Path(self.tmp) / "utm-matrix.csv").read_text().strip().splitlines()
        self.assertEqual(len(rows) - 1, 25 * 21)
        self.assertIn("utm_source=family-invite", rows[1] + rows[2])

    def test_embed_strings_25_and_fallback(self):
        out = node("""
import { LANGUAGES, embedStrings } from './ima-ui/src/distribution/languages.js';
console.log(JSON.stringify({n: LANGUAGES.length,
  rtl: LANGUAGES.filter(l=>l.dir==='rtl').map(l=>l.code),
  fb: embedStrings('xx-YY').fallback, he: embedStrings('he-IL').talk,
  allTalk: LANGUAGES.every(l=>l.talk && l.placeholder && l.invite)}));""")
        d = json.loads(out)
        self.assertEqual(d["n"], 25)
        self.assertEqual(sorted(d["rtl"]), ["ar", "fa", "he", "ur"])
        self.assertTrue(d["fb"]); self.assertTrue(d["allTalk"])

    def test_share_loop(self):
        out = node("""
import { buildShareUrl, familyInvite, firstAnswerShare, embedSnippet } from './ima-ui/src/distribution/shareLoop.js';
console.log(JSON.stringify({u: buildShareUrl({lang:'ar',channel:'youtube'}),
  inv: familyInvite('he'), fa: firstAnswerShare({lang:'en',answerExcerpt:'secret',includeExcerpt:false}),
  snip: embedSnippet('es')}));""")
        d = json.loads(out)
        self.assertIn("/ar/", d["u"]); self.assertIn("utm_source=youtube", d["u"])
        self.assertIn("utm_source=family-invite", d["inv"]["url"])
        self.assertNotIn("secret", d["fa"]["text"])  # excerpt opt-in only
        self.assertIn('data-lang="es"', d["snip"]); self.assertIn("ima-embed.js", d["snip"])

    def test_no_overclaims_in_docs(self):
        for p in (ROOT / "docs/distribution-blitz").glob("*.md"):
            t = p.read_text().lower()
            for bad in ["speaks every language", "millions of users", "guaranteed"]:
                self.assertNotIn(bad, t, f"{p.name}: {bad}")

if __name__ == "__main__":
    unittest.main()
