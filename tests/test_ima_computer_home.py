"""IMA Computer home surface: workspace tab, local-first, no duplication
of server ima_workspace.py (consent model) — this is the touched surface."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "ima-ui" / "src"


def read(name):
    return (SRC / name).read_text(encoding="utf-8")


def test_computer_tab_wired():
    app = read("PublicApp.jsx")
    assert "ComputerHome" in app
    assert "'computer'" in app  # TAB_IDS + tab button


def test_workspace_kinds_and_local_only():
    logic = read("computerHome.js")
    for kind in ("note", "task", "document", "reminder"):
        assert kind in logic
    assert "ima-computer-workspace-v1" in logic
    assert "fetch(" not in logic  # local-first, no server copy
    assert "exportWorkspace" in logic and "dueReminders" in logic
    assert "proactiveKind" in logic


def test_strings_hebrew_english_fallback_not_hebrew():
    logic = read("computerHome.js")
    assert "המחשב של אמא" in logic
    assert "STRINGS[lang] || STRINGS.en" in logic


def test_component_options_and_reminders():
    comp = read("ComputerHome.jsx")
    assert "computer-quick" in comp  # one-tap options
    assert "datetime-local" in comp  # scheduled reminders
    assert "computer-proactive" in comp
