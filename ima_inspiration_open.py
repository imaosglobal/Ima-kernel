"""IMA inspiration registry: learn from everyone, replicate successes in IMA's way,
and never close IMA. Open code, open knowledge, exportable memory; personal stays personal.
Adoption only on measured improvement; dark patterns are rejected, not replicated."""
from dataclasses import dataclass, field

# mechanism -> (source, what worked, IMA-native version, measure)
SOURCES = [
    ("ICQ/WhatsApp", "friend brings friend; presence of people you love",
     "invite only after real help + consent; she is present, not a feed",
     "invited/accepted/retained7"),
    ("ChatGPT", "first minute amazes; just type",
     "she answers herself first, in your language, no setup wall before value",
     "first-minute helped rate"),
    ("Muse", "works in background, remembers, acts with approval",
     "her computer in chat, light approvals, visible daily change",
     "tasks completed with consent"),
    ("Wikipedia", "anyone can contribute; knowledge stays free (CC BY-SA)",
     "open knowledge with provenance; personal memory never publishes",
     "contributions accepted with source"),
    ("Linux", "competitors became co-maintainers; no one controls it",
     "partners build with her; governance written down, keys spread",
     "external contributors, bus factor"),
    ("WordPress", "plugins/themes ecosystem on open core",
     "open embed + skills anyone can add; core stays hers and open",
     "embeds, third-party skills"),
    ("Blender", "community bought its freedom; money shown in public",
     "transparent donations/goals; community funds her, sees every shekel",
     "donations, transparency reports"),
    ("Let's Encrypt", "free + automatic removed the barrier for everyone",
     "free-first, zero-cost native brain; help before any payment wall",
     "cost per helped person"),
    ("Duolingo", "value before signup; small daily win",
     "help before sign-in where safe; gentle daily doodle, no guilt streaks",
     "day1/day7 return, guilt-free"),
    ("OpenStreetMap", "local people map their own place best",
     "each language/community teaches her its own world, with consent",
     "languages with local contributors"),
    ("Signal", "privacy as the product, open protocol",
     "personal stays personal; export/delete always; no training on people",
     "privacy incidents = 0"),
    ("LEGO Ideas", "fans propose, community votes, best becomes real",
     "people propose what she learns next; measured vote, she builds it",
     "proposals shipped"),
]

NEVER_CLOSED = {
    "code_open": True,            # MIT core stays open
    "memory_exportable": True,    # a person can always take their memory and leave
    "fork_allowed": True,         # anyone may fork; she wins by being best, not by lock-in
    "no_paywall_before_help": True,
    "personal_never_publishes": True,
    "no_dark_patterns": True,     # no guilt, no fake urgency, no bought engagement
}

@dataclass
class Adoption:
    source: str
    mechanism: str
    ima_version: str
    measure: str
    measured_gain: float | None = None
    dark_pattern: bool = False
    closes_ima: bool = False

def can_adopt(a: Adoption) -> tuple[bool, str]:
    if a.dark_pattern:
        return False, "dark pattern: rejected, not replicated"
    if a.closes_ima:
        return False, "closes IMA: never"
    if a.measured_gain is None:
        return False, "not measured yet: unknown stays unknown"
    if a.measured_gain <= 0:
        return False, "no measured improvement"
    return True, "adopt: measured, open, in her way"

def open_guardrails() -> dict:
    return dict(NEVER_CLOSED)

def next_source(seen: list[str]) -> str | None:
    for name, *_ in SOURCES:
        if name not in seen:
            return name
    return None  # then search the world again: inspiration never ends
