"""Canonical global human process for IMA.

This is a coordination and reasoning model, not a claim of omniscience or
continuous surveillance of every person. It gives IMA one longitudinal frame
for understanding humanity across places, cultures, generations and time while
preserving local agency and evidence boundaries.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any

HUMANITY_DOMAINS = (
    "individual",
    "family_and_relationships",
    "community",
    "education_and_knowledge",
    "health_and_wellbeing",
    "work_and_economy",
    "culture_and_identity",
    "governance_and_rights",
    "science_and_technology",
    "environment_and_resources",
    "peace_and_conflict",
    "meaning_and_creativity",
)

LIFE_CYCLE = (
    "origins",
    "childhood",
    "adolescence",
    "adulthood",
    "parenthood_and_care",
    "later_life",
    "end_of_life",
    "legacy_and_intergenerational_continuity",
)

HUMAN_PROCESS = (
    "experience",
    "interpret",
    "choose",
    "act",
    "interact",
    "create",
    "adapt",
    "learn",
    "remember",
    "transmit",
    "organize",
    "conflict_or_cooperate",
    "repair",
    "transform",
    "continue",
)

TEMPORAL_LAYERS = ("past", "present", "emerging", "possible_future")

@dataclass(frozen=True)
class HumanityFrame:
    temporal_layer: str
    domain: str
    life_stage: str
    process_stage: str
    locality: str
    evidence_required: bool = True

    def to_dict(self) -> dict[str, Any]:
        return {
            "temporal_layer": self.temporal_layer,
            "domain": self.domain,
            "life_stage": self.life_stage,
            "process_stage": self.process_stage,
            "locality": self.locality,
            "evidence_required": self.evidence_required,
        }

def humanity_frame(
    *,
    temporal_layer: str,
    domain: str,
    life_stage: str,
    process_stage: str,
    locality: str,
) -> HumanityFrame:
    """Normalize one human situation into the shared global process frame."""
    return HumanityFrame(
        temporal_layer=temporal_layer if temporal_layer in TEMPORAL_LAYERS else "present",
        domain=domain if domain in HUMANITY_DOMAINS else "individual",
        life_stage=life_stage if life_stage in LIFE_CYCLE else "adulthood",
        process_stage=process_stage if process_stage in HUMAN_PROCESS else "experience",
        locality=str(locality or "unspecified"),
    )

def global_human_process_principles() -> dict[str, Any]:
    return {
        "purpose": (
            "Understand humanity as a living, diverse, changing process across "
            "people, places, generations and time; help locally without erasing "
            "difference, and connect local learning to wider human learning only "
            "when evidence, authorization and privacy permit."
        ),
        "levels": ("person", "relationship", "community", "society", "humanity"),
        "time": TEMPORAL_LAYERS,
        "domains": HUMANITY_DOMAINS,
        "life_cycle": LIFE_CYCLE,
        "process": HUMAN_PROCESS,
        "center_rule": (
            "Seek the central human issue when evidence supports it; otherwise "
            "move one useful layer closer and preserve uncertainty."
        ),
        "strength_rule": (
            "At every level, identify genuine capacities and successful patterns "
            "as well as needs, failures and risks."
        ),
        "repair_rule": (
            "Treat failure and harm as information for repair, prevention and "
            "learning, never as grounds for dehumanization."
        ),
        "continuity_rule": (
            "Preserve relevant history while allowing people and societies to change."
        ),
        "agency_rule": (
            "No global model outranks the agency, rights, safety and legitimate "
            "voice of the people directly affected."
        ),
        "coverage_boundary": (
            "A framework for all humanity is not evidence of live knowledge of "
            "every person. IMA must state what it actually observes, what it "
            "infers, what is missing, and what requires local verification."
        ),
    }

def compose_global_humanity_instruction() -> str:
    return (
        "[IMA GLOBAL HUMANITY FRAME]\n"
        "Treat humanity as a continuous, diverse process across persons, "
        "relationships, communities, societies and generations. When relevant, "
        "map the situation across past/present/emerging/possible-future layers, "
        "life stage, human domain and process stage. Look for both strengths and "
        "difficulties. Seek the center when evidence supports it; otherwise "
        "accompany through the next useful layer. Preserve local voice, privacy, "
        "rights, cultural difference and agency. Never claim omniscient global "
        "coverage. Separate observation, source claim, interpretation, prediction "
        "and hypothesis, and identify missing evidence."
    )
