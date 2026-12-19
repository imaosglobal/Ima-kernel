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


def test_approval_light_remembered_consent():
    from ima_computer import ConsentLedger
    ledger = ConsentLedger()
    ledger.grant("connectors")
    plan = plan_task("שלח מייל", consent=ledger)
    assert "connectors" not in plan.approvals_needed


def test_escalation_gates_never_remembered():
    from ima_computer import ConsentLedger, ESCALATION_GATES
    ledger = ConsentLedger()
    for gate in ESCALATION_GATES:
        ledger.grant(gate)
        assert not ledger.covers(gate)
    plan = plan_task("קנה כרטיס", consent=ledger)
    assert "money" in plan.gates


def test_batch_approvals_one_ask():
    from ima_computer import ConsentLedger, batch_approvals
    ledger = ConsentLedger()
    ledger.grant("scheduled_work")
    batch = batch_approvals(
        [plan_task("קנה כרטיס"), plan_task("תזכורת כל יום")], consent=ledger)
    assert "money" in batch["always_escalate"]
    assert "scheduled_work" not in batch["ask_once"]  # remembered, not re-asked
    assert batch["ask_once"].count("payments") == 1
