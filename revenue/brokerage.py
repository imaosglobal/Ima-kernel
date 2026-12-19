"""Zero-cost brokerage guardrails for IMA.

Link routing and revenue recognition are deliberately separate:
a link may be registered long before it may be shown, and money may be
recognized only from a verified provider event. Nothing here signs up,
spends, contacts a partner, or promises income.
"""

from __future__ import annotations

import json
import re
from dataclasses import dataclass, field
from decimal import Decimal, InvalidOperation
from pathlib import Path
from urllib.parse import urlparse

REQUIRED_REL = {"sponsored", "nofollow", "noopener", "noreferrer"}
ACTIVE = "active"
_SECRET_HINT = re.compile(r"(api[_-]?key|secret|password|token|bearer)", re.I)
_EMAIL = re.compile(r"[^@\s]+@[^@\s]+\.[^@\s]+")


@dataclass(frozen=True)
class BrokerageLink:
    link_id: str
    provider: str
    program: str
    url: str
    status: str = "pending_verification"
    agreement_verified: bool = False
    payout_verified: bool = False
    disclosure_key: str = "affiliateDisclosure"
    rel: tuple[str, ...] = ("sponsored", "nofollow", "noopener", "noreferrer")
    child_directed: bool = False
    income_promise: bool = False
    cost_before_revenue: str = "0"

    def validate(self) -> None:
        if not self.link_id or not self.provider or not self.program:
            raise ValueError("link_identity_required")
        parsed = urlparse(self.url)
        if parsed.scheme != "https" or not parsed.netloc:
            raise ValueError("https_url_required")
        if _SECRET_HINT.search(self.url):
            raise ValueError("secret_like_url_rejected")
        if not REQUIRED_REL.issubset(set(self.rel)):
            raise ValueError("sponsored_rel_required")
        if not self.disclosure_key:
            raise ValueError("disclosure_required")
        if self.child_directed:
            raise ValueError("child_directed_brokerage_blocked")
        if self.income_promise:
            raise ValueError("income_promise_blocked")
        if Decimal(str(self.cost_before_revenue)) != 0:
            raise ValueError("zero_cost_route_required")

    @property
    def routable(self) -> bool:
        """A link is shown only after agreement AND payout are verified."""
        self.validate()
        return (
            self.status == ACTIVE
            and self.agreement_verified
            and self.payout_verified
        )


def load_link_registry(path: str | Path) -> list[BrokerageLink]:
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    links = []
    seen: set[str] = set()
    for row in data.get("links", []):
        link = BrokerageLink(
            link_id=row["link_id"],
            provider=row["provider"],
            program=row["program"],
            url=row["url"],
            status=row.get("status", "pending_verification"),
            agreement_verified=row.get("agreement_verified") is True,
            payout_verified=row.get("payout_verified") is True,
            disclosure_key=row.get("disclosure_key", "affiliateDisclosure"),
            rel=tuple(row.get("rel", sorted(REQUIRED_REL))),
            child_directed=row.get("child_directed") is True,
            income_promise=row.get("income_promise") is True,
            cost_before_revenue=str(row.get("cost_before_revenue", "0")),
        )
        link.validate()
        if link.link_id in seen:
            raise ValueError("duplicate_link_id")
        seen.add(link.link_id)
        links.append(link)
    return links


def routable_links(links: list[BrokerageLink]) -> list[BrokerageLink]:
    return [link for link in links if link.routable]


@dataclass
class RevenueLedger:
    """Append-only, verified-events-only ledger (no PII, idempotent)."""

    entries: list[dict] = field(default_factory=list)

    def record(self, event: dict) -> dict:
        required = ["event_id", "provider", "amount", "currency", "source"]
        missing = [key for key in required if event.get(key) in (None, "")]
        if missing:
            raise ValueError("missing_fields:" + ",".join(missing))
        if event.get("verified") is not True:
            raise ValueError("verified_event_required")
        blob = json.dumps(event, ensure_ascii=False)
        if _SECRET_HINT.search(blob) or _EMAIL.search(blob):
            raise ValueError("secret_or_pii_rejected")
        for entry in self.entries:
            if entry["event_id"] == event["event_id"]:
                return {**entry, "idempotent": True}
        try:
            amount = Decimal(str(event["amount"])).quantize(Decimal("0.01"))
        except InvalidOperation as exc:
            raise ValueError("invalid_amount") from exc
        if amount < 0:
            raise ValueError("negative_amount")
        entry = {
            "event_id": str(event["event_id"]),
            "provider": str(event["provider"]),
            "amount": str(amount),
            "currency": str(event["currency"]).upper(),
            "source": str(event["source"]),
            "verified": True,
            "idempotent": False,
        }
        self.entries.append(entry)
        return entry

    def totals(self) -> dict[str, str]:
        sums: dict[str, Decimal] = {}
        for entry in self.entries:
            sums[entry["currency"]] = sums.get(entry["currency"], Decimal("0")) + Decimal(entry["amount"])
        return {currency: str(total.quantize(Decimal("0.01"))) for currency, total in sorted(sums.items())}
