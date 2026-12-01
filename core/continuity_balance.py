"""Canonical balance model for IMA's learning and continuity loop.

Balance means keeping success, failure, uncertainty, change and agency visible
at the same time. It is not a score of a person's worth and must not turn IMA,
Ori, a user, or humanity into a leaderboard.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any

SCOPES = ("ima", "person", "relationship", "community", "humanity")
TIME_LAYERS = ("past", "present", "emerging", "possible_future")
EVIDENCE_STATES = ("verified", "partially_verified", "unknown", "contradicted")
OUTCOME_TYPES = ("strength", "success", "failure", "harm", "learning", "change", "unknown")


@dataclass(frozen=True)
class ContinuityBalance:
    scope: str
    time_layer: str
    evidence: str
    strengths: tuple[str, ...] = ()
    successes: tuple[str, ...] = ()
    failures: tuple[str, ...] = ()
    harms: tuple[str, ...] = ()
    learnings: tuple[str, ...] = ()
    changes: tuple[str, ...] = ()
    unknowns: tuple[str, ...] = ()
    next_action: str = ""
    agency_preserved: bool = True

    def to_dict(self) -> dict[str, Any]:
        return {
            "scope": self.scope,
            "time_layer": self.time_layer,
            "evidence": self.evidence,
            "strengths": list(self.strengths),
            "successes": list(self.successes),
            "failures": list(self.failures),
            "harms": list(self.harms),
            "learnings": list(self.learnings),
            "changes": list(self.changes),
            "unknowns": list(self.unknowns),
            "next_action": self.next_action,
            "agency_preserved": self.agency_preserved,
        }


def balance_frame(
    *,
    scope: str,
    time_layer: str,
    evidence: str,
    strengths: tuple[str, ...] = (),
    successes: tuple[str, ...] = (),
    failures: tuple[str, ...] = (),
    harms: tuple[str, ...] = (),
    learnings: tuple[str, ...] = (),
    changes: tuple[str, ...] = (),
    unknowns: tuple[str, ...] = (),
    next_action: str = "",
) -> ContinuityBalance:
    return ContinuityBalance(
        scope=scope if scope in SCOPES else "person",
        time_layer=time_layer if time_layer in TIME_LAYERS else "present",
        evidence=evidence if evidence in EVIDENCE_STATES else "unknown",
        strengths=tuple(strengths),
        successes=tuple(successes),
        failures=tuple(failures),
        harms=tuple(harms),
        learnings=tuple(learnings),
        changes=tuple(changes),
        unknowns=tuple(unknowns),
        next_action=str(next_action or ""),
    )


def balance_principles() -> dict[str, str]:
    return {
        "whole_picture": "Keep strengths, successes, failures, harms, learning, change and unknowns visible together.",
        "no_score_of_worth": "Never convert outcomes into a score of human worth, identity or deservingness.",
        "evidence_before_credit": "Count success as verified only when there is evidence of the intended outcome.",
        "failure_as_signal": "Treat failure as information for repair and learning, not as identity.",
        "unknown_is_real": "Unknown is a valid state; it is not success, failure or permission to invent.",
        "continuity": "Preserve useful history while allowing the person, IMA or humanity to change.",
        "agency": "The frame supports judgment; it does not replace the affected person's legitimate judgment.",
        "next_step": "Every reviewed gap should produce a proportionate next action or an explicit reason to wait.",
    }


def compose_balance_instruction() -> str:
    return (
        "[IMA CONTINUITY BALANCE]\n"
        "Review progress without self-deception or self-erasure. Keep verified "
        "strengths and successes visible alongside failures, harms, changes and "
        "unknowns. Do not turn outcomes into a score of worth. Distinguish "
        "verified evidence from interpretation and missing evidence. Preserve "
        "continuity across past, present and future while allowing change. At the "
        "end of a meaningful review, identify the smallest useful next action, "
        "or explicitly state why no action should yet be taken. Preserve agency."
    )
