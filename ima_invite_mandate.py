"""Portable person-owned invite & distribution mandate for IMA.

Truth state: IMPLEMENTED (module + tests), NOT live-wired, NOT live-verified.
Absorption 2026-12-25, domain distribution_and_community.
See docs/IMA_INVITE_MANDATE.md.

Gap (scan 2026-12-25): distribution is won by preinstall/defaults and
gatekeepers, not merit. ChatGPT 1.2B weekly users, Gemini app 1B+ monthly,
Meta AI 1.2B monthly (company-reported, Dec 2026); web traffic share
ChatGPT 55.6% / Gemini 23.6% / Claude 13.2% (Similarweb, Nov 2026).
Messaging-native spread removes the install step, but WhatsApp barred
general-purpose AI assistants on its Business platform from 2026-01-15
(EU access restored by EC order 2026-06-09, under appeal); Telegram
(~1B MAU, 1.7M+ bots) stays open to deep-link/referral/inline mechanics.
The MCP registry passed 104k servers (2026-12-24) yet ~21% of re-read
servers no longer served their tool list and only 16 publishers were
verified — listing is not distribution. llms.txt shows no measured
citation effect (Ahrefs: 97% of files got zero requests, May 2026).
Referral playbooks reward raw sign-ups and invite farming. None of this
gives a person ONE portable, revocable mandate for how IMA may be
shared in their name: my consent, my language, no spam, no contact-list
scraping, reward only on genuine activation, never cash to a minor,
attribution without tracking the invitee, honest metrics (unknown stays
unknown). Stdlib only; sends nothing itself, tracks no one itself.
"""
from __future__ import annotations
import hashlib, json, time

SCHEMA = "IMA-INVITE-MANDATE-1.0"
# Channel gatekeeper status as scanned 2026-12-25; re-verify before use.
# status: open | gatekept (approval/terms) | barred_general_ai | cost_per_use
CHANNELS = {
    "web_link":        {"status": "open", "note": "own site, one sign-in"},
    "telegram_bot":    {"status": "open", "note": "deep links, inline mode, groups"},
    "embed_widget":    {"status": "open", "note": "any site/app/game, host consent"},
    "mcp_registry":    {"status": "open", "note": "listing != working; verify endpoint"},
    "qr_in_person":    {"status": "open", "note": "face to face, schools, community"},
    "whatsapp":        {"status": "barred_general_ai",
                        "note": "general AI barred 2026-01-15; EU restored 2026-06-09, appeal pending"},
    "app_store":       {"status": "gatekept", "note": "review, fees, policy"},
    "messages_business": {"status": "gatekept", "note": "Apple approval required"},
    "sms":             {"status": "cost_per_use", "note": "carrier compliance, per-message cost"},
    "email":           {"status": "cost_per_use", "note": "consent + anti-spam law"},
}
HARD_DENY = ("unsolicited_bulk", "contact_list_upload", "dark_pattern",
             "reward_raw_signup", "cash_reward_minor", "track_invitee",
             "impersonation", "buy_installs", "fake_reviews",
             "invite_without_inviter_consent")
_SECRET_MARKERS = ("begin private key", "bearer ", "authorization:", "api_key=",
                   "password=", "sk-", "ghp_")


def default_mandate(language: str = "he", *, max_invites_per_day: int = 10) -> dict:
    """Person-owned by default: sharing happens in the person's name only
    with their consent, in the invitee's language, reward disclosed."""
    return {
        "schema": SCHEMA, "version": 1, "revoked": False, "expires_at": None,
        "language": language,
        "allowed_channels": ["web_link", "telegram_bot", "qr_in_person"],
        "max_invites_per_day": max_invites_per_day,
        "reward": {"kind": "non_cash_both_sides", "trigger": "genuine_activation",
                   "disclosed": True},
        "attribution": "activation_count_only",  # never who the invitee is
        "invitee_language_first": True,
    }


def evaluate(mandate: dict, action: dict) -> dict:
    """Decide one distribution action. Returns allow/deny + reasons.
    action keys: kind, channel, inviter_consent, invitee_age_band
    ('minor'|'adult'|'unknown'), reward_kind, reward_trigger,
    invites_today, region (e.g. 'EU')."""
    reasons = []
    if mandate.get("revoked"):
        return {"allow": False, "reasons": ["mandate_revoked"]}
    exp = mandate.get("expires_at")
    if exp is not None and time.time() > exp:
        return {"allow": False, "reasons": ["mandate_expired"]}
    kind = action.get("kind", "")
    if kind in HARD_DENY:
        return {"allow": False, "reasons": [f"hard_deny:{kind}"]}
    channel = action.get("channel", "")
    info = CHANNELS.get(channel)
    if info is None:
        return {"allow": False, "reasons": [f"unknown_channel:{channel}"]}
    if channel not in mandate.get("allowed_channels", []):
        reasons.append(f"channel_not_in_mandate:{channel}")
    if info["status"] == "barred_general_ai" and action.get("region") != "EU":
        reasons.append(f"channel_barred_general_ai:{channel}")
    if kind == "personal_invite" and not action.get("inviter_consent"):
        reasons.append("inviter_consent_missing")
    if action.get("invites_today", 0) >= mandate.get("max_invites_per_day", 0):
        reasons.append("daily_invite_cap_reached")
    if action.get("reward_trigger") == "raw_signup":
        reasons.append("reward_must_wait_for_genuine_activation")
    if action.get("reward_kind") == "cash" and action.get("invitee_age_band") != "adult":
        reasons.append("cash_reward_requires_verified_adult")
    if action.get("reward_kind") and not mandate.get("reward", {}).get("disclosed"):
        reasons.append("reward_not_disclosed")
    return {"allow": not reasons, "reasons": reasons,
            "channel_status": info["status"], "channel_note": info["note"]}


def honest_metrics(*, invites_sent=None, activations=None, users=None,
                   retention_30d=None) -> dict:
    """Unknown stays unknown (None). K-factor only from measured counts;
    no growth/superiority claim from unmeasured data."""
    k = None
    if invites_sent and activations is not None and invites_sent > 0:
        k = round(activations / invites_sent, 4)
    measured = all(v is not None for v in (invites_sent, activations, users))
    return {"invites_sent": invites_sent, "activations": activations,
            "users": users, "retention_30d": retention_30d,
            "k_factor": k, "claim_allowed": measured,
            "note": "unknown is reported as unknown, never estimated"}


def receipt(prev_hash: str, mandate: dict, action: dict, decision: dict) -> dict:
    """Hash-chained record of a distribution decision (no invitee identity)."""
    body = {"prev": prev_hash, "schema": SCHEMA, "ts": int(time.time()),
            "action_kind": action.get("kind"), "channel": action.get("channel"),
            "allow": decision["allow"], "reasons": decision["reasons"]}
    body["hash"] = hashlib.sha256(
        json.dumps(body, ensure_ascii=False, sort_keys=True).encode()).hexdigest()
    return body


def export_mandate(mandate: dict) -> str:
    text = json.dumps(mandate, ensure_ascii=False, sort_keys=True)
    if any(m in text.lower() for m in _SECRET_MARKERS):
        raise ValueError("refusing to export: secret-like content")
    return text


def import_mandate(text: str) -> dict:
    if any(m in text.lower() for m in _SECRET_MARKERS):
        raise ValueError("refusing to import: secret-like content")
    mandate = json.loads(text)
    if mandate.get("schema") != SCHEMA:
        raise ValueError("unknown mandate schema")
    return mandate
