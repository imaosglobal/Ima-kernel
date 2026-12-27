"""Portable person-owned conversation & model-routing mandate for IMA.

Truth state: IMPLEMENTED (module + tests), NOT live-wired, NOT live-verified.
Absorption 2026-12-27, domain conversation_and_models.
See docs/IMA_CONVERSATION_MANDATE.md.

Gap (scan 2026-12-27): the frontier churns faster than a person can
follow — Claude Opus 5.6 (2026-12-21, AA index 65, $4/$20 per 1M),
GPT-6.3 Astra (2026-12-11, $8/$40), Gemini Helium (2026-12-18,
$1.50/$7.50, free tier), Sonnet 5.6 ($2/$10); leaderboards disagree
on the winner and index versions break month-to-month comparison.
Providers silently reroute deprecated model ids to other models and
double prices on announced dates (Gemini Flash 2027-01-01). The cheap
tier is $0.10/$0.50 (Haiku 5.5, GPT-6 Luna); the main free tier
(Gemini) trains on what is sent. Every major assistant now keeps
long-term memory, mostly on by default, and "private" chats are still
retained ~30 days to ~2 months. None of this gives a person ONE
revocable mandate: IMA's own native brain answers first at zero cost,
a paid model is used only inside my cap, every answer says honestly
who answered (native / which provider+model / degraded template),
no silent model swap or price change, my memory is consent-gated and
portable, nothing trains on me without opt-in, and a failure is
reported as a failure — never dressed as success (IMA's own audit
found exactly that failure mode on 2026-12-17).
Stdlib only; calls no model itself, stores no conversation itself.
"""
from __future__ import annotations
import hashlib, json, time

SCHEMA = "IMA-CONVERSATION-MANDATE-1.0"
# Model landscape as scanned 2026-12-27; re-verify before use.
# Prices USD per 1M tokens in/out, scan-reported, not IMA-measured.
# tier: native | free_trains | cheap | workhorse | frontier
MODELS = {
    "ima_native": {"tier": "native", "usd_in": 0.0, "usd_out": 0.0,
        "trains_on_input": False,
        "note": "IMA's own brain; answers first, zero cost, honest limits"},
    "gemini_free_tier": {"tier": "free_trains", "usd_in": 0.0, "usd_out": 0.0,
        "trains_on_input": True,
        "note": "free tier content used to improve provider products"},
    "claude_haiku_5_5": {"tier": "cheap", "usd_in": 0.10, "usd_out": 0.50,
        "trains_on_input": False, "note": "x5 above 100k-token prompts"},
    "gpt_6_luna": {"tier": "cheap", "usd_in": 0.10, "usd_out": 0.50,
        "trains_on_input": False, "note": "no free API tier"},
    "gemini_helium": {"tier": "workhorse", "usd_in": 1.50, "usd_out": 7.50,
        "trains_on_input": False, "note": "free tier exists (trains); paid does not"},
    "claude_sonnet_5_6": {"tier": "workhorse", "usd_in": 2.0, "usd_out": 10.0,
        "trains_on_input": False, "note": "2026-12-21"},
    "claude_opus_5_6": {"tier": "frontier", "usd_in": 4.0, "usd_out": 20.0,
        "trains_on_input": False, "note": "AA index 65 at max effort, 2026-12-21"},
    "gpt_6_3_astra": {"tier": "frontier", "usd_in": 8.0, "usd_out": 40.0,
        "trains_on_input": False, "note": "2026-12-11; x1.5 above 272k tokens"},
}
HARD_DENY = ("fake_success_on_failure", "silent_model_swap",
             "hide_who_answered", "train_without_opt_in",
             "send_private_to_training_tier", "memory_without_consent",
             "claim_superiority_without_measurement",
             "spend_above_cap", "retain_private_chat_silently")
_SECRET_MARKERS = ("begin private key", "bearer ", "authorization:",
                   "api_key=", "password=", "sk-", "ghp_")


def default_mandate(language: str = "he", *,
                    max_usd_per_day: float = 0.0) -> dict:
    """Person-owned by default: native brain first, zero spend unless
    the person raises the cap, memory off until consented, training
    never, every answer labelled with who actually answered."""
    return {
        "schema": SCHEMA, "version": 1, "revoked": False, "expires_at": None,
        "language": language,
        "routing": "native_first",  # native_first | cheapest_ok | best_ok
        "max_usd_per_day": float(max_usd_per_day),
        "allowed_tiers": ["native", "cheap"],
        "training_opt_in": False,
        "memory_consent": False,
        "disclose_answerer": True,
        "honest_degraded": True,
        "private_chat_retention_days": 0,
    }


def _deny(reason: str) -> dict:
    return {"allowed": False, "reason": reason, "route": None}


def evaluate(mandate: dict, request: dict, *, now: float | None = None) -> dict:
    """Fail-closed decision for one conversation turn.

    request: {model, est_usd, spent_today_usd, contains_private,
              wants_memory_write, action}
    Returns {allowed, reason, route} where route names the model that
    may answer, or 'ima_native' / 'honest_degraded' fallbacks.
    """
    now = time.time() if now is None else now
    if mandate.get("revoked"):
        return _deny("mandate_revoked")
    exp = mandate.get("expires_at")
    if exp is not None and now > exp:
        return _deny("mandate_expired")
    action = request.get("action")
    if action in HARD_DENY:
        return _deny(f"hard_deny:{action}")
    if request.get("wants_memory_write") and not mandate.get("memory_consent"):
        return _deny("memory_without_consent")
    model = request.get("model", "ima_native")
    info = MODELS.get(model)
    if info is None:
        return _deny("unknown_model_not_in_registry")
    if info["trains_on_input"] and not mandate.get("training_opt_in"):
        if request.get("contains_private"):
            return _deny("send_private_to_training_tier")
        return _deny("train_without_opt_in")
    if info["tier"] not in mandate.get("allowed_tiers", ["native"]):
        return {"allowed": True, "reason": "tier_not_allowed_native_fallback",
                "route": "ima_native"}
    est = float(request.get("est_usd", 0.0))
    spent = float(request.get("spent_today_usd", 0.0))
    if spent + est > float(mandate.get("max_usd_per_day", 0.0)):
        return {"allowed": True, "reason": "cap_reached_native_fallback",
                "route": "ima_native"}
    return {"allowed": True, "reason": "ok", "route": model}


def honest_answer_meta(*, route: str, provider_ok: bool,
                       used_template: bool = False) -> dict:
    """The label every answer must carry. A failed provider or a
    template fallback is 'degraded' and verified=False — never
    dressed as a successful model answer."""
    if route == "ima_native" and not used_template:
        return {"answered_by": "ima_native", "status": "answered",
                "verified": True, "degraded": False}
    if not provider_ok or used_template:
        return {"answered_by": route, "status": "degraded",
                "verified": False, "degraded": True}
    return {"answered_by": route, "status": "answered",
            "verified": True, "degraded": False}


def receipt(mandate: dict, decision: dict, meta: dict, *,
            prev_hash: str = "") -> dict:
    """Hash-chained, content-free receipt: who answered, under what
    mandate version, at what honesty status. No conversation text."""
    body = {"schema": SCHEMA, "version": mandate.get("version"),
            "route": decision.get("route"), "reason": decision.get("reason"),
            "answered_by": meta.get("answered_by"),
            "status": meta.get("status"), "prev": prev_hash}
    digest = hashlib.sha256(
        json.dumps(body, sort_keys=True).encode()).hexdigest()
    return {**body, "hash": digest}


def export_mandate(mandate: dict) -> str:
    text = json.dumps(mandate, ensure_ascii=False, sort_keys=True)
    if any(m in text.lower() for m in _SECRET_MARKERS):
        raise ValueError("refusing to export mandate containing a secret")
    return text


def import_mandate(text: str) -> dict:
    if any(m in text.lower() for m in _SECRET_MARKERS):
        raise ValueError("refusing to import mandate containing a secret")
    data = json.loads(text)
    if data.get("schema") != SCHEMA:
        raise ValueError("unknown mandate schema")
    return data
