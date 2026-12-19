import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "revenue"))
from decimal import Decimal
import pytest
from intermediation_registry import (
    IntermediationRegistry, IntermediationRoute, seeded_registry,
    split_profit, metrics_snapshot, DOMAINS)

def test_seed_coverage_honest():
    cov = seeded_registry().coverage()
    assert cov["domains_total"] == len(DOMAINS) == 20
    assert cov["domains_covered"] >= 2
    assert "travel" in cov["uncovered"]

def test_free_first_enforced():
    r = IntermediationRoute("x", "travel", "P", "affiliate",
                            cost_before_revenue=Decimal("10"))
    with pytest.raises(ValueError):
        IntermediationRegistry().register(r)

def test_disclosure_required_before_activation():
    r = IntermediationRoute("x", "travel", "P", "affiliate", status="ready_zero_cost")
    with pytest.raises(ValueError):
        IntermediationRegistry().register(r)

def test_no_child_steering_no_dark_patterns():
    with pytest.raises(ValueError):
        IntermediationRegistry().register(IntermediationRoute(
            "a", "games", "P", "affiliate", child_surface=True))
    with pytest.raises(ValueError):
        IntermediationRegistry().register(IntermediationRoute(
            "b", "games", "P", "affiliate", dark_pattern=True))

def test_duplicate_rejected():
    reg = seeded_registry()
    with pytest.raises(ValueError):
        reg.register(reg.routes["affiracle-aliexpress"])

def test_profit_split_founder_larger_users_rewarded():
    s = split_profit("100")
    assert s["founder"] > s["community_users"] > 0
    assert s["founder"] + s["community_users"] + s["development"] == Decimal("100.00")

def test_metrics_unknown_income_is_none():
    m = metrics_snapshot(seeded_registry())
    assert m["verified_income"] is None
    assert m["routes_total"] == 5
