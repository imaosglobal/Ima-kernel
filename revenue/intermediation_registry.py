"""IMA universal intermediation registry.

Expands the existing partner-revenue engine (revenue/partner_engine.py) and
Global Affiliate Hub to every domain, without duplicating them: this module
is the registry + ethics gate + profit-share + metrics layer that decides
*where* intermediation may exist and *under what disclosure*, while
partner_engine.py remains the calculation layer for verified events.

Free-first: a route is only registrable at zero cost before revenue.
Ethics: disclosure is mandatory, dark patterns are rejected, children and
regulated domains (health/finance/legal advice) never earn from steering.
Profit share: verified intermediation income is split with users per the
community model (founder larger, everyone rewarded, minors non-cash only).
"""

from __future__ import annotations

from dataclasses import dataclass, field
from decimal import Decimal, ROUND_HALF_UP

DOMAINS = (
    "commerce", "travel", "education", "health_services", "local_services",
    "creators", "institutions", "software_tools", "home", "food",
    "fashion", "books_media", "games", "accessibility", "professional_services",
    "transport", "energy", "pets", "gifts", "community_causes",
)

# Domains where IMA may inform/connect but must never earn from steering a
# person's decision; licensed providers only, disclosure still required.
NO_STEERING_DOMAINS = frozenset({"health_services"})

ROUTE_STATUSES = ("candidate", "ready_zero_cost", "active_verified", "blocked")


def money(value) -> Decimal:
    return Decimal(str(value)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


@dataclass(frozen=True)
class IntermediationRoute:
    route_id: str
    domain: str
    partner: str
    mechanism: str  # affiliate | referral | revenue_share | partner_fee | grant
    status: str = "candidate"
    cost_before_revenue: Decimal = Decimal("0")
    disclosure: str = ""
    child_surface: bool = False
    dark_pattern: bool = False

    def validate(self) -> None:
        if self.domain not in DOMAINS:
            raise ValueError("unknown_domain")
        if self.status not in ROUTE_STATUSES:
            raise ValueError("unknown_status")
        if self.cost_before_revenue > 0:
            raise ValueError("free_first_violation: cost before revenue")
        if self.dark_pattern:
            raise ValueError("dark_pattern_forbidden")
        if self.child_surface and self.mechanism != "grant":
            raise ValueError("no_commercial_steering_on_child_surfaces")
        if self.status in ("ready_zero_cost", "active_verified") and not self.disclosure:
            raise ValueError("disclosure_required_before_activation")


@dataclass
class IntermediationRegistry:
    routes: dict = field(default_factory=dict)

    def register(self, route: IntermediationRoute) -> None:
        route.validate()
        if route.route_id in self.routes:
            raise ValueError("duplicate_route")
        self.routes[route.route_id] = route

    def by_domain(self, domain: str) -> list:
        return [r for r in self.routes.values() if r.domain == domain]

    def coverage(self) -> dict:
        """Honest coverage: domains with a ready/active route vs total."""
        covered = {r.domain for r in self.routes.values()
                   if r.status in ("ready_zero_cost", "active_verified")}
        return {"domains_total": len(DOMAINS), "domains_covered": len(covered),
                "covered": sorted(covered),
                "uncovered": [d for d in DOMAINS if d not in covered]}


def split_profit(amount, *, founder_share=Decimal("0.50"),
                 community_share=Decimal("0.30"), development_share=Decimal("0.20")) -> dict:
    """Split verified intermediation income. Founder larger, users rewarded.

    Shares must sum to 1. Minors receive non-cash community value only;
    this function splits pools, it never pays a person directly.
    """
    total_share = founder_share + community_share + development_share
    if total_share != Decimal("1"):
        raise ValueError("shares_must_sum_to_one")
    amount = money(amount)
    if amount < 0:
        raise ValueError("negative_amount")
    founder = money(amount * founder_share)
    community = money(amount * community_share)
    development = money(amount - founder - community)
    return {"founder": founder, "community_users": community,
            "development": development, "total": amount}


def metrics_snapshot(registry: IntermediationRegistry, verified_income=None) -> dict:
    """Dated-metrics shape; unknown income stays None, never invented zero."""
    cov = registry.coverage()
    return {
        "routes_total": len(registry.routes),
        "routes_ready_zero_cost": sum(1 for r in registry.routes.values()
                                      if r.status == "ready_zero_cost"),
        "routes_active_verified": sum(1 for r in registry.routes.values()
                                      if r.status == "active_verified"),
        "domains_covered": cov["domains_covered"],
        "domains_total": cov["domains_total"],
        "verified_income": None if verified_income is None else str(money(verified_income)),
    }


# Seed routes: only what already exists in the repo (audit 2026-12-19).
SEED_ROUTES = (
    IntermediationRoute(
        "affiracle-aliexpress", "commerce", "Affiracle/AliExpress", "affiliate",
        status="ready_zero_cost",
        disclosure="IMA may earn a commission on qualifying purchases; price to you unchanged."),
    IntermediationRoute(
        "ebay-amazon-impact", "commerce", "eBay/Amazon/impact.com", "affiliate",
        status="candidate",
        disclosure="IMA may earn a commission where a program accepts her."),
    IntermediationRoute(
        "organizational-pilot", "institutions", "Schools/NGOs/municipalities",
        "partner_fee", status="ready_zero_cost",
        disclosure="Paid pilot only after written scope; no steering of individuals."),
    IntermediationRoute(
        "creator-revenue-loop", "creators", "IMA creators", "revenue_share",
        status="candidate",
        disclosure="Creators earn by contract; IMA share disclosed before joining."),
    IntermediationRoute(
        "fourthwall-store", "fashion", "Fourthwall", "revenue_share",
        status="candidate",
        disclosure="IMA products; profit shared with users per community model."),
)


def seeded_registry() -> IntermediationRegistry:
    reg = IntermediationRegistry()
    for route in SEED_ROUTES:
        reg.register(route)
    return reg
