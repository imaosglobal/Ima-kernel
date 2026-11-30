"""Pre-transaction profitability gate for IMA commercial activity.

This layer does not guarantee profit. It enforces a configurable rule:
IMA may approve a transaction only when expected net profit and margin
meet the configured floors.
"""
from __future__ import annotations

from dataclasses import dataclass
from decimal import Decimal, ROUND_HALF_UP


def money(value: Decimal | int | float | str) -> Decimal:
    return Decimal(str(value)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


@dataclass(frozen=True)
class ProfitabilityPolicy:
    min_profit: Decimal = Decimal("0.01")
    min_margin: Decimal = Decimal("0.00")
    currency: str = "USD"

    def validate(self) -> None:
        if self.min_profit < 0:
            raise ValueError("negative_min_profit")
        if self.min_margin < 0 or self.min_margin > 1:
            raise ValueError("margin_out_of_range")


@dataclass(frozen=True)
class TransactionEconomics:
    price: Decimal
    payment_fee: Decimal = Decimal("0")
    partner_cost: Decimal = Decimal("0")
    refund_reserve: Decimal = Decimal("0")
    chargeback_reserve: Decimal = Decimal("0")
    service_cost: Decimal = Decimal("0")
    other_cost: Decimal = Decimal("0")

    def total_cost(self) -> Decimal:
        return money(
            self.payment_fee
            + self.partner_cost
            + self.refund_reserve
            + self.chargeback_reserve
            + self.service_cost
            + self.other_cost
        )


class ProfitabilityGuard:
    def __init__(self, policy: ProfitabilityPolicy):
        policy.validate()
        self.policy = policy

    def evaluate(self, economics: TransactionEconomics) -> dict:
        price = money(economics.price)
        if price < 0:
            raise ValueError("negative_price")

        cost = economics.total_cost()
        profit = money(price - cost)
        margin = (profit / price) if price > 0 else Decimal("-1")
        approved = (
            price > 0
            and profit >= self.policy.min_profit
            and margin >= self.policy.min_margin
        )

        return {
            "approved": approved,
            "currency": self.policy.currency.upper(),
            "price": str(price),
            "total_cost": str(cost),
            "expected_profit": str(profit),
            "expected_margin": str(margin.quantize(Decimal("0.0001"))),
            "reason": "profitability_floor_met" if approved else "profitability_floor_not_met",
        }
