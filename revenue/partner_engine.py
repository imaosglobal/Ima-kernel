"""IMA internal partner-revenue and loyalty engine.

This module models the commercial mechanics of a loyalty ecosystem without
treating user data, recommendations, or payment state as revenue by itself.
Only verified economic events are eligible for recognition.
"""

from __future__ import annotations

from dataclasses import dataclass
from decimal import Decimal, ROUND_HALF_UP
from typing import Literal


EventType = Literal[
    "partner_fee",
    "transaction_share",
    "referral_commission",
    "point_sale",
    "breakage",
]


def money(value: Decimal | int | float | str) -> Decimal:
    return Decimal(str(value)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


@dataclass(frozen=True)
class PartnerAgreement:
    partner_id: str
    active: bool
    fixed_fee: Decimal = Decimal("0")
    transaction_share_bps: int = 0
    referral_bps: int = 0
    point_unit_price: Decimal = Decimal("0")
    breakage_rate: Decimal = Decimal("0")

    def validate(self) -> None:
        if not self.partner_id:
            raise ValueError("partner_id_required")
        if self.fixed_fee < 0 or self.point_unit_price < 0:
            raise ValueError("negative_amount")
        for value in (
            self.transaction_share_bps,
            self.referral_bps,
        ):
            if value < 0 or value > 10_000:
                raise ValueError("bps_out_of_range")
        if self.breakage_rate < 0 or self.breakage_rate > 1:
            raise ValueError("breakage_rate_out_of_range")


@dataclass(frozen=True)
class RevenueEvent:
    event_id: str
    event_type: EventType
    partner_id: str
    user_id: str | None
    gross_amount: Decimal
    currency: str
    verified: bool
    consented: bool = True


class PartnerRevenueEngine:
    """Pure calculation layer used by IMA's internal commercial systems."""

    def __init__(self, agreements: list[PartnerAgreement]):
        self.agreements = {a.partner_id: a for a in agreements}
        for agreement in agreements:
            agreement.validate()

    def calculate(self, event: RevenueEvent) -> Decimal:
        if not event.verified:
            return Decimal("0.00")
        if not event.consented:
            raise ValueError("required_consent_missing")

        agreement = self.agreements.get(event.partner_id)
        if not agreement or not agreement.active:
            return Decimal("0.00")

        gross = money(event.gross_amount)
        if gross < 0:
            raise ValueError("negative_gross_amount")

        if event.event_type == "partner_fee":
            return money(agreement.fixed_fee)

        if event.event_type == "transaction_share":
            return money(gross * Decimal(agreement.transaction_share_bps) / Decimal(10_000))

        if event.event_type == "referral_commission":
            return money(gross * Decimal(agreement.referral_bps) / Decimal(10_000))

        if event.event_type == "point_sale":
            if agreement.point_unit_price <= 0:
                return Decimal("0.00")
            return money(gross * agreement.point_unit_price)

        if event.event_type == "breakage":
            return money(gross * agreement.breakage_rate)

        raise ValueError("unsupported_event_type")

    def calculate_bundle(self, events: list[RevenueEvent]) -> dict:
        totals: dict[str, Decimal] = {}
        total = Decimal("0.00")

        for event in events:
            value = self.calculate(event)
            totals[event.event_type] = money(totals.get(event.event_type, Decimal("0")) + value)
            total += value

        totals["total"] = money(total)
        return {key: str(value) for key, value in totals.items()}
