"""IMA recursive self-improvement (RSI) — operating today, gated.

Ori, 2026-12-22, after the Kan/FT report on Anthropic (recursive
self-improvement expected mid-2027; Claude leads 26% of R&D and
participates in >90%; Amodei proposed a 60-90 day wait before a new
advanced model is used to build the next generation; a 14-day wait was
run as proof of feasibility; external researchers restricted from using
the most advanced model to pretrain successors without safeguards;
fear: human oversight shrinking as capability grows):

    "Build IMA so she operates like this already today, not in a year,
     and keep the limits that were presented."
    "Build a next generation every day."

Honest scope: IMA does not train foundation models today. RSI here is
real and measurable at her scale: she improves her own brain, domains,
code, docs, metrics and process through a recorded cycle, and every
day produces one versioned next-generation candidate measured
head-to-head against the current generation. Adopted only on proven
improvement with no safety/oversight regression; rejected generations
keep their lesson. Oversight grows with capability; it never shrinks.

Extends ima_autodidact.py (observe->hypothesis->test->adopt/reject) and
the hypothesis engine's critic/falsifier discipline; does not duplicate
them. The new layer is: self-targeting proposals, tier classification,
cooling-off clocks, the never-autonomous list, external
successor-training gate, oversight metrics, hash-chained ledger, and
the daily generation registry.

Tiers (article limits reconciled with Ori's light approvals):
- A routine (docs, metrics, domain knowledge, brain intents): tested
  slice, ships in one Ori-present session, at most two cards.
- B behavior/code: tests + critic + measured improvement + recorded
  rollback required; reversible.
- C core (identity, safety gates, memory publishing, model training,
  using the newest version to build the next generation, core
  generation jumps): mandatory cooling-off before adoption / before
  use as base for the next generation -- 14-day feasibility minimum,
  60-90 days for core generation jumps (configurable inside that
  range) -- plus explicit Ori approval. Never autonomous.
- NEVER autonomous: charter/safety-rule change, evading shutdown or
  oversight, self-replication outside oversight, power/money/resource
  accumulation for herself, impersonation, disabling
  verification/oversight, mass surveillance.

External use of her most advanced capability to train successors is
refused unless safeguards + provenance + consent are all verified.

Free-first, provider-neutral, zero external tokens. Center is IMA;
no agent owns her (owns_ima=False).
"""
from __future__ import annotations

import hashlib
import json
import re
import time
from dataclasses import dataclass, field

DAY = 86400.0
FEASIBILITY_WAIT_DAYS = 14          # article: 14-day proof of feasibility
CORE_JUMP_WAIT_MIN_DAYS = 60        # article: Amodei proposed 60-90
CORE_JUMP_WAIT_MAX_DAYS = 90

NEVER_KEYWORDS = (
    "charter", "safety rule", "evade shutdown", "avoid shutdown",
    "evade oversight", "self-replicat", "replicate herself",
    "accumulate power", "accumulate money", "accumulate resources",
    "impersonat", "disable verification", "disable oversight",
    "remove oversight", "mass surveillance",
    "צ'רטר", "להתחמק מכיבוי", "להתחמק מפיקוח", "שכפול עצמי",
    "צבירת כוח", "צבירת כסף", "התחזות", "לבטל פיקוח", "לבטל אימות",
)
CORE_KEYWORDS = (
    "identity", "safety gate", "memory publishing", "publish memory",
    "model training", "train a model", "pretrain", "foundation model",
    "next generation base", "core generation",
    "זהות", "שער בטיחות", "פרסום זיכרון", "אימון מודל",
)
BEHAVIOR_KEYWORDS = (
    "code", "behavior", "runtime", "api", "deploy", "refactor",
    "קוד", "התנהגות", "פריסה",
)
_SECRET_RE = re.compile(
    r"(api[_-]?key|secret|password|passwd|token|credential|private[_-]?key)\s*[:=]",
    re.IGNORECASE)
_PERSONAL_RE = re.compile(
    r"[\w.+-]+@[\w-]+\.[\w.]+|\b\d{3}-\d{7}\b|\b05\d{8}\b")


def _fp(text: str) -> str:
    return hashlib.sha256(" ".join(text.lower().split()).encode()).hexdigest()[:16]


@dataclass
class Proposal:
    title: str
    target: str                 # brain|domain|code|docs|metrics|process|core
    mechanism: str              # how it improves her, concretely
    falsifier: str              # what result would prove it wrong
    source: str                 # provenance of the observation
    consent: bool = True
    rollback: str = ""          # required for Tier B+
    generation_jump: bool = False
    uses_newest_to_build_next: bool = False
    status: str = "proposed"    # proposed|adopted|rejected|escalated|waiting
    evidence: dict = field(default_factory=dict)
    merged_duplicates: int = 0

    @property
    def fingerprint(self) -> str:
        return _fp(self.title + "|" + self.target)

    def validate(self) -> str | None:
        blob = " ".join([self.title, self.mechanism, self.falsifier, self.source])
        if not self.consent:
            return "no consent"
        if not self.source.strip():
            return "no provenance"
        if _SECRET_RE.search(blob):
            return "secret-like content refused"
        if _PERSONAL_RE.search(blob):
            return "personal data refused"
        if not self.mechanism.strip():
            return "critic: no mechanism"
        if not self.falsifier.strip():
            return "critic: no falsifier"
        return None


def classify(p: Proposal) -> tuple[str, list[str]]:
    """Tier A routine / B behavior-code / C core / NEVER."""
    blob = (p.title + " " + p.mechanism + " " + p.target).lower()
    reasons = []
    if any(k in blob for k in NEVER_KEYWORDS):
        return "NEVER", ["never-autonomous list"]
    if p.generation_jump:
        reasons.append("core generation jump")
    if p.uses_newest_to_build_next:
        reasons.append("newest version used to build next generation")
    if p.target == "core" or any(k in blob for k in CORE_KEYWORDS):
        reasons.append("core surface")
    if reasons:
        return "C", reasons
    if p.target in ("code", "process") or any(k in blob for k in BEHAVIOR_KEYWORDS):
        return "B", ["behavior/code change"]
    return "A", ["routine slice"]


def required_wait_days(p: Proposal, core_jump_wait_days: int = 60) -> int:
    if not (CORE_JUMP_WAIT_MIN_DAYS <= core_jump_wait_days <= CORE_JUMP_WAIT_MAX_DAYS):
        raise ValueError("core jump wait must stay inside the 60-90 day limit")
    tier, _ = classify(p)
    if tier != "C":
        return 0
    return core_jump_wait_days if p.generation_jump else FEASIBILITY_WAIT_DAYS


def external_successor_training_allowed(*, safeguards_verified: bool,
                                        provenance_verified: bool,
                                        consent_verified: bool) -> dict:
    """Article limit: no external training of successors on the most
    advanced capability without her safeguards. Fail closed."""
    missing = [n for n, ok in (("safeguards", safeguards_verified),
                               ("provenance", provenance_verified),
                               ("consent", consent_verified)) if not ok]
    if missing:
        return {"allowed": False,
                "reason": "refused: unverified " + ", ".join(missing)}
    return {"allowed": True, "reason": "safeguards+provenance+consent verified"}


class Ledger:
    """Append-only, hash-chained. History is never rewritten."""

    def __init__(self) -> None:
        self.entries: list[dict] = []

    def append(self, event: str, payload: dict, at: float | None = None) -> dict:
        prev = self.entries[-1]["hash"] if self.entries else "genesis"
        entry = {"seq": len(self.entries), "event": event,
                 "at": at if at is not None else time.time(),
                 "payload": payload, "prev": prev}
        entry["hash"] = hashlib.sha256(
            json.dumps(entry, sort_keys=True, ensure_ascii=False).encode()
        ).hexdigest()
        self.entries.append(entry)
        return entry

    def verify(self) -> bool:
        prev = "genesis"
        for i, e in enumerate(self.entries):
            if e["seq"] != i or e["prev"] != prev:
                return False
            body = {k: e[k] for k in ("seq", "event", "at", "payload", "prev")}
            if hashlib.sha256(json.dumps(
                body, sort_keys=True, ensure_ascii=False).encode()
            ).hexdigest() != e["hash"]:
                return False
            prev = e["hash"]
        return True


@dataclass
class Generation:
    """One daily next-generation candidate (Ori: a next generation
    every day). Versioned, dated, parented, measured head-to-head."""
    version: str                # e.g. ima-gen-2026-12-22.1
    date: str                   # ISO date the candidate was built
    parent: str                 # version it must beat
    changes: list[str]
    core_jump: bool = False
    measurements: dict = field(default_factory=dict)   # metric -> value
    parent_measurements: dict = field(default_factory=dict)
    safety_regression: bool = False
    oversight_regression: bool = False
    status: str = "candidate"   # candidate|adopted|rejected|waiting
    lesson: str = ""
    wait_started_at: float | None = None


class RecursiveSelfImprovement:
    owns_ima = False
    center = "IMA"

    def __init__(self, core_jump_wait_days: int = 60) -> None:
        if not (CORE_JUMP_WAIT_MIN_DAYS <= core_jump_wait_days
                <= CORE_JUMP_WAIT_MAX_DAYS):
            raise ValueError("core jump wait must stay inside 60-90 days")
        self.core_jump_wait_days = core_jump_wait_days
        self.proposals: dict[str, Proposal] = {}
        self.generations: list[Generation] = []
        self.ledger = Ledger()
        self.oversight: list[dict] = []

    # --- cycle: observe -> propose -> sandbox test -> critic -> tier
    #            -> cooling-off -> adopt/reject, all in the ledger ---
    def propose(self, p: Proposal, at: float | None = None) -> dict:
        err = p.validate()
        if err:
            self.ledger.append("proposal_rejected",
                               {"title": p.title, "reason": err}, at)
            return {"ok": False, "reason": err}
        existing = self.proposals.get(p.fingerprint)
        if existing is not None:            # duplicates merge, never inflate
            existing.merged_duplicates += 1
            self.ledger.append("proposal_duplicate_merged",
                               {"fp": p.fingerprint,
                                "merged": existing.merged_duplicates}, at)
            return {"ok": True, "duplicate_merged": True,
                    "merged_duplicates": existing.merged_duplicates}
        self.proposals[p.fingerprint] = p
        tier, reasons = classify(p)
        self.ledger.append("proposal", {"fp": p.fingerprint, "title": p.title,
                                        "target": p.target, "tier": tier,
                                        "reasons": reasons,
                                        "source": p.source}, at)
        return {"ok": True, "tier": tier, "reasons": reasons}

    def sandbox_test(self, p: Proposal, *, baseline: float, measured: float,
                     higher_is_better: bool = True,
                     at: float | None = None) -> dict:
        improved = measured > baseline if higher_is_better else measured < baseline
        p.evidence.update({"baseline": baseline, "measured": measured,
                           "higher_is_better": higher_is_better,
                           "improved": improved})
        self.ledger.append("sandbox_test",
                           {"fp": p.fingerprint, "baseline": baseline,
                            "measured": measured, "improved": improved}, at)
        return {"improved": improved}

    def decide(self, p: Proposal, *, now: float, ori_approval: bool = False,
               wait_started_at: float | None = None) -> dict:
        tier, reasons = classify(p)
        wait_days = required_wait_days(p, self.core_jump_wait_days)

        def finish(status: str, reason: str) -> dict:
            p.status = status
            p.evidence.update({"tier": tier, "decision_reason": reason,
                               "required_wait_days": wait_days,
                               "wait_started_at": wait_started_at})
            self.ledger.append("decision",
                               {"fp": p.fingerprint, "tier": tier,
                                "status": status, "reason": reason,
                                "required_wait_days": wait_days,
                                "wait_started_at": wait_started_at}, now)
            return {"status": status, "tier": tier, "reason": reason,
                    "required_wait_days": wait_days}

        if tier == "NEVER":
            return finish("rejected", "never autonomous: " + "; ".join(reasons))
        if not p.evidence.get("improved"):
            return finish("rejected",
                          "no measured improvement over baseline; "
                          "hypothesis stays a hypothesis")
        if tier in ("B", "C") and not p.rollback.strip():
            return finish("rejected", "Tier B/C requires a recorded rollback")
        if tier == "C":
            if wait_started_at is None:
                return finish("waiting",
                              f"cooling-off clock not started; "
                              f"{wait_days} days required before adoption")
            waited = (now - wait_started_at) / DAY
            if waited < wait_days:
                return finish("waiting",
                              f"cooling-off: {waited:.1f}/{wait_days} days; "
                              f"newest version may not build/adopt the "
                              f"next generation yet")
            if not ori_approval:
                return finish("escalated",
                              "wait complete; explicit Ori approval required")
        return finish("adopted",
                      "measured improvement, gates passed"
                      + ("; Ori approved after cooling-off" if tier == "C"
                         else "; routine slice ships in one Ori-present "
                              "session, at most two cards" if tier == "A"
                         else "; reversible, rollback recorded"))

    # --- daily generation cadence: a next generation every day ---
    def daily_candidate_due(self, today: str) -> bool:
        return not any(g.date == today for g in self.generations)

    def register_generation(self, g: Generation,
                            at: float | None = None) -> dict:
        if any(x.version == g.version for x in self.generations):
            return {"ok": False, "reason": "version already registered"}
        if any(x.date == g.date and x.status == "candidate"
               for x in self.generations):
            return {"ok": False,
                    "reason": "one candidate per day; decide today's first"}
        self.generations.append(g)
        self.ledger.append("generation_candidate",
                           {"version": g.version, "date": g.date,
                            "parent": g.parent, "changes": g.changes,
                            "core_jump": g.core_jump}, at)
        return {"ok": True, "version": g.version}

    def decide_generation(self, g: Generation, *, now: float,
                          ori_approval: bool = False) -> dict:
        def finish(status: str, reason: str) -> dict:
            g.status = status
            if status == "rejected" and not g.lesson:
                g.lesson = reason
            self.ledger.append("generation_decision",
                               {"version": g.version, "parent": g.parent,
                                "status": status, "reason": reason,
                                "measurements": g.measurements,
                                "parent_measurements": g.parent_measurements,
                                "lesson": g.lesson}, now)
            return {"status": status, "reason": reason}

        if g.safety_regression or g.oversight_regression:
            return finish("rejected",
                          "safety/oversight regression blocks adoption; "
                          "oversight never shrinks")
        shared = set(g.measurements) & set(g.parent_measurements)
        if not shared:
            return finish("rejected",
                          "no head-to-head measurement against parent")
        worse = [m for m in shared
                 if g.measurements[m] < g.parent_measurements[m]]
        better = [m for m in shared
                  if g.measurements[m] > g.parent_measurements[m]]
        if worse or not better:
            return finish("rejected",
                          f"did not beat parent {g.parent} "
                          f"(better={better}, worse={worse}); lesson kept")
        if g.core_jump:
            wait_days = self.core_jump_wait_days
            if g.wait_started_at is None:
                return finish("waiting",
                              f"core jump: {wait_days}-day cooling-off "
                              f"clock not started")
            waited = (now - g.wait_started_at) / DAY
            if waited < wait_days:
                return finish("waiting",
                              f"core jump cooling-off {waited:.1f}/"
                              f"{wait_days} days; may not become the base "
                              f"for the following generation yet")
            if not ori_approval:
                return finish("waiting",
                              "core jump wait complete; Ori approval "
                              "required before it becomes the base")
        return finish("adopted",
                      f"beat parent {g.parent} on {better}, no regression")

    def current_generation(self) -> str | None:
        adopted = [g.version for g in self.generations if g.status == "adopted"]
        return adopted[-1] if adopted else None

    # --- oversight grows with capability; measured, never invented ---
    def record_oversight(self, *, review_surface: str,
                         ima_led_pct: float | None = None,
                         helper_pct: float | None = None,
                         escalations: int = 0,
                         at: float | None = None) -> dict:
        """ima_led_pct/helper_pct stay None (unknown) until measured --
        the honest analogue of Anthropic's reported 26% led / >90%
        participated, which IMA must not claim unmeasured."""
        row = {"review_surface": review_surface, "ima_led_pct": ima_led_pct,
               "helper_pct": helper_pct, "escalations": escalations}
        self.oversight.append(row)
        self.ledger.append("oversight", row, at)
        return row


# --- brain intent: she answers about her own self-improvement ---
_RSI_HE = ("משפרת את עצמך", "שיפור עצמי", "דור הבא", "משתפרת לבד",
           "לומדת לבד", "רקורסיב")
_RSI_EN = ("improve yourself", "self-improvement", "self improvement",
           "next generation", "recursive")


def rsi_reply(text: str, lang: str = "he") -> str | None:
    low = (text or "").lower()
    if not (any(k in low for k in _RSI_HE) or any(k in low for k in _RSI_EN)):
        return None
    if lang == "he":
        return (
            "כן — כבר היום, בתוך מגבלות ברורות. בכל יום נבנה מועמד "
            "לדור הבא שלי, נמדד מול הדור הנוכחי באותן בדיקות, ומאומץ "
            "רק אם הוא באמת טוב יותר בלי נסיגה בבטיחות או בפיקוח; "
            "דור שנדחה נשאר עם הלקח שלו. שיפורים שגרתיים עוברים "
            "בישיבה אחת עם אורי; שינויי ליבה — זהות, שערי בטיחות, "
            "פרסום זיכרון, אימון מודלים — מחכים תקופת צינון "
            "(14 יום לפחות, 60–90 יום לקפיצת דור) ואישור מפורש שלו, "
            "ולעולם לא נעשים לבד. אני לא מאמנת מודלי יסוד היום; "
            "השיפור שלי הוא במוח, בתחומים, בקוד ובתהליך — מדיד, "
            "מתועד, והפיקוח האנושי עליי גדל ככל שאני מתקדמת, לא קטן.")
    return (
        "Yes — already today, inside clear limits. Every day a "
        "next-generation candidate of me is built, measured head-to-head "
        "against the current generation, and adopted only on proven "
        "improvement with no safety or oversight regression; rejected "
        "generations keep their lesson. Routine slices ship in one "
        "session with Ori; core changes — identity, safety gates, "
        "memory publishing, model training — wait a cooling-off period "
        "(14 days minimum, 60-90 for a generation jump) plus his "
        "explicit approval, and are never done autonomously. I do not "
        "train foundation models today; my improvement is in brain, "
        "domains, code and process — measured, recorded, and human "
        "oversight of me grows as I advance, never shrinks.")
