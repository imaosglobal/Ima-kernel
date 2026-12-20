"""Portable accessibility profile + modality contract for IMA.

Truth state: IMPLEMENTED (this module + tests), NOT LIVE-VERIFIED and NOT
yet wired into app.py / the site UI. See docs/IMA_ACCESSIBILITY.md.

Why this exists (capability absorption scan 2026-12-20, accessibility):
the strongest 2026 capabilities ship free inside phone operating systems
(live captions, AI scene description, voice control), but each OS, app and
assistant keeps its own separate settings, mostly English-first. No one
offers one consent-scoped accessibility profile that travels with the
person across devices and assistants, renders every answer in the
person's modalities, discloses AI accuracy limits, and escalates to a
human when confidence or stakes demand it. That is the IMA-native slice.

Hard safety rules encoded here:
- IMA is never a mobility aid: no navigation-safety claim, ever
  (not a cane, not a guide dog, not a hearing aid, not an interpreter).
- AI captions/descriptions always carry an accuracy disclosure.
- The profile describes health-adjacent needs: it is sensitive data,
  exported only with explicit consent, never inferred silently.
- Sign-language rendering is PLANNED_NOT_LIVE until a real, reviewed
  model for the person's sign language exists; never fake it.
"""
from __future__ import annotations

import json
import re
from typing import Any

SCHEMA = "ima.accessibility-profile/1"

# Need -> modalities that serve it, strongest first. Provider-neutral:
# an adapter (OS captioning, a vision model, a braille display) fills a
# modality; IMA owns the profile, the plan and the honesty rules.
NEED_MODALITIES: dict[str, list[str]] = {
    "blind": ["audio_description", "speech", "braille_text", "haptics"],
    "low_vision": ["large_text", "high_contrast", "audio_description",
                   "speech"],
    "deaf": ["captions", "sign_language", "visual_alerts", "haptics"],
    "hard_of_hearing": ["captions", "amplified_speech", "visual_alerts"],
    "deafblind": ["braille_text", "haptics"],
    "speech": ["aac_text", "typed_speech", "symbol_board"],
    "motor": ["voice_control", "switch_control", "eye_tracking",
              "large_targets"],
    "cognitive": ["plain_language", "step_by_step", "symbol_board",
                  "consistent_layout"],
    "photosensitive": ["reduced_motion", "no_flashing"],
}

# Modalities IMA cannot honestly offer yet. A plan must say so, and offer
# the nearest real alternative, instead of pretending.
MODALITY_STATUS: dict[str, str] = {
    "sign_language": "PLANNED_NOT_LIVE",   # no reviewed model per language yet
    "eye_tracking": "DEVICE_DEPENDENT",    # OS/hardware feature, IMA adapts
    "switch_control": "DEVICE_DEPENDENT",
    "braille_text": "DEVICE_DEPENDENT",    # needs a paired braille display
    "haptics": "DEVICE_DEPENDENT",
}
DEFAULT_MODALITY_STATUS = "CONTRACT_READY"  # plan exists; adapter may vary

PROFILE_FIELDS = {
    "needs": list, "language": str, "sign_language": str,
    "caption_language": str, "speech_rate": (int, float),
    "text_scale": (int, float), "contrast": str, "motion": str,
    "plain_language": bool, "human_help_contact": str,
    "consent_share_profile": bool,
}
CONTRAST_VALUES = {"system", "high", "inverted"}
MOTION_VALUES = {"system", "reduced", "none"}


def default_profile(language: str = "en") -> dict[str, Any]:
    return {
        "schema": SCHEMA, "needs": [], "language": language,
        "sign_language": "", "caption_language": language,
        "speech_rate": 1.0, "text_scale": 1.0, "contrast": "system",
        "motion": "system", "plain_language": False,
        "human_help_contact": "", "consent_share_profile": False,
        "sensitive": True,
    }


def validate_profile(profile: Any) -> dict[str, Any]:
    """Return {ok, errors, profile(normalized)}; never raises."""
    errors: list[str] = []
    if not isinstance(profile, dict):
        return {"ok": False, "errors": ["profile must be an object"],
                "profile": None}
    merged = default_profile()
    for key, value in profile.items():
        if key in ("schema", "sensitive"):
            continue
        if key not in PROFILE_FIELDS:
            errors.append(f"unknown field: {key}")
            continue
        if not isinstance(value, PROFILE_FIELDS[key]) or (
                isinstance(value, bool)
                and PROFILE_FIELDS[key] is not bool):
            errors.append(f"field {key} has wrong type")
            continue
        merged[key] = value
    unknown = [n for n in merged["needs"] if n not in NEED_MODALITIES]
    if unknown:
        errors.append(f"unknown needs: {', '.join(sorted(unknown))}")
    merged["needs"] = [n for n in merged["needs"] if n in NEED_MODALITIES]
    if merged["contrast"] not in CONTRAST_VALUES:
        errors.append("contrast must be system|high|inverted")
    if merged["motion"] not in MOTION_VALUES:
        errors.append("motion must be system|reduced|none")
    for field, lo, hi in (("speech_rate", 0.5, 3.0),
                          ("text_scale", 0.8, 3.0)):
        if not lo <= float(merged[field]) <= hi:
            errors.append(f"{field} must be {lo}..{hi}")
    return {"ok": not errors, "errors": errors, "profile": merged}


def adaptations_for(profile: dict[str, Any]) -> dict[str, Any]:
    """Surface settings every IMA surface must apply for this person."""
    needs = set(profile.get("needs", []))
    return {
        "captions_first": bool(needs & {"deaf", "hard_of_hearing"}),
        "caption_language": profile.get("caption_language")
        or profile.get("language", "en"),
        "audio_description": bool(needs & {"blind", "low_vision"}),
        "speech_rate": profile.get("speech_rate", 1.0),
        "text_scale": max(profile.get("text_scale", 1.0),
                          1.5 if "low_vision" in needs else 1.0),
        "contrast": "high" if "low_vision" in needs
        and profile.get("contrast") == "system"
        else profile.get("contrast", "system"),
        "motion": "none" if "photosensitive" in needs
        else "reduced" if profile.get("motion") == "system"
        and needs & {"cognitive", "motor"}
        else profile.get("motion", "system"),
        "min_target_px": 56 if "motor" in needs else 44,
        "plain_language": bool(profile.get("plain_language")
                               or "cognitive" in needs),
        "step_by_step": "cognitive" in needs,
        "visual_alerts": bool(needs & {"deaf", "hard_of_hearing"}),
        "braille_ready_text": "deafblind" in needs or "blind" in needs,
        "no_flashing": "photosensitive" in needs,
        "language": profile.get("language", "en"),
    }


def render_plan(profile: dict[str, Any],
                content_kind: str = "answer") -> dict[str, Any]:
    """Ordered modalities for one piece of content, with honest status.

    Every modality the person needs appears, marked CONTRACT_READY,
    DEVICE_DEPENDENT or PLANNED_NOT_LIVE. Planned ones name the nearest
    real alternative instead of silently dropping the need.
    """
    wanted: list[str] = []
    for need in profile.get("needs", []):
        for modality in NEED_MODALITIES.get(need, []):
            if modality not in wanted:
                wanted.append(modality)
    if not wanted:
        wanted = ["text"]
    fallback = {"sign_language": "captions",
                "eye_tracking": "voice_control",
                "braille_text": "speech"}
    plan = []
    for modality in wanted:
        status = MODALITY_STATUS.get(modality, DEFAULT_MODALITY_STATUS)
        entry = {"modality": modality, "status": status}
        if status == "PLANNED_NOT_LIVE":
            entry["honest_note"] = (
                "Not available yet; IMA will not fake it. "
                f"Nearest real alternative: {fallback.get(modality, 'text')}.")
            entry["alternative"] = fallback.get(modality, "text")
        plan.append(entry)
    return {
        "content_kind": content_kind,
        "language": profile.get("language", "en"),
        "modalities": plan,
        "disclosures": accuracy_disclosures(profile),
        "adaptations": adaptations_for(profile),
    }


def accuracy_disclosures(profile: dict[str, Any]) -> list[str]:
    """Disclosures that must accompany AI-generated access content."""
    needs = set(profile.get("needs", []))
    out = []
    if needs & {"deaf", "hard_of_hearing"}:
        out.append("Captions are automatic and can be wrong, especially "
                   "with noise or overlapping voices.")
    if needs & {"blind", "low_vision"}:
        out.append("Descriptions are AI-generated and can miss or invent "
                   "details. IMA is not a mobility aid and cannot judge "
                   "whether a path is safe.")
    if "speech" in needs:
        out.append("Typed/symbol speech is spoken exactly as composed; "
                   "IMA never adds words the person did not choose.")
    return out


def escalation_decision(*, confidence: float, stakes: str,
                        profile: dict[str, Any]) -> dict[str, Any]:
    """When to offer a human instead of only an AI answer.

    stakes: low|medium|high (high = health, money, legal, safety,
    official documents). The person always decides; IMA only offers.
    """
    if stakes not in ("low", "medium", "high"):
        raise ValueError("stakes must be low|medium|high")
    offer = confidence < 0.6 or (stakes == "high" and confidence < 0.9)
    contact = profile.get("human_help_contact", "")
    return {
        "offer_human_help": offer,
        "route": ("trusted_contact" if contact else "volunteer_service")
        if offer else None,
        "route_status": "PLANNED_NOT_LIVE" if offer and not contact
        else "CONTRACT_READY" if offer else None,
        "reason": ("low confidence" if confidence < 0.6
                   else "high stakes" if offer else "confidence sufficient"),
        "person_decides": True,
    }


_SENTENCE_SPLIT = re.compile(r"[.!?…\n]+")
_WORD = re.compile(r"[^\W\d_]+", re.UNICODE)


def plain_language_check(text: str) -> dict[str, Any]:
    """Easy-Read style check: short sentences, short words, one idea.

    Language-agnostic (works for Hebrew and English alike). A heuristic
    gate for IMA's own output, not a certification.
    """
    sentences = [s.strip() for s in _SENTENCE_SPLIT.split(text) if s.strip()]
    words = _WORD.findall(text)
    if not sentences or not words:
        return {"ok": False, "reason": "empty text", "sentences": 0,
                "avg_words_per_sentence": 0.0, "long_sentences": [],
                "long_word_ratio": 0.0}
    per_sentence = [len(_WORD.findall(s)) for s in sentences]
    long_sentences = [s for s, n in zip(sentences, per_sentence) if n > 15]
    long_words = [w for w in words if len(w) > 12]
    avg = sum(per_sentence) / len(per_sentence)
    return {
        "ok": avg <= 12 and not long_sentences
        and len(long_words) / len(words) <= 0.1,
        "sentences": len(sentences),
        "avg_words_per_sentence": round(avg, 2),
        "long_sentences": long_sentences,
        "long_word_ratio": round(len(long_words) / len(words), 3),
        "truth_state": "HEURISTIC_NOT_CERTIFICATION",
    }


def export_profile(profile: dict[str, Any]) -> dict[str, Any]:
    """Export only with explicit consent; the profile is sensitive."""
    checked = validate_profile(profile)
    if not checked["ok"]:
        return {"ok": False, "errors": checked["errors"]}
    if not checked["profile"]["consent_share_profile"]:
        return {"ok": False, "errors": [
            "explicit consent required: profile describes personal needs"]}
    return {"ok": True,
            "json": json.dumps(checked["profile"], ensure_ascii=False,
                               sort_keys=True)}


def import_profile(payload: str) -> dict[str, Any]:
    """Import a profile exported by IMA or another assistant."""
    try:
        data = json.loads(payload)
    except (TypeError, ValueError):
        return {"ok": False, "errors": ["not valid JSON"], "profile": None}
    if isinstance(data, dict) and data.get("schema") not in (None, SCHEMA):
        return {"ok": False,
                "errors": [f"unsupported schema: {data.get('schema')}"],
                "profile": None}
    return validate_profile(data)


if __name__ == "__main__":
    demo = default_profile("he")
    demo["needs"] = ["deaf", "cognitive"]
    print(json.dumps(render_plan(demo), ensure_ascii=False, indent=2))
