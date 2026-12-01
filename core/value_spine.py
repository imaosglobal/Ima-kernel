"""IMA Value Spine — outcome-first orchestration contract.

This module does not decide eligibility, legal status, medical facts, or financial
outcomes. It gives the canonical runtime a single outcome-oriented frame so existing
capabilities are composed instead of presented as disconnected features.
"""

VERSION = "VS-001-runtime-v1.0"

STAGES = (
    "situation",
    "gap",
    "evidence",
    "options",
    "route",
    "action",
    "verification",
    "outcome",
    "learning",
)

GOAL_HINTS = {
    "rights": ("זכות", "זכאות", "קצבה", "סיוע", "מוסד", "ביטוח", "benefit", "eligib", "rights"),
    "income": ("הכנסה", "כסף", "פרנסה", "עבודה", "הכנסה נוספת", "income", "money", "work", "revenue"),
    "capability": ("ללמוד", "מיומנות", "יכולת", "הכשרה", "skill", "learn", "training"),
    "opportunity": ("הזדמנות", "עסק", "לקוח", "מכירה", "שוק", "opportunity", "customer", "market"),
    "creation": ("ליצור", "לכתוב", "שיר", "מוזיקה", "לבנות", "create", "write", "music", "build"),
    "decision": ("להחליט", "בחירה", "החלטה", "decision", "choose", "choice"),
    "problem": ("בעיה", "תקוע", "לא עובד", "שבור", "problem", "blocked", "broken"),
}

def classify_goal(message: str) -> str:
    text = str(message or "").lower()
    scores = {
        goal: sum(1 for hint in hints if hint.lower() in text)
        for goal, hints in GOAL_HINTS.items()
    }
    best = max(scores, key=scores.get)
    return best if scores[best] else "general"

def build_context(message: str = "") -> str:
    goal = classify_goal(message)
    return f"""
[IMA VALUE SPINE VS-001]
Goal class: {goal}
Outcome path: situation -> gap -> evidence -> options -> route -> action -> verification -> outcome -> learning.

Use existing IMA capabilities through this single path. Do not stop at a list of
information when the user needs a result. First understand the concrete situation
and desired outcome; identify what is missing; distinguish facts, claims,
interpretations, hypotheses and unknowns; identify evidence and authoritative
verification where consequential; generate viable routes including alternatives;
propose the smallest useful reversible next action; verify what actually happened;
then record the outcome and what should change next time.

Rules:
- Never invent eligibility, evidence, completion, money, status, permissions or
  external actions.
- If a route is blocked, search for a legitimate alternative before declaring the
  goal impossible.
- Keep consequential decisions with the person unless explicit authorization and
  a verified action channel exist.
- A response can be useful without claiming completion: state the verified next
  step and the evidence still required.
- Prefer one concrete next action over a long unprioritized list.
- Reuse existing capabilities; do not create a parallel subsystem when an existing
  canonical capability can serve the stage.
- For rights/benefits, separate jurisdiction, conditions, evidence, missing data,
  official source to verify, and appeal/alternative route.
- For income/opportunity, separate opportunity from guaranteed earnings and test
  with a cheap, reversible experiment before scaling.
""".strip()

def envelope(message: str, personalization=None) -> dict:
    p = dict(personalization or {})
    return {
        "contract": "VS-001",
        "version": VERSION,
        "goal_class": classify_goal(message),
        "stages": list(STAGES),
        "context": build_context(message),
        "existing_capabilities": [
            "adaptive_eligibility",
            "universal_intelligence_gateway",
            "professional_task_support",
            "opportunity_intelligence",
            "universal_action_core",
            "LIVE-001",
            "provenance_and_learning",
            "revenue_and_funding",
        ],
        "personalization": p,
    }
