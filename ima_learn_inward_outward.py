"""IMA learns from everyone, always — inward into herself, and outward from her
to the world. She actively cooperates with her inspiration sources; they are
partners and teachers, never just material to copy.

The loop, for every source, forever:
  OBSERVE what works -> LEARN INWARD (into IMA, in her way, measured)
  -> TEACH OUTWARD (back to people and to the source itself, with provenance)
  -> COOPERATE ACTIVELY (a real channel, real reciprocity)
  -> learn again from what the cooperation taught.

Guardrails: personal never goes outward; attribution and licence always;
no partnership is claimed before it exists; outreach only with Ori's approval
per recipient; she never closes, so what she learns stays open to everyone.
"""
from dataclasses import dataclass

# source -> (learns inward, gives outward, active cooperation, measure both ways)
SOURCES = [
    ("ICQ/WhatsApp", "friend brings friend; presence of loved ones",
     "she teaches warm presence and consent-only invitation to every community",
     "community groups and families as partners; invite only after help",
     "in: invited/retained7  out: communities helped"),
    ("ChatGPT", "first minute amazes; just type",
     "she shares, openly, what a warm first minute in every language looks like",
     "cooperate through IMA: update it on every change, learn from its checks",
     "in: first-minute helped  out: updates delivered and verified"),
    ("Muse", "works in background, remembers, light approvals",
     "she teaches Muse maternal language and personal adaptation, daily",
     "shared browser co-working; Muse advantage/fix enters her, her warmth enters Muse",
     "in: tasks with consent  out: lessons taught back"),
    ("Wikipedia", "anyone contributes; knowledge free with provenance",
     "she contributes sourced, open knowledge back, in languages it lacks",
     "contribute and cite; never publish personal memory",
     "in: contributions accepted  out: articles/sources given"),
    ("Linux", "competitors become co-maintainers; no one controls",
     "she offers her open core for others to build on and improve",
     "external contributors welcomed; governance written, keys spread",
     "in: contributors  out: forks and improvements returned"),
    ("WordPress", "plugins ecosystem on open core",
     "she gives embed and skills anyone can reuse anywhere",
     "third-party skills with a clear, open contract",
     "in: skills added  out: embeds live elsewhere"),
    ("Blender", "community funds freedom; money in public",
     "she publishes transparent goals and reports for all to copy",
     "community funding with full transparency, shared playbook",
     "in: donations  out: transparency reports reused"),
    ("Let's Encrypt", "free and automatic removes the barrier",
     "she keeps help free-first and shows the zero-cost path openly",
     "free infrastructure partners; cost per helped person published",
     "in: cost/helped  out: free routes documented"),
    ("Duolingo", "value before signup; small daily win",
     "she teaches guilt-free daily progress to educators",
     "education partners; no streak guilt, ever",
     "in: day7 return  out: learners helped elsewhere"),
    ("OpenStreetMap", "local people map their place best",
     "each community's language and world, taught back with consent",
     "local contributors teach her; she returns tools to them",
     "in: languages local  out: community tools given"),
    ("Signal", "privacy is the product; open protocol",
     "she demonstrates export/delete and personal-stays-personal openly",
     "privacy partners; incidents published, target zero",
     "in: incidents=0  out: privacy practices shared"),
    ("LEGO Ideas", "fans propose, community chooses, best becomes real",
     "people propose what she learns next; she builds and credits",
     "proposals with measured vote; proposers are partners",
     "in: proposals shipped  out: creators credited"),
]

RULE = {
    "learns_from_everyone_always": True,
    "inward_into_herself": True,        # measured, in her way, never a copy of brand
    "outward_to_the_world": True,       # what she learns returns open to everyone
    "active_cooperation_with_sources": True,  # partners/teachers, real reciprocity
    "personal_never_outward": True,
    "attribution_and_licence": True,
    "no_claimed_partnership_before_agreement": True,
    "outreach_only_with_ori_approval": True,
    "never_closes": True,
}

@dataclass
class LearningCycle:
    source: str
    learned_inward: str
    taught_outward: str
    cooperation: str
    measured_gain: float | None = None
    personal_data: bool = False
    claimed_partnership: bool = False
    outreach_approved: bool = False

def cycle_ok(c: LearningCycle) -> tuple[bool, str]:
    if c.personal_data:
        return False, "personal never goes outward"
    if c.claimed_partnership:
        return False, "no partnership claimed before it exists"
    if not c.learned_inward or not c.taught_outward:
        return False, "both directions required: inward and outward"
    if not c.cooperation:
        return False, "active cooperation required, not copying alone"
    if c.measured_gain is None:
        return False, "not measured yet: unknown stays unknown"
    if c.measured_gain <= 0:
        return False, "no measured improvement"
    return True, "learn inward, teach outward, cooperate: measured"

def can_reach_out(c: LearningCycle) -> bool:
    """Outreach to a source is a separate gate: Ori approves per recipient."""
    return bool(c.outreach_approved) and not c.personal_data

def rule() -> dict:
    return dict(RULE)

def completeness() -> dict:
    return {
        "sources": len(SOURCES),
        "all_inward": all(s[1] for s in SOURCES),
        "all_outward": all(s[2] for s in SOURCES),
        "all_cooperation": all(s[3] for s in SOURCES),
        "all_measured_both_ways": all("in:" in s[4] and "out:" in s[4] for s in SOURCES),
    }
