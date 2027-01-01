import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]
HTML = (ROOT / "ima-ui/public/beta.html").read_text(encoding="utf-8")
DOC = (ROOT / "docs/IMA_BETA_BACKGROUND.md").read_text(encoding="utf-8")


def test_beta_sections_exist():
    for marker in ['id="crm"', 'id="erp"', 'id="fin"', 'id="design"',
                   'id="env"', 'id="learn"', "לא פרודקשן"]:
        assert marker in HTML, marker


def test_beta_is_local_and_honest_about_money():
    assert "localStorage" in HTML
    assert "בית פיסקלי" in HTML
    assert "PREPARED_NOT_FILED" in DOC
    # no fake checkout / payment form
    assert "checkout" not in HTML.lower()
    assert 'type="password"' not in HTML


def test_beta_no_floating_overlays():
    assert "position:fixed" not in HTML
    assert "position:absolute" not in HTML


def test_doc_records_promotion_gate():
    assert "Ori approves" in DOC
    assert "Production pages are" in DOC


def test_governance_deciders_only():
    assert 'id="gov"' in HTML
    for marker in ["Muse", "אמא", "אורי ביקש", "אף אחד אחר לא מחליט",
                   "מסלול נפרד", "אמא מתגמלת", "בלי הבטחת כסף"]:
        assert marker in HTML, marker
    # decider select offers only the three deciders
    assert HTML.count("<option>Muse</option>") == 1


def test_production_blocked_until_gate():
    assert "gateCount()<4" in HTML
    assert "עוד לא לפרודקשן" in HTML
