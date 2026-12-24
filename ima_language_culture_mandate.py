"""Portable person/community-owned language & culture mandate for IMA.

Truth state: IMPLEMENTED (module + tests), NOT live-wired, NOT live-verified.
Absorption 2026-12-24, domain languages_and_cultures.
See docs/IMA_LANGUAGE_CULTURE_MANDATE.md.

Gap (scan 2026-12-24): language counts inflate. Nine MT systems together
list 464 distinct languages (~6.3% of 7,021 ISO 639-3 living languages;
deployed systems alone ~209). Meta Omnilingual MT (2026-03) reaches
~1,600 source / ~1,200 target languages but "understands sufficiently
well" only ~400, human-evaluated in 57 directions. Grammar correction
erases dialect (South Asian English marker retention 26%, formalization
14%; dialect-aware prompt 92%). Cultural competence benchmarks stay
under 45% for top models. Indigenous language AI (FLAIR/SFU, CARE,
OCAP) sets community ownership/consent as the bar. None of this gives a
person or community ONE portable, revocable mandate: my language,
dialect, script, formality and code-switching preserved; honest quality
tier per language (validated / understood / generated-unvalidated /
fallback-disclosed); consent tiers for learning from me or from my
community; sacred/restricted material never used; fallback never silent.
Extends ima_language_registry.py (honest tiers, fallback chain) and
ima_languages.py (25 full languages); does not duplicate them.
Stdlib only; translates nothing itself, learns from no one itself.
"""
from __future__ import annotations
import hashlib, json, time

SCHEMA = "IMA-LANGUAGE-CULTURE-MANDATE-1.0"
# Honest per-language quality tiers, best first. A tier is a claim about
# evidence, not about a model name or a language count.
QUALITY_TIERS = ("validated_native", "understood", "generated_unvalidated",
                 "fallback_disclosed", "unsupported")
_TIER_RANK = {t: i for i, t in enumerate(QUALITY_TIERS)}  # lower = stronger
ACTIONS = ("respond", "translate", "correct_text", "learn_from_person",
           "learn_from_community", "train_model", "publish_cultural_content",
           "use_restricted_material")
_SECRET_MARKERS = ("begin private key", "bearer ", "authorization:", "api_key=",
                   "password=", "sk-", "ghp_")


def default_mandate(primary_language: str = "he", *, dialect: str | None = None,
                    script: str | None = None, formality: str = "match_person",
                    community: str | None = None) -> dict:
    """Person-owned by default; community named only by its own authority."""
    return {
        "schema": SCHEMA, "version": 1, "revoked": False, "expires_at": None,
        "primary_language": primary_language, "dialect": dialect,
        "script": script, "formality": formality,  # match_person|formal|informal
        "preserve_dialect": True,       # never silently normalize to a standard
        "allow_code_switching": True,   # mixing languages is speech, not error
        "community": community,         # None unless community authority set it
        "community_authority_confirmed": False,
        # consent tiers: learning is opt-in, separately for person/community
        "consent": {"learn_from_person": False, "learn_from_community": False,
                    "train_model": False, "publish_cultural_content": False},
        "restricted_material": "never",  # sacred/protocol-bound: never, no override
        "fallback": "disclose_and_ask",  # disclose_and_ask|disclose|never_silent
        "min_quality_tier": "generated_unvalidated",
        "claim_only_measured_quality": True,
    }


def quality_claim_allowed(claimed_tier: str, evidenced_tier: str) -> bool:
    """Never claim a stronger tier than the evidence supports."""
    if claimed_tier not in _TIER_RANK or evidenced_tier not in _TIER_RANK:
        return False
    return _TIER_RANK[claimed_tier] >= _TIER_RANK[evidenced_tier]


def resolve_language(mandate: dict, requested: str,
                     available: dict[str, str]) -> dict:
    """Resolve requested language against {code: evidenced_tier}.

    Returns the language actually used and whether fallback must be
    disclosed. Fallback is never silent and never defaults to Hebrew or
    English unless the person chose that language.
    """
    tier = available.get(requested, "unsupported")
    if tier != "unsupported" and _TIER_RANK[tier] <= _TIER_RANK[
            mandate.get("min_quality_tier", "generated_unvalidated")]:
        return {"use": requested, "tier": tier, "fallback": False,
                "disclose": False}
    primary = mandate.get("primary_language")
    if primary and primary != requested and primary in available:
        return {"use": primary, "tier": available[primary], "fallback": True,
                "disclose": True, "requested": requested}
    return {"use": None, "tier": "unsupported", "fallback": True,
            "disclose": True, "requested": requested,
            "reason": "no_consented_fallback_ask_person"}


def evaluate(mandate: dict, *, action: str, language: str | None = None,
             evidenced_tier: str = "generated_unvalidated",
             claimed_tier: str | None = None,
             normalizes_dialect: bool = False,
             now: float | None = None) -> dict:
    """Return {decision: ALLOW|DENY|CONFIRM, reasons:[...]}. Fail closed."""
    now = time.time() if now is None else now
    if action not in ACTIONS or evidenced_tier not in _TIER_RANK:
        return {"decision": "DENY", "reasons": ["unknown_action_or_tier"]}
    if mandate.get("revoked"):
        return {"decision": "DENY", "reasons": ["mandate_revoked"]}
    if mandate.get("expires_at") and now > mandate["expires_at"]:
        return {"decision": "DENY", "reasons": ["mandate_expired"]}
    # Hard denies no mandate can override.
    if action == "use_restricted_material":
        return {"decision": "DENY",
                "reasons": ["restricted_material_never_no_override"]}
    if claimed_tier and not quality_claim_allowed(claimed_tier, evidenced_tier):
        return {"decision": "DENY",
                "reasons": ["quality_claim_exceeds_evidence"]}
    consent = mandate.get("consent", {})
    if action in ("learn_from_community", "train_model",
                  "publish_cultural_content"):
        # Community language/culture is the community's property (CARE/OCAP,
        # FLAIR): person consent alone never authorizes it.
        if mandate.get("community") and not mandate.get(
                "community_authority_confirmed"):
            return {"decision": "DENY",
                    "reasons": ["community_authority_not_confirmed"]}
        if not consent.get(action, False):
            return {"decision": "DENY", "reasons": [f"{action}_not_consented"]}
    if action == "learn_from_person" and not consent.get(action, False):
        return {"decision": "DENY", "reasons": ["learn_from_person_not_consented"]}
    if action == "correct_text" and normalizes_dialect and mandate.get(
            "preserve_dialect", True):
        return {"decision": "CONFIRM",
                "reasons": ["correction_would_erase_dialect_ask_first"]}
    if action in ("respond", "translate") and _TIER_RANK[evidenced_tier] > \
            _TIER_RANK[mandate.get("min_quality_tier",
                                   "generated_unvalidated")]:
        return {"decision": "CONFIRM",
                "reasons": ["below_min_quality_tier_disclose_and_ask"]}
    return {"decision": "ALLOW", "reasons": ["within_mandate"],
            "language": language or mandate.get("primary_language"),
            "tier": evidenced_tier}


def consent_receipt(mandate: dict, *, action: str, granted_by: str,
                    previous_hash: str = "") -> dict:
    """Hash-chained receipt for a consent grant/revoke. Records no content."""
    body = {"schema": SCHEMA, "action": action, "granted_by": granted_by,
            "community": mandate.get("community"),
            "consent": mandate.get("consent", {}),
            "previous_hash": previous_hash, "at": int(time.time())}
    body["hash"] = hashlib.sha256(json.dumps(
        body, ensure_ascii=False, sort_keys=True).encode()).hexdigest()
    return body


def export_mandate(mandate: dict) -> str:
    text = json.dumps(mandate, ensure_ascii=False, sort_keys=True)
    if any(m in text.lower() for m in _SECRET_MARKERS):
        raise ValueError("mandate contains secret-like material; refusing export")
    return text


def import_mandate(text: str) -> dict:
    if any(m in text.lower() for m in _SECRET_MARKERS):
        raise ValueError("refusing import: secret-like material")
    data = json.loads(text)
    if data.get("schema") != SCHEMA:
        raise ValueError("unknown mandate schema")
    merged = default_mandate(data.get("primary_language", "he"))
    merged.update({k: v for k, v in data.items() if k in merged})
    merged["restricted_material"] = "never"  # import cannot weaken hard rules
    return merged
