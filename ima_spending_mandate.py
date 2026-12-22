"""IMA portable spending mandate — provider-neutral contract.

Absorption 2026-12-22 (commerce_and_payments). ACP/UCP describe checkout,
AP2 proves a user authorised a payment, Visa TAP / Mastercard Agent Pay
bind a network token to a registered agent, x402 pays per HTTP request.
None gives the person one portable, plain-language, revocable mandate
that travels across merchants and agents: caps, categories, cooling-off,
total-cost honesty, mediation disclosure and a dispute-evidence receipt.

This module is that contract layer only. It never moves money, never
accepts card numbers or credentials, and never claims a purchase
happened. A real payment still needs a regulated rail (network token /
wallet / bank) under the person's own authority, plus, in Israel, the
registered-business and accountant checks Ori already required before
any IMA income. Status: IMPLEMENTED, not live-wired.
"""
from __future__ import annotations

import hashlib
import json
import re
from dataclasses import dataclass, field

# Categories IMA never buys autonomously, whatever a mandate says.
NEVER_AUTONOMOUS = frozenset({
    "gambling", "alcohol", "tobacco", "weapons", "adult",
    "crypto_speculation", "credit_or_loan", "gift_cards_cash_equivalent",
})

_CARD_LIKE = re.compile(r"\b(?:\d[ -]?){13,19}\b")


def _reject_secrets(obj) -> None:
    text = json.dumps(obj, ensure_ascii=False, default=str)
    for m in _CARD_LIKE.finditer(text):
        digits = re.sub(r"\D", "", m.group())
        if 13 <= len(digits) <= 19:
            raise ValueError("card-like number refused: IMA never holds PANs")
    low = text.lower()
    for key in ("password", "cvv", "private_key", "seed_phrase"):
        if key in low:
            raise ValueError(f"secret field refused: {key}")


@dataclass
class SpendingMandate:
    owner_id: str
    currency: str                      # ISO 4217, e.g. "ILS"
    per_purchase_cap: float
    daily_cap: float
    monthly_cap: float
    confirm_above: float               # human confirms above this, always
    allowed_categories: tuple = ()     # empty = all except NEVER/denied
    denied_categories: tuple = ()
    allowed_merchants: tuple = ()      # empty = any merchant
    cooling_off_above: float | None = None   # wait-and-reconfirm threshold
    expires_at: str | None = None      # ISO date; None = until revoked
    mediation_disclosure_required: bool = True
    revoked: bool = False
    version: int = 1

    def validate(self) -> None:
        if not self.owner_id:
            raise ValueError("owner_id required")
        if not re.fullmatch(r"[A-Z]{3}", self.currency or ""):
            raise ValueError("currency must be ISO 4217 uppercase")
        caps = [self.per_purchase_cap, self.daily_cap,
                self.monthly_cap, self.confirm_above]
        if any(c <= 0 for c in caps):
            raise ValueError("caps must be positive")
        if not (self.per_purchase_cap <= self.daily_cap <= self.monthly_cap):
            raise ValueError("caps must nest: per-purchase <= daily <= monthly")
        if self.confirm_above > self.per_purchase_cap:
            raise ValueError("confirm_above cannot exceed per-purchase cap")
        overlap = set(self.allowed_categories) & set(self.denied_categories)
        if overlap:
            raise ValueError(f"category both allowed and denied: {overlap}")

    def revoke(self) -> None:
        self.revoked = True
        self.version += 1

    def export(self) -> dict:
        """Portable, consent-gated export (person carries it anywhere)."""
        self.validate()
        return {"kind": "ima.spending_mandate", "version": self.version,
                **{k: (list(v) if isinstance(v, tuple) else v)
                   for k, v in self.__dict__.items()}}

    @classmethod
    def import_(cls, data: dict) -> "SpendingMandate":
        _reject_secrets(data)
        if data.get("kind") != "ima.spending_mandate":
            raise ValueError("not an IMA spending mandate")
        fields = {k: (tuple(v) if k.endswith(("categories", "merchants"))
                      else v)
                  for k, v in data.items() if k != "kind"}
        m = cls(**fields)
        m.validate()
        return m


@dataclass
class PurchaseIntent:
    merchant: str
    category: str
    item_total: float
    shipping: float = 0.0
    tax: float = 0.0
    fees: float = 0.0
    currency: str = "ILS"
    buyer_age: int | None = None
    human_present: bool = False
    ima_earns_mediation: bool = False
    mediation_disclosed: bool = False
    idempotency_key: str = ""

    @property
    def total(self) -> float:
        """Total cost honesty: caps judge the full amount, not the sticker."""
        return round(self.item_total + self.shipping + self.tax + self.fees, 2)


@dataclass
class Decision:
    outcome: str            # allow | needs_confirmation | deny
    reasons: list = field(default_factory=list)
    total: float = 0.0
    currency: str = ""


def evaluate(mandate: SpendingMandate, intent: PurchaseIntent,
             spent_today: float = 0.0, spent_month: float = 0.0,
             today: str | None = None,
             seen_idempotency_keys: frozenset = frozenset()) -> Decision:
    mandate.validate()
    _reject_secrets(intent.__dict__)
    d = Decision("allow", [], intent.total, intent.currency)

    def deny(reason: str) -> Decision:
        d.outcome, d.reasons = "deny", d.reasons + [reason]
        return d

    if mandate.revoked:
        return deny("mandate_revoked")
    if mandate.expires_at and today and today > mandate.expires_at:
        return deny("mandate_expired")
    if intent.idempotency_key and intent.idempotency_key in seen_idempotency_keys:
        return deny("duplicate_idempotency_key_replay")
    if intent.buyer_age is not None and intent.buyer_age < 18:
        return deny("minor_never_buys_autonomously")
    if intent.category in NEVER_AUTONOMOUS:
        return deny(f"never_autonomous_category:{intent.category}")
    if intent.category in mandate.denied_categories:
        return deny(f"category_denied:{intent.category}")
    if mandate.allowed_categories and \
            intent.category not in mandate.allowed_categories:
        return deny(f"category_not_allowed:{intent.category}")
    if mandate.allowed_merchants and \
            intent.merchant not in mandate.allowed_merchants:
        return deny(f"merchant_not_allowed:{intent.merchant}")
    if intent.currency != mandate.currency:
        return deny("currency_mismatch_no_silent_fx")
    if intent.total <= 0:
        return deny("non_positive_total")
    if intent.total > mandate.per_purchase_cap:
        return deny("over_per_purchase_cap")
    if spent_today + intent.total > mandate.daily_cap:
        return deny("over_daily_cap")
    if spent_month + intent.total > mandate.monthly_cap:
        return deny("over_monthly_cap")
    if intent.ima_earns_mediation and mandate.mediation_disclosure_required \
            and not intent.mediation_disclosed:
        return deny("mediation_earnings_not_disclosed")

    if intent.total > mandate.confirm_above and not intent.human_present:
        d.outcome = "needs_confirmation"
        d.reasons.append("above_confirm_threshold_human_absent")
    if mandate.cooling_off_above is not None \
            and intent.total > mandate.cooling_off_above:
        d.outcome = "needs_confirmation"
        d.reasons.append("cooling_off_reconfirm_later")
    if d.outcome == "allow":
        d.reasons.append("within_mandate")
    return d


def receipt(mandate: SpendingMandate, intent: PurchaseIntent,
            decision: Decision, previous_hash: str = "") -> dict:
    """Hash-chained evidence record for disputes; proves what was decided,
    never that money moved (that proof belongs to the payment rail)."""
    body = {
        "kind": "ima.spending_receipt", "owner_id": mandate.owner_id,
        "mandate_version": mandate.version, "merchant": intent.merchant,
        "category": intent.category, "total": intent.total,
        "currency": intent.currency, "outcome": decision.outcome,
        "reasons": decision.reasons,
        "ima_earns_mediation": intent.ima_earns_mediation,
        "mediation_disclosed": intent.mediation_disclosed,
        "idempotency_key": intent.idempotency_key,
        "previous_hash": previous_hash,
        "money_moved": False,
    }
    body["hash"] = hashlib.sha256(
        json.dumps(body, sort_keys=True, ensure_ascii=False).encode()
    ).hexdigest()
    return body
