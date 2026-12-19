import os
import sys
import tempfile

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from ima_workspace import ImaWorkspace, WorkspaceError  # noqa: E402


def ws(tmp, user="ori"):
    return ImaWorkspace(os.path.join(tmp, "ws.json"), user)


def test_persistent_notes_tasks_files():
    with tempfile.TemporaryDirectory() as tmp:
        w = ws(tmp)
        w.add_note("אמא זוכרת בהסכמה")
        w.add_task("לקנות חלב", "ordinary")
        w.register_file("note.txt", b"hello")
        again = ws(tmp)
        home = again.home()
        assert home["notes"] == 1 and home["tasks_ready"] == 1
        assert home["files"] == 1 and home["center"] == "IMA"
        assert home["owns_ima"] is False


def test_escalation_never_remembered():
    with tempfile.TemporaryDirectory() as tmp:
        w = ws(tmp)
        t = w.add_task("לשלם חשבון", "money")
        assert t["status"] == "needs_human_approval"
        try:
            w.remember_consent("money")
            assert False
        except WorkspaceError:
            pass
        w.remember_consent("workspace_notes")


def test_signal_needs_consent_and_provenance():
    with tempfile.TemporaryDirectory() as tmp:
        w = ws(tmp)
        for consent, source in [(False, "x"), (True, "")]:
            try:
                w.record_signal("science", "obs", source, consent)
                assert False
            except WorkspaceError:
                pass
        w.record_signal("science", "obs", "user-shared", True)


def test_secrets_rejected_and_delete_works():
    with tempfile.TemporaryDirectory() as tmp:
        w = ws(tmp)
        try:
            w.add_note("api_key=abc")
            assert False
        except WorkspaceError:
            pass
        w.add_note("שלום")
        assert w.export()["sha256"]
        w.delete_all()
        assert w.home()["notes"] == 0


def test_other_person_workspace_rejected():
    with tempfile.TemporaryDirectory() as tmp:
        ws(tmp, "ori").add_note("פרטי")
        try:
            ws(tmp, "someone-else")
            assert False
        except WorkspaceError:
            pass
