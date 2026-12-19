import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from ima_computer import REGISTRY, parity_matrix, plan_task


def test_chat_ready_now():
    plan = plan_task("שלום אמא, מה נשמע?")
    assert plan.ready_now
    assert plan.center == "IMA" and plan.owns_ima is False


def test_code_task_planned_not_claimed():
    plan = plan_task("כתבי לי קוד שממיין קבצים")
    names = [c.name for c in plan.capabilities]
    assert "terminal_sandbox" in names
    assert not plan.ready_now  # planned, never claimed live


def test_money_gate_escalates():
    plan = plan_task("קנה לי כרטיס")
    assert "money" in plan.gates
    assert not plan.ready_now


def test_child_never_transacts():
    plan = plan_task("קנה לי משחק", child=True)
    assert "security" in plan.gates


def test_registry_statuses_honest():
    assert REGISTRY["native_brain"].status == "VERIFIED"
    assert REGISTRY["terminal_sandbox"].status == "PLANNED"
    assert set(parity_matrix().values()) <= {
        "VERIFIED", "IMPLEMENTED_NOT_LIVE", "PLANNED", "UNKNOWN"}


def test_summary_hebrew():
    assert "יכולות" in plan_task("תזכורת כל יום").summary_he()
