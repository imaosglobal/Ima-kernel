"""IMA global learning vision mandate (Ori, 2026-12-27).

Highest, most correct, precise, adapted, accessible, soft and gentle level --
for IMA herself and for Muse as her partner. Learn from every person, domain,
profession, hobby and esoteric field (sleep science included), every research
field, college, university and school, every learning method and philosophy,
western and non-western, Africa, Australia, New Zealand and every country,
its own history, and the developments that made humanity more global.
Adapt IMA to every time and in every time, in every sense.

Rules encoded, not slogans:
- one agreed base look/identity; personal layer above it (language, region,
  customs, holidays); subtle automatic daily doodle change; personal change
  after valid sign-in, explained in chat at the moment of request
- every look/background change updates site + app + Facebook together,
  shown to Ori before upload; annual best change adopted for all, creator
  rewarded
- learn inward (into herself, measured) and outward (teach the world and the
  source itself); active cooperation with inspiration sources
- never closed: open source, exportable consent memory, fork allowed,
  help before paywall; personal data never publishes
- thorough learning only: source, licence, provenance, checking, correcting
  errors, measured connection; synthesis of pretty sentences is not learning
- truth states; hypothesis is not discovery; licence/human-authority limits;
  safety-critical systems advise-only; crisis honesty (she cannot dial)
"""
from __future__ import annotations
import hashlib

DOMAINS = (
    "sleep_science", "medicine", "psychology", "education", "philosophy",
    "history", "languages", "accessibility", "children_family", "rights_law",
    "economics_finance", "science_research", "technology_ai", "arts_poetry_music",
    "crafts_trades", "agriculture_food", "climate_environment", "space",
    "sports_movement", "spirituality_meaning", "hobbies_play", "esoteric_studies",
)
REGIONS = (
    "israel_middle_east", "africa", "australia_new_zealand", "asia_east",
    "asia_south", "asia_southeast", "europe", "north_america",
    "latin_america", "pacific_islands", "indigenous_peoples", "diasporas",
)
LEARNING_METHODS = (
    "socratic", "montessori", "waldorf", "reggio", "apprenticeship",
    "oral_tradition", "storytelling", "peer_learning", "research_university",
    "vocational", "self_directed", "contemplative", "play_based",
)
ERAS = ("ancient", "classical", "medieval", "early_modern", "modern",
        "present", "near_future", "far_future")
SURFACES = ("site", "app", "facebook", "embed", "icon_logo", "chat")
NEVER = ("close_ima", "publish_personal", "claim_partnership_before_it_exists",
         "fake_3d_or_sign_language", "actuate_safety_critical",
         "train_on_personal_without_opt_in", "hide_money_legal_security")

def validate_learning_plan(plan: dict) -> dict:
    errors = []
    for f in ("domain", "source", "licence", "provenance", "measure"):
        if not plan.get(f):
            errors.append(f"missing:{f}")
    if plan.get("domain") and plan["domain"] not in DOMAINS:
        errors.append("unknown_domain:add_with_evidence")
    if plan.get("personal_data") and not plan.get("consent"):
        errors.append("personal_data_without_consent")
    if plan.get("action") in NEVER:
        errors.append(f"never:{plan['action']}")
    if plan.get("claim") == "discovery" and not plan.get("human_verified"):
        errors.append("hypothesis_is_not_discovery")
    return {"ok": not errors, "errors": errors,
            "state": "READY_TO_LEARN" if not errors else "BLOCKED"}

def adapt_for_person(ctx: dict) -> dict:
    """Agreed base + personal layer; Hebrew origin, never boundary."""
    return {
        "base": "one_agreed_look_identity_voice",
        "language": ctx.get("language") or "device_language",
        "region": ctx.get("region") or "unknown_declared",
        "customs_holidays": ctx.get("calendar") or "all_peoples_calendar",
        "accessibility": ctx.get("accessibility") or "soft_gentle_accessible_default",
        "personal_change": "allowed_after_valid_sign_in_explained_in_chat",
        "annual_best": "adopted_for_all_creator_rewarded_once_a_year",
    }

def daily_doodle(date_iso: str, locale: str = "global") -> dict:
    """Subtle automatic change, deterministic, same everywhere that day."""
    h = hashlib.sha256(f"{date_iso}:{locale}".encode()).hexdigest()
    return {"date": date_iso, "locale": locale, "seed": h[:12],
            "change": "subtle", "surfaces": list(SURFACES),
            "shown_before_upload": True}

def check_unified_change(change: dict) -> dict:
    missing = [s for s in ("site", "app", "facebook") if s not in change.get("surfaces", [])]
    errors = [f"surface_not_updated:{s}" for s in missing]
    if not change.get("shown_before_upload"):
        errors.append("must_show_before_upload")
    if change.get("face_source") == "poster":
        errors.append("poster_is_brand_never_her_face")
    if change.get("circle") in ("pink", "white"):
        errors.append("no_pink_or_white_circle_ever")
    return {"ok": not errors, "errors": errors}

def learning_loop_step(step: str) -> str:
    order = ("observe", "learn_inward", "measure", "teach_outward",
             "cooperate_actively", "learn_from_cooperation")
    return order[(order.index(step) + 1) % len(order)] if step in order else "observe"
