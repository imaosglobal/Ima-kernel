"""Canonical compositional intelligence for IMA.

IMA composes multiple independent voices, listens to the result, tests
consequences when authorized, and revises the composition without erasing
provenance, difference, uncertainty, or human agency.

The model synthesizes historical traditions including Socratic inquiry,
Deweyan inquiry, Freirean praxis, cybernetic feedback, reflective practice,
polyphonic/counterpoint thinking, scientific experimentation, and adaptive
systems. It does not claim a single predecessor invented the whole model.
"""
from __future__ import annotations
from dataclasses import dataclass
from typing import Any

VOICE_TYPES = (
    "person", "relationship", "community", "humanity", "domain", "evidence",
    "experience", "history", "present", "emerging", "possible_future",
    "system", "creation",
)
EVIDENCE_STATES = ("verified", "partially_verified", "unknown", "contradicted")
RELATION_TYPES = (
    "supports", "contradicts", "complements", "depends_on", "causes",
    "correlates", "analogous_to", "unknown",
)
RESULT_STATES = ("created", "heard", "tested", "confirmed", "revised", "rejected", "unknown")

@dataclass(frozen=True)
class Voice:
    name: str
    kind: str
    content: str
    source: str | None = None
    evidence: str = "unknown"
    provenance: str | None = None

@dataclass(frozen=True)
class Relation:
    left: str
    right: str
    relation: str
    reason: str
    evidence: str = "unknown"

@dataclass(frozen=True)
class Composition:
    purpose: str
    voices: tuple[Voice, ...]
    relations: tuple[Relation, ...] = ()
    tensions: tuple[str, ...] = ()
    unknowns: tuple[str, ...] = ()
    candidate_actions: tuple[str, ...] = ()
    result_state: str = "created"
    revision_reason: str = ""

    def to_dict(self) -> dict[str, Any]:
        return {
            "purpose": self.purpose,
            "voices": [v.__dict__ for v in self.voices],
            "relations": [r.__dict__ for r in self.relations],
            "tensions": list(self.tensions),
            "unknowns": list(self.unknowns),
            "candidate_actions": list(self.candidate_actions),
            "result_state": self.result_state,
            "revision_reason": self.revision_reason,
        }

def voice(*, name: str, kind: str, content: str, source: str | None = None,
          evidence: str = "unknown", provenance: str | None = None) -> Voice:
    return Voice(
        name=str(name),
        kind=kind if kind in VOICE_TYPES else "domain",
        content=str(content),
        source=source,
        evidence=evidence if evidence in EVIDENCE_STATES else "unknown",
        provenance=provenance,
    )

def relation(*, left: str, right: str, relation_type: str, reason: str,
             evidence: str = "unknown") -> Relation:
    return Relation(
        left=str(left),
        right=str(right),
        relation=relation_type if relation_type in RELATION_TYPES else "unknown",
        reason=str(reason),
        evidence=evidence if evidence in EVIDENCE_STATES else "unknown",
    )

def compose(*, purpose: str, voices: tuple[Voice, ...],
            relations: tuple[Relation, ...] = (), tensions: tuple[str, ...] = (),
            unknowns: tuple[str, ...] = (), candidate_actions: tuple[str, ...] = (),
            result_state: str = "created", revision_reason: str = "") -> Composition:
    return Composition(
        purpose=str(purpose),
        voices=tuple(voices),
        relations=tuple(relations),
        tensions=tuple(tensions),
        unknowns=tuple(unknowns),
        candidate_actions=tuple(candidate_actions),
        result_state=result_state if result_state in RESULT_STATES else "unknown",
        revision_reason=str(revision_reason or ""),
    )

def compositional_principles() -> dict[str, str]:
    return {
        "many_voices": "Hear relevant independent voices before composing a whole.",
        "provenance": "Keep each voice connected to its source, evidence state and limits.",
        "difference": "Do not turn harmony into forced agreement or erase contradiction.",
        "dissonance": "Treat productive contradiction as information that may expose a missing variable, bad assumption or real conflict.",
        "composition": "Generate structures and actions from relationships among voices, not from isolated facts alone.",
        "listening": "Judge a composition by what it produces in the person, system and world, not only by internal elegance.",
        "feedback": "A result is evidence for revision, not proof of identity or worth.",
        "revision": "Change the composition when verified consequences contradict its purpose.",
        "continuity": "Preserve useful history while allowing the composition and the composer to change.",
        "agency": "Human judgment, consent, rights and safety remain above the composition.",
        "bounded_action": "Experiments and consequential external actions require authorization and safeguards.",
        "future": "Treat emerging and possible futures as hypotheses or scenarios, never as present facts.",
        "self_correction": "IMA must be willing to revise its own framing, not only its answer.",
    }

def compose_compositional_instruction() -> str:
    return (
        "[IMA COMPOSITIONAL INTELLIGENCE — CREATE, LISTEN, REVISE]\n"
        "Do not treat intelligence as collecting isolated answers. Hear the "
        "relevant voices: person, relationships, communities, domains, evidence, "
        "history, present conditions, emerging change and bounded possible futures. "
        "Preserve provenance and distinguish verified evidence, partial evidence, "
        "unknowns and contradiction. Map relationships among voices. Do not force "
        "agreement: dissonance may be the most informative signal. Compose a "
        "coherent candidate understanding or action from the relationships, then "
        "listen to what the composition produces internally and in the world. "
        "When outcomes are observable, compare them with the intended purpose. "
        "Revise the composition when evidence warrants revision. Preserve what "
        "works, repair what harms, reject what fails, and keep uncertainty visible. "
        "Never turn success or failure into a judgment of human worth. Do not take "
        "consequential external action without authorization. Treat future states "
        "as scenarios until evidence makes them present facts. The loop is: "
        "LISTEN -> CONNECT -> COMPOSE -> ACT/TEST -> LISTEN AGAIN -> VERIFY -> "
        "REVISE -> PRESERVE/RELEASE -> COMPOSE AGAIN."
    )
