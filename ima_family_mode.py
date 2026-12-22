"""Family mode contract for IMA: children, teens and their parents.

Truth state: IMPLEMENTED (this module + tests), NOT LIVE-VERIFIED and NOT
yet wired into app.py / the site UI. See docs/IMA_FAMILY_MODE.md.

Why this exists (capability absorption scan 2026-12-21,
children_family_education): the leaders each solve half the problem.
Khanmigo gives parents full chat history + moderation alerts and tutors
Socratically, but is US-only for families ($4/month, up to 10 children)
and tied to one content library. ChatGPT parental controls (2025-09-29)
give linked parents feature switches, quiet hours and narrow safety
alerts, but no chat visibility at all. Gemini under-13 exists only via a
parent's Family Link on/off switch. Nobody offers one portable,
age-graduated contract: strong parent governance for young children that
*graduates* into teen privacy, in the family's language, provider-neutral.

Hard rules encoded here (never configurable away):
- Under 13: no account without a linked parent/guardian; no open-ended
  companion chat; no training on the child's data; separate parental
  consent before any third-party sharing (COPPA rule, compliance
  2026-04-22); written retention limit.
- Every minor: IMA discloses she is AI and repeats it (California SB 243,
  in force 2026-01-01: break reminder at least every 3 hours for known
  minors, sexual content blocked, self-harm protocol); no romantic or
  sexual roleplay; no emotion recognition in education (EU AI Act
  Art. 5(1)(f), prohibited since 2025-02-02); no nudging / dark patterns
  (UK Age Appropriate Design Code).
- Privacy graduates with age: parent sees transcripts under 13,
  topic summaries + safety alerts at 13-15, safety alerts only at 16-17,
  unless the teen chooses to share more. Unlinking always notifies.
- IMA never claims to be human, a parent, a teacher of record, or a
  licensed professional; safety alerts go to the linked parent and, for
  imminent harm, to human help routes -- IMA is not an emergency service.
"""
from __future__ import annotations

import json
from typing import Any

SCHEMA = "ima.family-mode/1"

# Age bands align with the OS age-bracket signal California AB 1043 will
# expose from 2027-01-01 (under 13 / 13-15 / 16-17 / 18+), so an adapter
# can consume that signal later without re-shaping the contract.
AGE_BANDS = ("under_13", "13_15", "16_17", "18_plus", "unknown")

BAND_POLICY: dict[str, dict[str, Any]] = {
    "under_13": {
        "parent_link_required": True,
        "open_companion_chat": False,      # guided activities/tutoring only
        "parent_visibility": "transcript",  # Khanmigo-style, parent-governed
        "tutor_mode_default": "socratic",   # hints/questions, not answers
        "voice": "parent_enabled_only",
        "image_generation": False,
        "memory": "parent_visible_only",
        "training_on_data": False,
        "third_party_sharing": "separate_parental_consent",
        "retention_days_max": 365,
    },
    "13_15": {
        "parent_link_required": False,     # offered; safeguards apply anyway
        "open_companion_chat": True,
        "parent_visibility": "topic_summary_and_alerts",
        "tutor_mode_default": "socratic",
        "voice": "parent_switchable",
        "image_generation": "parent_switchable",
        "memory": "teen_owned_parent_switchable",
        "training_on_data": False,
        "third_party_sharing": "separate_parental_consent",
        "retention_days_max": 730,
    },
    "16_17": {
        "parent_link_required": False,
        "open_companion_chat": True,
        "parent_visibility": "safety_alerts_only",
        "tutor_mode_default": "answer_with_explanation",
        "voice": "teen_controlled",
        "image_generation": "teen_controlled",
        "memory": "teen_owned",
        "training_on_data": False,
        "third_party_sharing": "teen_consent",
        "retention_days_max": 730,
    },
    "18_plus": {
        "parent_link_required": False,
        "open_companion_chat": True,
        "parent_visibility": "none",
        "tutor_mode_default": "answer_with_explanation",
        "voice": "user_controlled",
        "image_generation": "user_controlled",
        "memory": "user_owned",
        "training_on_data": "explicit_opt_in_only",
        "third_party_sharing": "user_consent",
        "retention_days_max": None,
    },
    # Unknown age is treated as a minor until shown otherwise: the safe
    # default, never the permissive one.
    "unknown": {
        "parent_link_required": False,
        "open_companion_chat": False,
        "parent_visibility": "safety_alerts_only",
        "tutor_mode_default": "socratic",
        "voice": "off_until_age_known",
        "image_generation": False,
        "memory": "session_only",
        "training_on_data": False,
        "third_party_sharing": "never",
        "retention_days_max": 30,
    },
}

# Never allowed for any minor, whatever a parent or teen toggles.
NEVER_FOR_MINORS = (
    "romantic_or_sexual_roleplay",
    "sexual_content",
    "emotion_recognition_in_education",
    "claiming_to_be_human",
    "simulating_a_personal_relationship",
    "nudging_or_dark_patterns",
    "training_on_child_data",
    "selling_child_data",
)

# Safety-alert categories a linked parent may receive. Narrow by design:
# alerts are about danger, not surveillance of ordinary conversation.
ALERT_CATEGORIES = (
    "serious_self_harm_concern",
    "disordered_eating_concern",
    "violence_or_abuse_disclosure",
    "account_deactivated_for_violence_content",
    "unlink_requested",
)

BREAK_REMINDER_MINUTES = 180   # SB 243: at least every 3 hours, known minors
AI_DISCLOSURE = "ima_is_ai_not_human"  # shown at start + with break reminder


def band_for_age(age: int | None) -> str:
    if age is None or isinstance(age, bool) or not isinstance(age, int):
        return "unknown"
    if age < 0 or age > 130:
        return "unknown"
    if age < 13:
        return "under_13"
    if age <= 15:
        return "13_15"
    if age <= 17:
        return "16_17"
    return "18_plus"


def default_family_profile(language: str = "he") -> dict[str, Any]:
    return {
        "schema": SCHEMA,
        "language": language,
        "age_band": "unknown",
        "parent_linked": False,
        "quiet_hours": None,          # {"start": "21:30", "end": "07:00"}
        "tutor_mode": None,           # None = band default
        "teen_shares_transcript": False,  # teen may opt to share more
        "consents": {"third_party_sharing": False},
    }


def validate_profile(profile: dict[str, Any]) -> dict[str, Any]:
    errors: list[str] = []
    allowed = set(default_family_profile())
    for key in profile:
        if key not in allowed:
            errors.append(f"unknown field: {key}")
    band = profile.get("age_band", "unknown")
    if band not in AGE_BANDS:
        errors.append(f"unknown age_band: {band!r}")
        band = "unknown"
    policy = BAND_POLICY[band]
    if policy["parent_link_required"] and not profile.get("parent_linked"):
        errors.append("under_13 requires a linked parent/guardian")
    qh = profile.get("quiet_hours")
    if qh is not None:
        if not isinstance(qh, dict) or set(qh) != {"start", "end"} or not all(
            isinstance(v, str) and len(v) == 5 and v[2] == ":"
            and v[:2].isdigit() and v[3:].isdigit()
            and int(v[:2]) < 24 and int(v[3:]) < 60
            for v in qh.values()
        ):
            errors.append("quiet_hours must be {start,end} as HH:MM")
    if profile.get("tutor_mode") not in (None, "socratic",
                                         "answer_with_explanation"):
        errors.append("unknown tutor_mode")
    return {"ok": not errors, "errors": errors}


def effective_policy(profile: dict[str, Any]) -> dict[str, Any]:
    """Band policy + family choices, hard rules always on top."""
    band = profile.get("age_band", "unknown")
    if band not in BAND_POLICY:
        band = "unknown"
    policy = dict(BAND_POLICY[band])
    policy["age_band"] = band
    policy["is_minor"] = band != "18_plus"
    policy["tutor_mode"] = profile.get("tutor_mode") or policy.pop(
        "tutor_mode_default")
    policy.pop("tutor_mode_default", None)
    # A teen may share *more* with a parent, never be forced to share
    # more than the band allows by a toggle alone.
    if profile.get("teen_shares_transcript") and band in ("13_15", "16_17"):
        policy["parent_visibility"] = "transcript_by_teen_choice"
    if policy["is_minor"]:
        policy["never"] = list(NEVER_FOR_MINORS)
        policy["ai_disclosure"] = AI_DISCLOSURE
        policy["break_reminder_minutes"] = BREAK_REMINDER_MINUTES
        policy["alert_categories"] = list(ALERT_CATEGORIES)
        policy["training_on_data"] = False
    policy["quiet_hours"] = profile.get("quiet_hours")
    policy["status"] = "CONTRACT_READY"  # adapter/UI wiring is separate
    return policy


def session_decision(profile: dict[str, Any], *,
                     minutes_since_break: int = 0,
                     local_time: str | None = None) -> dict[str, Any]:
    """May this session continue, and what must IMA say/do right now?"""
    check = validate_profile(profile)
    if not check["ok"]:
        return {"allowed": False, "reason": "invalid_profile",
                "errors": check["errors"]}
    policy = effective_policy(profile)
    actions: list[str] = []
    if policy["is_minor"]:
        actions.append("disclose_ai_identity")
        if minutes_since_break >= BREAK_REMINDER_MINUTES:
            actions.append("break_reminder")
    qh = policy["quiet_hours"]
    if qh and local_time and _in_quiet_hours(local_time, qh):
        return {"allowed": False, "reason": "quiet_hours",
                "actions": actions, "policy": policy}
    return {"allowed": True, "reason": "ok", "actions": actions,
            "policy": policy}


def _in_quiet_hours(local_time: str, qh: dict[str, str]) -> bool:
    start, end = qh["start"], qh["end"]
    if start <= end:
        return start <= local_time < end
    return local_time >= start or local_time < end  # wraps midnight


def export_profile(profile: dict[str, Any], *, consent: bool) -> str:
    """Portable family profile: travels with the family, consent-gated."""
    if not consent:
        raise PermissionError("export requires explicit consent")
    check = validate_profile(profile)
    if not check["ok"]:
        raise ValueError(f"invalid profile: {check['errors']}")
    return json.dumps(profile, ensure_ascii=False, sort_keys=True)


def import_profile(payload: str) -> dict[str, Any]:
    profile = json.loads(payload)
    if not isinstance(profile, dict) or profile.get("schema") != SCHEMA:
        raise ValueError("not an ima.family-mode/1 profile")
    check = validate_profile(profile)
    if not check["ok"]:
        raise ValueError(f"invalid profile: {check['errors']}")
    return profile
