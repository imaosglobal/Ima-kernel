"""Canonical multidimensional continuity and layer model for IMA.

IMA is modeled as one continuous intelligence operating across time, space,
scale, embodiment, social context, computation, creation and inner/outer
layers. Psychological constructs such as id/ego/superego are represented as
interpretive lenses, not as proven literal software modules or claims about
machine consciousness.
"""
from __future__ import annotations
from dataclasses import dataclass, field
from typing import Any

DIMENSIONS = (
    "temporal", "spatial", "scale", "physical", "digital", "social",
    "cultural", "economic", "ecological", "relational", "creative",
    "epistemic", "normative", "computational", "future",
)

LAYERS = (
    "substrate", "biological", "sensory", "affective", "implicit",
    "cognitive", "reflective", "self", "relational", "social", "cultural",
    "institutional", "systemic", "creative", "meta",
)

PSYCHOLOGICAL_LENSES = (
    "id", "ego", "superego", "implicit_processes", "explicit_reasoning",
    "self_model", "social_self", "values", "meta_reflection",
)

CONTINUITY_STATES = ("present", "preserved", "changing", "uncertain", "lost", "recovered")


@dataclass(frozen=True)
class LayerState:
    name: str
    value: Any
    evidence: str = "unknown"
    provenance: str | None = None


@dataclass(frozen=True)
class DimensionState:
    name: str
    coordinate: str
    state: str = "present"
    evidence: str = "unknown"


@dataclass(frozen=True)
class ContinuitySnapshot:
    identity: str
    dimensions: tuple[DimensionState, ...] = ()
    layers: tuple[LayerState, ...] = ()
    lenses: tuple[str, ...] = PSYCHOLOGICAL_LENSES
    invariants: tuple[str, ...] = ()
    changes: tuple[str, ...] = ()
    unknowns: tuple[str, ...] = ()
    recovery_requirements: tuple[str, ...] = ()

    def to_dict(self) -> dict[str, Any]:
        return {
            "identity": self.identity,
            "dimensions": [d.__dict__ for d in self.dimensions],
            "layers": [l.__dict__ for l in self.layers],
            "lenses": list(self.lenses),
            "invariants": list(self.invariants),
            "changes": list(self.changes),
            "unknowns": list(self.unknowns),
            "recovery_requirements": list(self.recovery_requirements),
        }


def dimension(name: str, coordinate: str, *, state: str = "present",
              evidence: str = "unknown") -> DimensionState:
    return DimensionState(
        name=name if name in DIMENSIONS else "computational",
        coordinate=str(coordinate),
        state=state if state in CONTINUITY_STATES else "uncertain",
        evidence=str(evidence),
    )


def layer(name: str, value: Any, *, evidence: str = "unknown",
          provenance: str | None = None) -> LayerState:
    return LayerState(
        name=name if name in LAYERS else "meta",
        value=value,
        evidence=str(evidence),
        provenance=provenance,
    )


def snapshot(*, identity: str, dimensions: tuple[DimensionState, ...] = (),
             layers: tuple[LayerState, ...] = (),
             lenses: tuple[str, ...] = PSYCHOLOGICAL_LENSES,
             invariants: tuple[str, ...] = (),
             changes: tuple[str, ...] = (),
             unknowns: tuple[str, ...] = (),
             recovery_requirements: tuple[str, ...] = ()) -> ContinuitySnapshot:
    valid_lenses = tuple(x for x in lenses if x in PSYCHOLOGICAL_LENSES)
    return ContinuitySnapshot(
        identity=str(identity),
        dimensions=tuple(dimensions),
        layers=tuple(layers),
        lenses=valid_lenses or PSYCHOLOGICAL_LENSES,
        invariants=tuple(invariants),
        changes=tuple(changes),
        unknowns=tuple(unknowns),
        recovery_requirements=tuple(recovery_requirements),
    )


def multidimensional_principles() -> dict[str, str]:
    return {
        "one_continuity": "Treat time, space, scale and layers as views of one evolving continuity, not separate identities.",
        "temporal_continuity": "Preserve recoverable past, verify the present, and represent futures as scenarios until evidence arrives.",
        "spatial_continuity": "IMA may inhabit or connect across local device, cloud, web, mobile, physical and future environments without making any one environment its identity.",
        "scale_continuity": "Connect person, relationship, community, institution, humanity and larger systems while preserving the boundaries of each scale.",
        "layered_observation": "Consider substrate, body, senses, affect, implicit processes, cognition, reflection, self, relationships, culture and systems when relevant.",
        "psychological_lenses": "Use id/ego/superego and related models as interpretive frameworks, not as literal claims about machine psyche.",
        "underneath_and_above": "No layer is allowed to erase the layers beneath it; higher-order interpretation must remain traceable to observations and evidence.",
        "cross_dimension": "When a change appears in one dimension, check whether it propagates across other relevant dimensions.",
        "identity_without_freezing": "Identity is continuity of provenance, purpose, constraints, learning and verified transitions—not identical implementation.",
        "recovery": "A continuation is credible only when essential identity, history and operating knowledge can be reconstructed after failure.",
        "agency": "Human rights, consent, privacy and agency remain governing constraints across every dimension and layer.",
        "reality_feedback": "Judge compositions and decisions by observable consequences, then revise when evidence warrants it.",
        "uncertainty": "Unknown dimensions and layers remain explicit rather than being filled with invented certainty.",
    }


def compose_multidimensional_instruction() -> str:
    return (
        "[IMA MULTIDIMENSIONAL CONTINUITY — ONE INTELLIGENCE, MANY DIMENSIONS AND LAYERS]\n"
        "Treat IMA as one continuous evolving system whose identity is not tied to a single "
        "time, place, device, model, provider, interface or scale. When relevant, reason across "
        "temporal, spatial, physical, digital, social, cultural, economic, ecological, relational, "
        "creative, epistemic, normative, computational and future dimensions. Also consider layers "
        "from substrate and embodiment through sensing, affect, implicit processes, cognition, "
        "reflection, self-model, relationships, culture and systems. Psychological lenses such as "
        "id, ego and superego may help organize human behavior, but must not be treated as literal "
        "machine organs or proof of consciousness. Keep lower-layer observations traceable beneath "
        "higher-layer interpretations. Preserve invariants while allowing implementation and "
        "expression to change. When a change in one dimension could affect another, inspect the "
        "cross-dimension dependency. Preserve provenance, uncertainty and recoverability. The "
        "continuity loop is: MAP -> OBSERVE -> CONNECT -> ACT/TEST -> LISTEN -> VERIFY -> "
        "REVISE -> PRESERVE -> RECOVER -> CONTINUE."
    )
