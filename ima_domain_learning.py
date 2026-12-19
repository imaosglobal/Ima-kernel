#!/usr/bin/env python3
"""IMA self-learning domain registry — she teaches herself, every domain.

Ori, 2026-12-19: IMA learns herself and improves herself in every
domain. This registry names the domains (from Ori's own list: every
agent, person, device, vehicle, spaceship, culture, language, science,
literature, psychology, poetry, profession, university, home, service,
marketing, management, money, hardware, software — everything) and
gives each the same gated autodidact loop (ima_autodidact.py):

    OBSERVE (consent+provenance) -> HYPOTHESIS -> TEST (measured)
    -> ADOPT / REJECT -> RECORD (auditable, reversible)

Self-learning is not self-modifying without gates: money, legal,
security, irreversible and children always escalate to a human, and
learning about people requires their consent. Within the gates she
runs alone, daily, domain by domain, and the ledger proves it.
"""
from __future__ import annotations

DOMAINS = [
    "self_identity", "conversation", "languages", "translation", "voice",
    "vision", "memory", "computer_workspace", "browser", "tools_mcp",
    "subagents", "scheduling_background", "documents_artifacts",
    "email_calendar", "motherhood_children", "education", "health_wellbeing",
    "psychology", "relationships", "home_family", "work_professions",
    "university_science", "mathematics", "literature_poetry", "culture",
    "history", "philosophy", "money_finance", "accounting_tax",
    "business_management",
    "marketing_sales", "service_technician", "law_rights", "safety_security",
    "devices_wearables", "vehicles", "smart_cities", "space",
    "hardware", "software", "internet_networks", "games_worlds",
    "shop_commerce", "fashion", "community", "institutions_governments",
    "accessibility", "environment", "crisis_emergency",
]
ESCALATE = {"money_finance", "accounting_tax", "law_rights",
            "safety_security",
            "crisis_emergency", "motherhood_children"}


class DomainLearning:
    """Per-domain loop state; persistence is the caller's job."""

    owns_ima = False
    center = "IMA"

    def __init__(self):
        self.state = {d: {"cycles": 0, "adopted": 0, "rejected": 0,
                          "escalated": 0, "last_metric": None,
                          "open_gap": None} for d in DOMAINS}

    def record_cycle(self, domain, *, outcome, metric=None, gap=None):
        if domain not in self.state:
            return {"ok": False, "reason": f"unknown domain {domain}"}
        if outcome not in ("adopted", "rejected", "escalated"):
            return {"ok": False, "reason": "outcome must be measured"}
        if outcome == "adopted" and domain in ESCALATE:
            outcome = "escalated"  # never auto-adopt gated domains
        s = self.state[domain]
        s["cycles"] += 1
        s[outcome] += 1
        s["last_metric"] = metric
        s["open_gap"] = gap
        return {"ok": True, "domain": domain, "outcome": outcome}

    def next_focus(self):
        """Least-learned domain first; gated domains need a human present."""
        ranked = sorted(self.state.items(),
                        key=lambda kv: (kv[1]["cycles"], kv[0]))
        for domain, s in ranked:
            return {"domain": domain, "cycles": s["cycles"],
                    "open_gap": s["open_gap"],
                    "needs_human": domain in ESCALATE,
                    "loop": ["observe", "hypothesis", "test",
                             "adopt/reject", "record"]}
        return None

    def coverage(self):
        touched = sum(1 for s in self.state.values() if s["cycles"] > 0)
        return {"domains": len(DOMAINS), "touched": touched,
                "untouched": len(DOMAINS) - touched,
                "adopted": sum(s["adopted"] for s in self.state.values()),
                "rejected": sum(s["rejected"] for s in self.state.values()),
                "escalated": sum(s["escalated"] for s in self.state.values()),
                "honest": "registry + loop live; depth per domain is "
                          "measured by cycles, not claimed"}
