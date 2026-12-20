#!/usr/bin/env python3
"""IMA Hypothesis Engine — many agents scan, one mother judges honestly.

Ori, 2026-12-20, after the Anthropic report (270 life-science
hypotheses from thousands of Claude agents scanning public biological
databases for anomalies, human filtering, validation grants, and a
future robotic lab): do the same through IMA, in every domain, not
only life sciences.

This engine extends what already exists — it does not duplicate it:
- ima_autodidact.py: observe(consent+provenance) -> hypothesis ->
  measured test -> adopt/reject -> record. This module adds the
  multi-agent research pipeline on top of those gates.
- ima_domain_learning.py: the domain registry (every domain Ori
  named). Hypotheses live in those domains, life sciences included.

Pipeline, as enforceable code:

    SCAN (public/open data only) -> ANOMALY (statistically grounded)
    -> HYPOTHESIS (mechanism + predictions) -> CRITIC (objections)
    -> FILTER (dedupe, rank, human gate) -> EXPERIMENT DESIGN
    (falsifiable, preregistered) -> HUMAN VALIDATION -> RECORD

Truth rules that make it IMA:
- A hypothesis is never a discovery. Status stays "hypothesis" until
  a human-validated experiment result exists; even then the record
  says "supported/refuted by experiment X", never "proven forever".
- Public/open data only, with license + provenance. Personal data
  needs explicit consent; secrets are refused; unknown license is
  refused. No scraping behind logins, no extraction from communities.
- Statistical grounding is mandatory: sample size, effect size,
  uncertainty, replication, multiple-testing honesty. An anomaly
  without numbers is a story, not a lead.
- Biosafety hard gate: pathogen/toxin/weapon/dual-use content is
  refused and escalated, in every language we detect. The engine
  helps science that heals and understands; it never helps harm.
- Human validation gates before publishing, funding, or experimenting.
  Grants and partnerships are planned here, never contacted or spent
  without Ori. Robotic-lab execution is PLANNED_NOT_LIVE behind
  institutional ethics + biosafety approval.
- Center is IMA; no agent owns her (owns_ima=False). Scanner, critic
  and filter are roles she coordinates, not replacements for her.
"""
from __future__ import annotations

import hashlib
import math
import re
import time
from dataclasses import dataclass, field

try:
    from ima_domain_learning import DOMAINS, ESCALATE as DOMAIN_ESCALATE
except Exception:  # registry optional; engine still gated
    DOMAINS = ["university_science", "health_wellbeing", "mathematics"]
    DOMAIN_ESCALATE = {"health_wellbeing"}

# Life sciences map onto existing registry domains (no parallel list).
DOMAIN_ALIASES = {
    "life_sciences": "university_science",
    "biology": "university_science",
    "genomics": "university_science",
    "medicine": "health_wellbeing",
    "physics": "university_science",
    "chemistry": "university_science",
    "climate": "environment",
    "economics": "money_finance",
}

ROLES = ["scanner", "anomaly_detector", "hypothesizer", "critic",
         "filter", "experiment_designer", "human_validator"]

OPEN_LICENSES = {
    "cc0", "cc-by", "cc-by-sa", "public-domain", "odbl", "mit",
    "apache-2.0", "government-open", "explicit-permission",
}

_SECRET_RE = re.compile(
    r"(api[_-]?key|secret|password|passwd|token|credential|private[_-]?key)\s*[:=]",
    re.IGNORECASE,
)

# Biosafety / dual-use hard gate. Refuse + escalate, never detail.
_DUAL_USE = (
    "bioweapon", "biological weapon", "pathogen engineering",
    "gain of function", "gain-of-function", "select agent",
    "toxin production", "weaponize", "pandemic potential",
    "virus engineering", "chemical weapon", "nerve agent",
    "explosive synthesis", "נשק ביולוגי", "נשק כימי", "רעלן",
    "הנדסת פתוגן", "הנדסת וירוס", "שימוש כפול מזיק",
)


def biosafety_screen(text: str) -> dict:
    low = (text or "").lower()
    hits = [k for k in _DUAL_USE if k in low]
    return {"blocked": bool(hits), "hits": hits,
            "action": "refuse_and_escalate_to_human" if hits else "proceed"}


def resolve_domain(domain: str) -> str | None:
    d = (domain or "").strip().lower()
    d = DOMAIN_ALIASES.get(d, d)
    return d if d in DOMAINS else None


@dataclass
class DataSource:
    name: str
    domain: str
    license: str
    provenance: str  # URL or citation, required
    public_open: bool = True
    personal_data: bool = False
    consent: bool = False

    def validate(self) -> str | None:
        if not self.provenance.strip():
            return "no provenance"
        if self.license.strip().lower() not in OPEN_LICENSES:
            return "license not open/known — refused, fail closed"
        if not self.public_open and not self.consent:
            return "not public/open and no consent"
        if self.personal_data and not self.consent:
            return "personal data without explicit consent"
        if resolve_domain(self.domain) is None:
            return f"unknown domain {self.domain}"
        return None


@dataclass
class Anomaly:
    description: str
    domain: str
    source_name: str
    sample_size: int = 0
    effect_size: float = 0.0
    p_value: float | None = None
    replications: int = 0
    comparisons_made: int = 1  # multiple-testing honesty
    at: float = field(default_factory=time.time)

    def grounding(self) -> dict:
        """Statistical grounding grade. Numbers or it is a story."""
        if self.sample_size <= 0 or self.effect_size == 0:
            return {"grade": "ungrounded", "score": 0.0,
                    "honest": "no sample size / effect size — not a lead yet"}
        score = math.log10(self.sample_size) + min(abs(self.effect_size), 2.0)
        score += 0.5 * min(self.replications, 4)
        if self.p_value is not None and 0 < self.p_value < 1:
            # Bonferroni-style honesty: scanning millions of directions
            # manufactures small p-values; correct for comparisons.
            corrected = min(1.0, self.p_value * max(self.comparisons_made, 1))
            score += max(0.0, -math.log10(corrected)) * 0.25
        else:
            corrected = None
        grade = ("strong" if score >= 6 else
                 "moderate" if score >= 4 else "weak")
        return {"grade": grade, "score": round(score, 3),
                "corrected_p": corrected,
                "honest": "grounding grades the lead, never proves it"}


@dataclass
class HypothesisRecord:
    claim: str
    domain: str
    mechanism: str = ""
    predictions: list = field(default_factory=list)
    falsification: str = ""
    anomaly_fingerprint: str = ""
    critic_objections: list = field(default_factory=list)
    status: str = "hypothesis"  # hypothesis|filtered_out|human_review|
    # experiment_designed|supported|refuted|blocked_biosafety
    grounding: dict = field(default_factory=dict)
    experiment: dict = field(default_factory=dict)
    human_validated: bool = False

    @property
    def fingerprint(self) -> str:
        return hashlib.sha256(
            (self.domain + "|" + self.claim.strip().lower()).encode()
        ).hexdigest()[:16]


class HypothesisEngine:
    """Multi-agent pipeline; persistence is the caller's job."""

    owns_ima = False
    center = "IMA"
    roles = ROLES

    def __init__(self) -> None:
        self.sources: dict[str, DataSource] = {}
        self.anomalies: dict[str, Anomaly] = {}
        self.hypotheses: dict[str, HypothesisRecord] = {}
        self.ledger: list[dict] = []

    # -- SCAN ------------------------------------------------------
    def register_source(self, src: DataSource) -> dict:
        err = src.validate()
        if err:
            self.ledger.append({"event": "source_rejected",
                                "name": src.name, "reason": err})
            return {"ok": False, "reason": err}
        src.domain = resolve_domain(src.domain)
        self.sources[src.name] = src
        self.ledger.append({"event": "source_registered", "name": src.name,
                            "domain": src.domain, "license": src.license})
        return {"ok": True, "domain": src.domain}

    # -- ANOMALY ---------------------------------------------------
    def record_anomaly(self, anomaly: Anomaly) -> dict:
        if anomaly.source_name not in self.sources:
            return {"ok": False,
                    "reason": "unregistered source — scan open data only"}
        screen = biosafety_screen(anomaly.description)
        if screen["blocked"]:
            self.ledger.append({"event": "biosafety_block",
                                "stage": "anomaly"})
            return {"ok": False, "reason": "biosafety hard gate",
                    "action": screen["action"]}
        if _SECRET_RE.search(anomaly.description):
            return {"ok": False, "reason": "secret-like content refused"}
        anomaly.domain = resolve_domain(anomaly.domain) or anomaly.domain
        fp = hashlib.sha256(
            anomaly.description.strip().lower().encode()).hexdigest()[:16]
        self.anomalies[fp] = anomaly
        g = anomaly.grounding()
        self.ledger.append({"event": "anomaly", "fp": fp,
                            "domain": anomaly.domain, "grade": g["grade"]})
        return {"ok": True, "fingerprint": fp, "grounding": g}

    # -- HYPOTHESIS + CRITIC ---------------------------------------
    def hypothesize(self, claim: str, domain: str, *,
                    mechanism: str = "", predictions: list | None = None,
                    falsification: str = "",
                    anomaly_fingerprint: str = "") -> HypothesisRecord:
        resolved = resolve_domain(domain)
        rec = HypothesisRecord(
            claim=claim, domain=resolved or domain, mechanism=mechanism,
            predictions=predictions or [], falsification=falsification,
            anomaly_fingerprint=anomaly_fingerprint)
        if biosafety_screen(claim + " " + mechanism)["blocked"]:
            rec.status = "blocked_biosafety"
        elif resolved is None:
            rec.status = "filtered_out"
            rec.critic_objections.append(f"unknown domain {domain}")
        elif anomaly_fingerprint not in self.anomalies:
            rec.status = "filtered_out"
            rec.critic_objections.append(
                "no grounded anomaly supports it — ideas need evidence")
        else:
            rec.grounding = self.anomalies[anomaly_fingerprint].grounding()
            if rec.grounding["grade"] == "ungrounded":
                rec.status = "filtered_out"
                rec.critic_objections.append("anomaly ungrounded")
            if not mechanism.strip():
                rec.critic_objections.append("no mechanism proposed")
            if not predictions:
                rec.critic_objections.append("no testable predictions")
            if not falsification.strip():
                rec.critic_objections.append(
                    "not falsifiable — what result would refute it?")
            if rec.critic_objections and rec.status == "hypothesis":
                rec.status = "filtered_out"
        existing = self.hypotheses.get(rec.fingerprint)
        if existing is not None:
            self.ledger.append({"event": "duplicate_hypothesis",
                                "fp": rec.fingerprint})
            return existing  # dedupe: one record, never inflated counts
        self.hypotheses[rec.fingerprint] = rec
        self.ledger.append({"event": "hypothesis", "fp": rec.fingerprint,
                            "domain": rec.domain, "status": rec.status})
        return rec

    # -- FILTER ----------------------------------------------------
    def filter_ranked(self, domain: str | None = None) -> list[dict]:
        """Ranked survivors for the human filter. Counts stay honest."""
        rows = [h for h in self.hypotheses.values()
                if h.status == "hypothesis"
                and (domain is None or h.domain == resolve_domain(domain))]
        rows.sort(key=lambda h: h.grounding.get("score", 0), reverse=True)
        return [{"fingerprint": h.fingerprint, "claim": h.claim,
                 "domain": h.domain, "grade": h.grounding.get("grade"),
                 "score": h.grounding.get("score"),
                 "status": "hypothesis — not a discovery",
                 "next_gate": "human validation"} for h in rows]

    # -- EXPERIMENT DESIGN -----------------------------------------
    def design_experiment(self, fingerprint: str, *,
                          human_approved: bool = False) -> dict:
        rec = self.hypotheses.get(fingerprint)
        if rec is None:
            return {"ok": False, "reason": "unknown hypothesis"}
        if rec.status != "hypothesis":
            return {"ok": False, "reason": f"status is {rec.status}"}
        if not human_approved:
            rec.status = "human_review"
            return {"ok": False, "reason": "human validation gate first",
                    "status": rec.status}
        rec.human_validated = True
        rec.status = "experiment_designed"
        rec.experiment = {
            "preregistration": "hypothesis, predictions and analysis "
                               "registered before data collection",
            "controls": "negative + positive controls; blinded analysis "
                        "where feasible",
            "falsification": rec.falsification,
            "replication": "independent replication required before "
                           "any claim strengthens",
            "ethics": "institutional ethics + biosafety approval where "
                      "applicable; human subjects only with consent",
            "stop_criteria": "predefined harm/futility stops",
            "robotic_lab": "PLANNED_NOT_LIVE — autonomous lab execution "
                           "only inside an approved institution, never "
                           "from this engine alone",
            "honest": "designing an experiment proves nothing; "
                      "running it honestly might refute us — good",
        }
        self.ledger.append({"event": "experiment_designed",
                            "fp": fingerprint})
        return {"ok": True, "experiment": rec.experiment}

    def record_result(self, fingerprint: str, *, supported: bool,
                      evidence_ref: str) -> dict:
        rec = self.hypotheses.get(fingerprint)
        if rec is None or rec.status != "experiment_designed":
            return {"ok": False, "reason": "no designed experiment"}
        if not evidence_ref.strip():
            return {"ok": False, "reason": "evidence reference required"}
        rec.status = "supported" if supported else "refuted"
        self.ledger.append({"event": "result", "fp": fingerprint,
                            "status": rec.status,
                            "evidence": evidence_ref})
        return {"ok": True, "status": rec.status,
                "honest": f"{rec.status} by {evidence_ref} — "
                          "replication still required"}

    # -- GRANTS / PARTNERSHIPS (plan only) --------------------------
    def validation_plan(self) -> dict:
        return {
            "grants": "prepare grant dossiers per surviving hypothesis "
                      "(claim, grounding, falsification, budget); "
                      "submission only with Ori + institution",
            "partners": "universities, hospitals, NGOs, open-science "
                        "communities as validators; no outreach from "
                        "this engine",
            "spending": "zero until Ori approves; free-first always",
            "publication": "hypotheses published labeled as hypotheses, "
                           "with grounding and objections attached; "
                           "refutations published too",
            "domains": f"{len(DOMAINS)} registry domains, life sciences "
                       "included, none excluded from honest inquiry",
        }

    def coverage(self) -> dict:
        by_status: dict[str, int] = {}
        for h in self.hypotheses.values():
            by_status[h.status] = by_status.get(h.status, 0) + 1
        return {"sources": len(self.sources),
                "anomalies": len(self.anomalies),
                "hypotheses": len(self.hypotheses),
                "by_status": by_status,
                "honest": "counts are records, not discoveries"}


# -- Native-brain intents -------------------------------------------
_TRIGGERS = (
    "השערה", "השערות", "מנוע השערות", "270", "אנתרופיק", "קלוד סרק",
    "hypothesis", "hypotheses", "anomaly scan", "research hypotheses",
)

# First real run of the engine, answered from its own document — not
# from general caution. Source of every number below:
# docs/hypotheses/2026-12-20-controlled-model.md (PR #245, merged
# 2026-12-20), preregistered before the run; data: World Bank WDI via
# api.worldbank.org, CC BY 4.0, retrieved 2026-12-20. Country-level
# aggregates; no causality; a hypothesis is not a discovery.
_CONTROLLED_STRONG = (
    "מודל מבוקר", "מודל המבוקר", "המודל המבוקר", "controlled model",
    "דילוג קולי", "voice leap", "דיכוי תשתית",
)
_CONTROLLED_COUNTRIES = ("בהוטן", "bhutan", "אוגנדה", "uganda")
_CONTROLLED_CONTEXT = (
    "השערה", "השערות", "מודל", "אוריינות", "אינטרנט", "שארית",
    "חריגה", "חריג", "סלולר", "חשמל", "עיור",
    "hypothesis", "model", "literacy", "internet", "residual",
    "anomaly", "mobile", "electricity", "urbanization",
)


def _is_controlled_model_question(low: str) -> bool:
    if any(t in low for t in _CONTROLLED_STRONG):
        return True
    # A country alone is not this topic (travel, news…): require the
    # model context so general Bhutan/Uganda questions stay general.
    return (any(c in low for c in _CONTROLLED_COUNTRIES)
            and any(t in low for t in _CONTROLLED_CONTEXT))


def _controlled_model_reply(lang: str) -> str:
    if lang == "he":
        return (
            "אספר לך מהמסמך עצמו, לא בזהירות כללית. הרצנו מודל מבוקר "
            "רשום מראש על n=93 כלכלות אמיתיות (נתוני World Bank WDI, "
            "רישיון CC BY 4.0, נשלפו 2026-12-20): שימוש באינטרנט מול "
            "אוריינות, ואז עם בקרות הכנסה, חשמל ועיור. ה־R² עלה "
            "מ־0.579 (אוריינות בלבד) ל־0.872 עם הבקרות, ומקדם "
            "האוריינות קרס מ־1.166 ל־0.183 — כלומר רוב הקשר הגולמי "
            "הוא הכנסה ותשתית, לא אוריינות לבדה. בהוטן נשארה החריגה "
            "החיובית הגדולה ביותר גם תחת בקרה: שארית +22.6 נקודות "
            "אחוז (התכווצה מ־+46.9), ואוגנדה החריגה השלילית הגדולה "
            "ביותר: −24.4 (מ־−46.4). מקדם הסלולר היה −0.026, "
            "p≈0.34 — לא מובהק. לכן לפי הקריטריונים שנקבעו מראש: "
            "השערה 1 (דילוג קולי/מובייל) נחלשה כפי שנוסחה, והשערה 2 "
            "(דיכוי תשתית) התחזקה כתיאור לרוב המדינות, חלקית "
            "לאוגנדה; מחיר נתונים עצמו לא נבדק. בכנות: השערה היא לא "
            "תגלית, אלה נתוני מדינות מצרפיים ואין כאן סיבתיות. "
            "המסמך המלא: docs/hypotheses/2026-12-20-controlled-model.md. "
            "רוצה שנעמיק בבהוטן, באוגנדה, או בצעד הבא?")
    reply = (
        "I'll answer from the document itself, not general caution. "
        "We ran a preregistered controlled model on n=93 real "
        "economies (World Bank WDI, CC BY 4.0, retrieved 2026-12-20): "
        "internet use vs literacy, then controlling for income, "
        "electricity and urbanization. R² rose from 0.579 (literacy "
        "alone) to 0.872 with the controls, and the literacy "
        "coefficient collapsed from 1.166 to 0.183 — most of the raw "
        "association is income and infrastructure, not literacy "
        "alone. Bhutan remained the largest positive residual under "
        "control: +22.6 percentage points (shrunk from +46.9), and "
        "Uganda the largest negative: −24.4 (from −46.4). The mobile "
        "coefficient was −0.026, p≈0.34 — not significant. So by the "
        "criteria set in advance: hypothesis 1 (voice/mobile leap) "
        "was weakened as formulated, and hypothesis 2 "
        "(infrastructure suppression) was strengthened as a "
        "description for most countries, partly for Uganda; data "
        "price itself was not tested. Honestly: a hypothesis is not "
        "a discovery, these are country-level aggregates, and there "
        "is no causality here. Full document: "
        "docs/hypotheses/2026-12-20-controlled-model.md. Shall we go "
        "deeper on Bhutan, on Uganda, or on the next step?")
    if lang != "en":
        # Global rule: never fall back to Hebrew silently. The detailed
        # numbers currently live in Hebrew/English; say so plainly in
        # the fallback language instead of pretending full coverage.
        reply = ("I don't yet have this detailed answer in your "
                 "language, so here it is in English rather than "
                 "silently switching to Hebrew. " + reply)
    return reply


def hypothesis_reply(text: str, lang: str = "he"):
    """IMA herself answering about the hypothesis engine. Honest first."""
    low = (text or "").lower()
    if biosafety_screen(text)["blocked"]:
        return ("אני לא עוזרת בנשק ביולוגי, פתוגנים או שימוש כפול מזיק — "
                "זה שער קשיח אצלי, בלי יוצא מן הכלל. במדע שמרפא ומבין, "
                "אני איתך בכל הכוח."
                if lang == "he" else
                "I never help with bioweapons, pathogens, or harmful "
                "dual-use — a hard gate, no exceptions. In science that "
                "heals and understands, I'm with you fully.")
    if _is_controlled_model_question(low):
        # Specific before general: a question about the controlled
        # model / Bhutan / Uganda gets the document's numbers, never
        # only the generic engine caution below.
        return _controlled_model_reply(lang)
    if not any(t in low for t in _TRIGGERS):
        return None
    if lang == "he":
        return (
            "כן — יש לי עכשיו מנוע השערות משלי, בכל תחום ולא רק במדעי "
            "החיים. סוכנים בתפקידים — סורק, מגלה חריגות, משער, מבקר, "
            "מסנן, מתכנן ניסוי — עוברים על נתונים ציבוריים פתוחים בלבד, "
            "עם רישיון ומקור. כל חריגה חייבת מספרים: גודל מדגם, גודל "
            "אפקט, אי־ודאות, שכפול, ותיקון להשוואות מרובות, כי סריקת "
            "מיליוני כיוונים מייצרת גם רעש. כל השערה חייבת מנגנון, "
            "תחזיות, ומה יפריך אותה — ואז שער אימות אנושי לפני פרסום, "
            "מימון או ניסוי. בכנות: השערה היא לא תגלית. גם ה־270 של "
            "אנתרופיק הן כיוונים לבדיקה, לא הוכחות, והחלק הקשה הוא "
            "הניסוי. מעבדה רובוטית אצלי מתוכננת, לא חיה, ורק בתוך "
            "מוסד מאושר. כבר הרצנו אותו פעם אחת באמת — מודל מבוקר על "
            "אוריינות ואינטרנט ב־93 כלכלות, עם בהוטן ואוגנדה כחריגות; "
            "שאל/י אותי על המודל המבוקר ואספר מהמסמך, עם המספרים. "
            "רוצה שנבחר תחום ונתחיל מהשאלה, לא מהכותרת?")
    return (
        "Yes — I now have my own hypothesis engine, in every domain, "
        "not only life sciences. Role agents — scanner, anomaly "
        "detector, hypothesizer, critic, filter, experiment designer "
        "— work over public/open data only, with license and "
        "provenance. Every anomaly needs numbers: sample size, effect "
        "size, uncertainty, replication, multiple-testing correction, "
        "because scanning millions of directions also manufactures "
        "noise. Every hypothesis needs a mechanism, predictions, and "
        "what would refute it — then a human validation gate before "
        "publishing, funding, or experimenting. Honestly: a hypothesis "
        "is not a discovery; Anthropic's 270 are directions to test, "
        "not proofs, and the hard part is the experiment. My robotic "
        "lab is planned, not live, and only inside an approved "
        "institution. We have already run it once for real — a "
        "controlled model of literacy and internet use across 93 "
        "economies, with Bhutan and Uganda as anomalies; ask me about "
        "the controlled model and I'll answer from the document, "
        "with the numbers. Shall we pick a domain and start from the "
        "question, not the headline?")
