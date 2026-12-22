import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from ima_spending_mandate import (  # noqa: E402
    PurchaseIntent, SpendingMandate, evaluate, receipt,
)


def mandate(**kw):
    base = dict(owner_id="person-1", currency="ILS", per_purchase_cap=200,
                daily_cap=300, monthly_cap=1000, confirm_above=100)
    base.update(kw)
    return SpendingMandate(**base)


def intent(**kw):
    base = dict(merchant="shop.example", category="groceries",
                item_total=80, idempotency_key="k1")
    base.update(kw)
    return PurchaseIntent(**base)


def test_within_mandate_allows_and_total_includes_shipping_tax():
    d = evaluate(mandate(), intent(item_total=90, shipping=20, tax=5))
    assert d.outcome == "needs_confirmation" and d.total == 115  # > confirm
    d = evaluate(mandate(), intent(item_total=50, shipping=10))
    assert d.outcome == "allow" and d.total == 60


def test_caps_nest_and_are_enforced_on_full_total():
    assert evaluate(mandate(), intent(item_total=250)).outcome == "deny"
    assert evaluate(mandate(), intent(), spent_today=250).reasons == \
        ["over_daily_cap"]
    assert evaluate(mandate(), intent(), spent_month=950).reasons == \
        ["over_monthly_cap"]
    try:
        mandate(per_purchase_cap=500).validate()
        assert False
    except ValueError:
        pass


def test_minor_and_never_categories_always_denied():
    assert evaluate(mandate(), intent(buyer_age=15)).outcome == "deny"
    for cat in ("gambling", "alcohol", "credit_or_loan"):
        assert evaluate(mandate(allowed_categories=(cat,)),
                        intent(category=cat)).outcome == "deny"


def test_revoked_expired_replay_and_currency_mismatch_denied():
    m = mandate(); m.revoke()
    assert evaluate(m, intent()).reasons == ["mandate_revoked"]
    assert evaluate(mandate(expires_at="2026-12-01"), intent(),
                    today="2026-12-22").reasons == ["mandate_expired"]
    assert evaluate(mandate(), intent(),
                    seen_idempotency_keys=frozenset({"k1"})).outcome == "deny"
    assert evaluate(mandate(), intent(currency="USD")).reasons == \
        ["currency_mismatch_no_silent_fx"]


def test_mediation_earnings_must_be_disclosed():
    d = evaluate(mandate(), intent(ima_earns_mediation=True))
    assert d.reasons == ["mediation_earnings_not_disclosed"]
    d = evaluate(mandate(), intent(ima_earns_mediation=True,
                                   mediation_disclosed=True))
    assert d.outcome == "allow"


def test_cooling_off_and_human_present():
    m = mandate(cooling_off_above=70)
    d = evaluate(m, intent(human_present=True))
    assert d.outcome == "needs_confirmation"
    assert "cooling_off_reconfirm_later" in d.reasons
    d = evaluate(mandate(), intent(item_total=150, human_present=True))
    assert d.outcome == "allow"


def test_portable_export_import_roundtrip_and_secret_rejection():
    m = mandate(allowed_categories=("groceries", "books"))
    back = SpendingMandate.import_(m.export())
    assert back.allowed_categories == ("groceries", "books")
    bad = m.export(); bad["note"] = "4111 1111 1111 1111"
    try:
        SpendingMandate.import_(bad)
        assert False
    except ValueError:
        pass


def test_receipt_hash_chain_never_claims_money_moved():
    m, i = mandate(), intent()
    r1 = receipt(m, i, evaluate(m, i))
    r2 = receipt(m, i, evaluate(m, i), previous_hash=r1["hash"])
    assert r1["money_moved"] is False and r2["previous_hash"] == r1["hash"]
    assert r1["hash"] != r2["hash"] and len(r1["hash"]) == 64
