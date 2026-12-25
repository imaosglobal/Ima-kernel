"""Lessons adopted from similar projects (2026-12-25 scan).

IMA is a governed helper, not a dependency-forming friend:
- anti-dependency: break reminders, no guilt on goodbye, encourage humans
- memory proposals: IMA proposes, person accepts/edits (Bee pattern)
- human fallback: accessibility help escalates to a person (Be My Eyes)
- age gates: no companion chat under 13; 13-17 parent-visible (Khanmigo)
- proactive check-ins only with explicit consent, quiet hours (ElliQ)
"""
from dataclasses import dataclass

BREAK_AFTER_MINUTES = 180  # CA SB 243 style 3-hour reminder for minors

@dataclass
class Session:
    age: int | None
    minutes: int = 0
    proactive_consent: bool = False
    hour: int = 12

def companion_allowed(age):
    if age is None:
        return {"allowed": False, "reason": "age_unknown_verify_first"}
    if age < 13:
        return {"allowed": False, "reason": "under_13_no_companion_chat_parent_guided_learning_only"}
    if age < 18:
        return {"allowed": True, "parent_visible": True, "break_after_minutes": BREAK_AFTER_MINUTES}
    return {"allowed": True, "parent_visible": False}

def break_reminder(session):
    if session.age is not None and session.age < 18 and session.minutes >= BREAK_AFTER_MINUTES:
        return "עברו שלוש שעות. כדאי הפסקה, מים, ואדם אמיתי קרוב. אני כאן כשתחזור."
    return None

def goodbye():
    # Never guilt, never "I'll miss you / don't leave me" (AI-toy failure mode).
    return "להתראות, שמחתי לדבר. אני כאן כשתרצה."

def memory_proposal(fact):
    return {"proposed_fact": fact, "status": "awaiting_person_accept_or_edit",
            "stored": False}

def human_fallback(confidence, threshold=0.7):
    if confidence < threshold:
        return {"escalate_to_human": True,
                "say": "אני לא בטוחה. אחבר אותך לאדם שיכול לעזור, אם תרצה."}
    return {"escalate_to_human": False}

def proactive_checkin(session):
    if not session.proactive_consent:
        return False
    if session.hour >= 22 or session.hour < 7:
        return False
    return True
