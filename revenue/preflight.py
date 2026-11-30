"""Internal preflight bridge for IMA's profitability gate."""
from __future__ import annotations

from decimal import Decimal

from revenue.profitability import ProfitabilityGuard, ProfitabilityPolicy, TransactionEconomics


def preflight(payload: dict) -> dict:
    required = ["price", "currency"]
    missing = [key for key in required if payload.get(key) in (None, "")]
    if missing:
        raise ValueError("missing_fields:" + ",".join(missing))

    policy = ProfitabilityPolicy(
        min_profit=Decimal(str(payload.get("min_profit", "0.01"))),
        min_margin=Decimal(str(payload.get("min_margin", "0"))),
        currency=str(payload["currency"]).upper(),
    )
    economics = TransactionEconomics(
        price=Decimal(str(payload["price"])),
        payment_fee=Decimal(str(payload.get("payment_fee", "0"))),
        partner_cost=Decimal(str(payload.get("partner_cost", "0"))),
        refund_reserve=Decimal(str(payload.get("refund_reserve", "0"))),
        chargeback_reserve=Decimal(str(payload.get("chargeback_reserve", "0"))),
        service_cost=Decimal(str(payload.get("service_cost", "0"))),
        other_cost=Decimal(str(payload.get("other_cost", "0"))),
    )
    return ProfitabilityGuard(policy).evaluate(economics)
