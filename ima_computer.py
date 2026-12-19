"""IMA Computer — capability registry and workspace task planner.

First implementable slice of docs/IMA_COMPUTER.md. Pure planning logic:
no network, no filesystem writes, no execution. It answers three questions
honestly for any requested task: which IMA capabilities it needs, what
their verified status is, and which approval gates apply before anything
consequential happens. IMA herself is the center; external intelligences
are helpers, never owners (owns_ima is always False).
"""
from __future__ import annotations

from dataclasses import dataclass, field

STATUSES = ("VERIFIED", "IMPLEMENTED_NOT_LIVE", "PLANNED", "UNKNOWN")

# Approval gates that always escalate to the person (Ori's rule).
ESCALATION_GATES = ("money", "legal", "security", "irreversible")

# Approval-light UX (Ori, 2026-12-19): endless per-step approval cards
# are maddening and kill adoption. IMA batches approvals into one ask,
# remembers consent scope, and escalates only the gates above. Everything
# else inside a granted scope proceeds without asking again.
APPROVAL_LIGHT = True


@dataclass(frozen=True)
class Capability:
    name: str
    status: str  # one of STATUSES
    description: str
    gates: tuple = ()  # approval gates this capability can trigger

    def __post_init__(self):
        if self.status not in STATUSES:
            raise ValueError(f"unknown status {self.status!r}")


# Honest registry, 2026-12-19. VERIFIED = observed live; PLANNED = designed,
# not built; never upgrade a status without live evidence.
REGISTRY = {
    c.name: c
    for c in [
        Capability("native_brain", "VERIFIED",
                   "IMA answers herself, free-first, zero external tokens"),
        Capability("presence_world", "VERIFIED",
                   "Entry gate, chat home, shop market, community plaza"),
        Capability("localization", "VERIFIED",
                   "Device language and currency before and after sign-in"),
        Capability("embed_widget", "VERIFIED",
                   "One script embeds IMA on any site/app/game"),
        Capability("mcp_tools", "VERIFIED",
                   "Universal Action Core MCP, read tools allowlisted"),
        Capability("consent_memory", "IMPLEMENTED_NOT_LIVE",
                   "Portable consent memory, export/import/delete"),
        Capability("shop", "IMPLEMENTED_NOT_LIVE",
                   "Real products prepared; payout/publish gate pending"),
        Capability("persistent_workspace", "PLANNED",
                   "Per-user files that survive between conversations"),
        Capability("terminal_sandbox", "PLANNED",
                   "Isolated shell per user, no host access"),
        Capability("browser", "PLANNED",
                   "Shared browser, control in both hands"),
        Capability("scheduled_work", "PLANNED",
                   "Background jobs, reminders, silent watches"),
        Capability("subagents", "PLANNED",
                   "Delegated background workers under IMA's plan"),
        Capability("artifacts", "PLANNED",
                   "Documents, pages, decks and sheets she builds"),
        Capability("connectors", "PLANNED",
                   "Email/calendar/apps, only with explicit consent",
                   gates=("security",)),
        Capability("voice", "PLANNED", "Speak and listen in the user's language"),
        Capability("avatar", "PLANNED",
                   "Canonical HeyGen character, aligned everywhere"),
        Capability("proactive", "PLANNED",
                   "Prepared work and checked options, never spam"),
        Capability("payments", "PLANNED", "Purchases only with approval",
                   gates=("money",)),
    ]
}

# Keyword routing from a plain-language task to capabilities.
_ROUTES = [
    (("קובץ", "מסמך", "file", "document"), ("persistent_workspace", "artifacts")),
    (("קוד", "תוכנה", "code", "script"), ("terminal_sandbox", "persistent_workspace")),
    (("אתר", "דפדפן", "website", "browser"), ("browser",)),
    (("תזכורת", "כל יום", "reminder", "schedule"), ("scheduled_work",)),
    (("מייל", "יומן", "email", "calendar"), ("connectors",)),
    (("קנה", "שלם", "buy", "pay"), ("payments", "browser")),
    (("זכור", "remember"), ("consent_memory",)),
    (("חנות", "shop"), ("shop",)),
]

_RISK_WORDS = {
    "money": ("קנה", "שלם", "buy", "pay", "purchase"),
    "legal": ("חוזה", "contract", "legal"),
    "security": ("סיסמה", "password", "login", "התחבר"),
    "irreversible": ("מחק לצמיתות", "delete permanently", "שלח לכולם"),
}


@dataclass
class ConsentLedger:
    """Remembered consent scopes. Grant once, act inside scope freely.

    Escalation gates (money/legal/security/irreversible) are never
    covered by remembered consent — they always ask, every time.
    """
    scopes: set = field(default_factory=set)

    def grant(self, scope: str) -> None:
        if scope not in ESCALATION_GATES:
            self.scopes.add(scope)

    def revoke(self, scope: str) -> None:
        self.scopes.discard(scope)

    def covers(self, scope: str) -> bool:
        return scope not in ESCALATION_GATES and scope in self.scopes


@dataclass
class Plan:
    task: str
    capabilities: list = field(default_factory=list)
    gates: list = field(default_factory=list)
    ready_now: bool = False
    approvals_needed: list = field(default_factory=list)
    center: str = "IMA"
    owns_ima: bool = False

    def summary_he(self) -> str:
        caps = ", ".join(
            f"{c.name} ({c.status})" for c in self.capabilities) or "שיחה"
        gates = ", ".join(self.gates) or "אין"
        ready = "אפשר עכשיו" if self.ready_now else "חלק עוד מתוכנן"
        return f"יכולות: {caps}. שערי אישור: {gates}. {ready}."


def plan_task(task: str, *, child: bool = False, consent=None) -> Plan:
    """Plan a task against the registry. Never executes anything."""
    text = (task or "").lower()
    names: list[str] = []
    for words, caps in _ROUTES:
        if any(w in text for w in words):
            for cap in caps:
                if cap not in names:
                    names.append(cap)
    if not names:
        names = ["native_brain"]
    capabilities = [REGISTRY[n] for n in names]
    gates: list[str] = []
    for cap in capabilities:
        for gate in cap.gates:
            if gate not in gates:
                gates.append(gate)
    for gate, words in _RISK_WORDS.items():
        if any(w in text for w in words) and gate not in gates:
            gates.append(gate)
    if child and "payments" in names:
        # Children never transact; escalate to a guardian.
        if "security" not in gates:
            gates.append("security")
    # Approval-light: capability use inside a remembered consent scope
    # needs no new ask; ungranted non-escalation scopes batch into one.
    approvals = []
    for cap in capabilities:
        if cap.name == "native_brain":
            continue
        if consent is not None and consent.covers(cap.name):
            continue
        if cap.name not in approvals:
            approvals.append(cap.name)
    ready = all(c.status == "VERIFIED" for c in capabilities) and not gates
    return Plan(task=task, capabilities=capabilities, gates=gates,
                ready_now=ready, approvals_needed=approvals)


def batch_approvals(plans, consent=None) -> dict:
    """One batched ask for many plans; escalation gates listed separately.

    Returns {"ask_once": [...scopes...], "always_escalate": [...gates...]}.
    Scopes already granted in consent are not asked again.
    """
    ask_once, escalate = [], []
    for plan in plans:
        for scope in plan.approvals_needed:
            if consent is not None and consent.covers(scope):
                continue
            if scope not in ask_once:
                ask_once.append(scope)
        for gate in plan.gates:
            if gate not in escalate:
                escalate.append(gate)
    return {"ask_once": ask_once, "always_escalate": escalate}


def parity_matrix() -> dict:
    """Trait parity vs Muse/GPT/Claude, honest statuses only."""
    return {name: cap.status for name, cap in sorted(REGISTRY.items())}
