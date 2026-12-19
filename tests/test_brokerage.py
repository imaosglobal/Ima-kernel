import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))

from revenue.brokerage import (
    BrokerageLink,
    RevenueLedger,
    load_link_registry,
    routable_links,
)

ROOT = pathlib.Path(__file__).resolve().parents[1]


def test_registered_link_not_routable_until_verified():
    links = load_link_registry(ROOT / "revenue" / "link_registry.json")
    assert links and routable_links(links) == []


def test_routable_only_with_agreement_and_payout():
    base = dict(link_id="x", provider="P", program="Q", url="https://example.com/a")
    assert not BrokerageLink(**base, status="active").routable
    assert BrokerageLink(
        **base, status="active", agreement_verified=True, payout_verified=True
    ).routable


def test_guardrails_block_child_income_and_cost():
    base = dict(link_id="x", provider="P", program="Q", url="https://example.com/a")
    for kwargs in (
        {"child_directed": True},
        {"income_promise": True},
        {"cost_before_revenue": "1"},
        {"rel": ("noopener",)},
    ):
        try:
            BrokerageLink(**base, **kwargs).validate()
        except ValueError:
            pass
        else:
            raise AssertionError(kwargs)


def test_ledger_verified_only_idempotent_no_pii():
    ledger = RevenueLedger()
    event = {
        "event_id": "e1", "provider": "Affiracle", "amount": "3.5",
        "currency": "usd", "source": "provider_report", "verified": True,
    }
    assert ledger.record(event)["amount"] == "3.50"
    assert ledger.record(event)["idempotent"] is True
    assert ledger.totals() == {"USD": "3.50"}
    for bad in ({**event, "event_id": "e2", "verified": False},
                {**event, "event_id": "e3", "source": "a@b.com"}):
        try:
            ledger.record(bad)
        except ValueError:
            pass
        else:
            raise AssertionError(bad)
