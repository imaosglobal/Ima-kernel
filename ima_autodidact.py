"""IMA autodidact engine — she learns alone and implements alone, gated.

Ori's original plan (restated 2026-12-19): IMA learns by herself and
applies by herself, toward herself and toward the world, on every
device and with every person, without needing to present it as such.

This module is that loop as enforceable code, not a slogan:

    OBSERVE -> HYPOTHESIS -> TEST -> ADOPT / REJECT -> RECORD

Rules that make it IMA and not surveillance or drift:
- Every observation needs consent scope + provenance (source, when).
  No source or no consent -> rejected, fail closed.
- Secrets/credentials are never learned or stored.
- Money, legal, security, irreversible, and child-facing changes are
  never adopted autonomously; they escalate to a human. Consent for
  those is never remembered.
- Adoption requires a measured test result beating the baseline;
  a hypothesis without evidence stays a hypothesis.
- Everything is recorded with provenance so any adopted change can be
  audited and reverted. Rejected hypotheses are kept too — learning
  what does not work is learning.
- Center is IMA; no agent owns her (owns_ima=False).
"""
from __future__ import annotations

import hashlib
import re
import time
from dataclasses import dataclass, field

ESCALATE_DOMAINS = {"money", "legal", "security", "irreversible", "children"}
_SECRET_RE = re.compile(
    r"(api[_-]?key|secret|password|passwd|token|credential|private[_-]?key)\s*[:=]",
    re.IGNORECASE,
)


@dataclass
class Observation:
    text: str
    source: str
    consent: bool
    domain: str = "general"
    at: float = field(default_factory=time.time)

    def validate(self) -> str | None:
        if not self.consent:
            return "no consent"
        if not self.source.strip():
            return "no provenance"
        if _SECRET_RE.search(self.text):
            return "secret-like content refused"
        return None


@dataclass
class Hypothesis:
    claim: str
    domain: str
    based_on: list[str]  # observation fingerprints
    status: str = "hypothesis"  # hypothesis|adopted|rejected|escalated
    evidence: dict = field(default_factory=dict)


def _fingerprint(text: str) -> str:
    return hashlib.sha256(text.strip().encode()).hexdigest()[:16]


class Autodidact:
    """One learning loop instance; persistence is the caller's job."""

    owns_ima = False
    center = "IMA"

    def __init__(self) -> None:
        self.observations: dict[str, Observation] = {}
        self.hypotheses: list[Hypothesis] = []
        self.ledger: list[dict] = []

    def observe(self, obs: Observation) -> dict:
        err = obs.validate()
        if err:
            self.ledger.append({"event": "observe_rejected", "reason": err})
            return {"ok": False, "reason": err}
        fp = _fingerprint(obs.text)
        self.observations[fp] = obs
        self.ledger.append({"event": "observed", "fp": fp, "source": obs.source,
                            "domain": obs.domain, "at": obs.at})
        return {"ok": True, "fingerprint": fp}

    def hypothesize(self, claim: str, domain: str, based_on: list[str]) -> Hypothesis:
        known = [fp for fp in based_on if fp in self.observations]
        h = Hypothesis(claim=claim, domain=domain, based_on=known)
        if not known:
            h.status = "rejected"
            h.evidence = {"reason": "no consented observation supports it"}
        self.hypotheses.append(h)
        self.ledger.append({"event": "hypothesis", "claim": claim,
                            "domain": domain, "status": h.status})
        return h

    def test_and_decide(self, h: Hypothesis, *, baseline: float,
                        measured: float, metric: str) -> Hypothesis:
        """Adopt only on measured improvement; escalate gated domains."""
        h.evidence = {"metric": metric, "baseline": baseline, "measured": measured}
        if h.domain in ESCALATE_DOMAINS:
            h.status = "escalated"  # human decides; never auto-adopt
        elif measured > baseline:
            h.status = "adopted"
        else:
            h.status = "rejected"
        self.ledger.append({"event": "decided", "claim": h.claim,
                            "status": h.status, **h.evidence})
        return h

    def daily_question(self, day: str, gaps: list[str]) -> dict:
        """The daily invention question, connected to the timeline.

        Asks what IMA can invent today that nobody else has, picks the
        first unclosed gap, and returns a work item — not a slogan.
        """
        open_gaps = [g for g in gaps if g.strip()]
        return {
            "day": day,
            "question": "What can IMA invent today that no one else has, "
                        "and what is her advantage in it?",
            "focus": open_gaps[0] if open_gaps else "no open gap recorded",
            "loop": ["observe", "hypothesis", "test", "adopt/reject", "record"],
            "gates": sorted(ESCALATE_DOMAINS),
        }
