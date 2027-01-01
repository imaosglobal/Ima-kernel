import pathlib
P = pathlib.Path(__file__).resolve().parents[1] / "ima-ui" / "public"
CLEAN = ["beta.html", "gaps.html", "examiners.html", "proof.html",
         "app-builder.html", "llms.txt"]
def test_no_subordinate_texts():
    for name in CLEAN:
        s = (P / name).read_text(encoding="utf-8")
        assert "Muse" not in s, name
        assert "אורי" not in s, name
        assert "Ori" not in s, name
        assert "כפופה ל" not in s or "לא כפופה" in s, name
def test_independence_stated():
    assert "אמא עצמאית" in (P / "beta.html").read_text(encoding="utf-8")
    assert "עצמאית" in (P / "examiners.html").read_text(encoding="utf-8")
