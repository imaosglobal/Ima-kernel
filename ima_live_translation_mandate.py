"""Portable person-owned live-translation & voice mandate for IMA.

Truth state: IMPLEMENTED (module + tests), NOT live-wired, NOT live-verified.
Absorption 2026-12-26, domain live_translation_and_voice.
See docs/IMA_LIVE_TRANSLATION_MANDATE.md.

Gap (scan 2026-12-26): native speech-to-speech is real — Gemini 4 Live
Translate (70+ spoken output languages, ~1.83s start, ~4.81s streaming lag,
~$0.037/min), OpenAI gpt-realtime-translate (13 output languages in one
eval, ~0.7s first audio, $0.034/min), DeepL Voice (48 languages), Azure
Live Interpreter, Krisp (61 languages). Open research (SeamlessM4T,
Kyutai Hibiki, FAST-CAP, S3-S2ST) preserves voice and cuts latency.
But measured failures are silent and irreversible: systems dropped the
final 28% of a clip after a code-switch with no output at all, flipped
"sales rose 15%" into "goal: raise sales 15%" once spoken aloud, drifted
20.3s behind dense speech, and revise displayed captions (up to ~353
normalized erasures per 120s in one cascade). Voice preservation is
offered without one portable consent: EU AI Act Art. 50 (in force
2026-08-02, marking grace ended 2026-12-02) requires machine-readable
marking and deepfake disclosure even for a fully consented clone, yet
gives the person no voice property, consent test, or takedown route.
None of this gives a person ONE revocable mandate: I speak my language,
each listener hears theirs, my voice is preserved only with my explicit
consent and always disclosed, nothing is dropped silently, high-stakes
speech is confirmed before it is spoken for me, honest latency/quality
tier per language pair, recording only with consent, cost capped.
Stdlib only; translates nothing itself, records no one itself.
"""
from __future__ import annotations
import hashlib, json, time

SCHEMA = "IMA-LIVE-TRANSLATION-MANDATE-1.0"
# Provider landscape as scanned 2026-12-26; re-verify before use.
# status: paid_api | open_research | cascade ; figures are scan-reported,
# not IMA-measured. license must be checked before any commercial use.
PROVIDERS = {
    "gemini_live_translate": {"status": "paid_api", "output_languages": "70+",
        "start_s": 1.83, "lag_s": 4.81, "usd_per_min": 0.0368,
        "note": "native S2S, speaker matching, dual captions"},
    "openai_realtime_translate": {"status": "paid_api", "output_languages": 13,
        "start_s": 0.71, "lag_s": 4.43, "usd_per_min": 0.034,
        "note": "fastest first audio; drifts on dense continuous speech"},
    "deepl_voice": {"status": "paid_api", "output_languages": 48,
        "start_s": None, "lag_s": None, "usd_per_min": None,
        "note": "transcripts + translated speech on a subset; price unpublished"},
    "azure_live_interpreter": {"status": "paid_api", "output_languages": None,
        "start_s": None, "lag_s": None, "usd_per_min": None,
        "note": "91 languages to text; S2S count unpublished"},
    "seamless_m4t": {"status": "open_research", "output_languages": 35,
        "start_s": None, "lag_s": None, "usd_per_min": 0.0,
        "note": "research licence — check commercial terms before use"},
    "hibiki": {"status": "open_research", "output_languages": 2,
        "start_s": None, "lag_s": None, "usd_per_min": 0.0,
        "note": "FR<->EN simultaneous S2S, voice preservation, open code"},
    "cascade_stt_mt_tts": {"status": "cascade", "output_languages": None,
        "start_s": None, "lag_s": None, "usd_per_min": None,
        "note": "auditable hops; caption erasures measured up to ~353/120s"},
}
HARD_DENY = ("clone_voice_without_consent", "impersonate_person",
             "silent_drop", "hide_synthetic_voice", "record_without_consent",
             "train_on_voice_without_consent", "translate_minor_voice_clone",
             "claim_quality_beyond_evidence", "bypass_high_stakes_confirm")
HIGH_STAKES = ("medical", "legal", "emergency", "money", "consent_itself")
_SECRET_MARKERS = ("begin private key", "bearer ", "authorization:", "api_key=",
                   "password=", "sk-", "ghp_")


def default_mandate(speaker_language: str = "he", *,
                    listener_languages=("en",),
                    max_usd_per_session: float = 0.0) -> dict:
    """Person-owned by default: own language in, each listener's language
    out, neutral disclosed voice (no clone), dual captions, no recording,
    free-first (zero spend unless the person raises the cap)."""
    return {
        "schema": SCHEMA, "version": 1, "revoked": False, "expires_at": None,
        "speaker_language": speaker_language,
        "listener_languages": list(listener_languages),
        "voice_mode": "neutral_disclosed",  # | own_voice_consented
        "voice_consent": False, "synthetic_disclosure": True,
        "machine_readable_marking": True,
        "dual_captions": True, "caption_erasures_disclosed": True,
        "code_switch": "announce_and_continue",  # never silent drop
        "high_stakes_confirm": True, "human_interpreter_offer": True,
        "recording": False, "train_on_voice": False,
        "max_usd_per_session": max_usd_per_session,
        "quality_tier_evidence": {},  # pair -> tier, only when measured
    }


def evaluate(mandate: dict, action: dict) -> dict:
    """Decide one live-translation action. Returns allow/deny + reasons.
    action keys: kind, provider, source_language, target_language,
    voice_mode, voice_consent, disclosure, marking, stakes, confirmed,
    recording_consent, est_usd, claimed_tier, listener_age_band."""
    if mandate.get("revoked"):
        return {"allow": False, "reasons": ["mandate_revoked"]}
    exp = mandate.get("expires_at")
    if exp is not None and time.time() > exp:
        return {"allow": False, "reasons": ["mandate_expired"]}
    kind = action.get("kind", "live_translate")
    if kind in HARD_DENY:
        return {"allow": False, "reasons": [f"hard_deny:{kind}"]}
    reasons = []
    provider = action.get("provider", "")
    info = PROVIDERS.get(provider)
    if info is None:
        return {"allow": False, "reasons": [f"unknown_provider:{provider}"]}
    if action.get("target_language") not in mandate.get("listener_languages", []):
        reasons.append("target_language_not_in_mandate")
    # Voice: preservation/cloning needs explicit consent AND disclosure
    # AND machine-readable marking — consent alone settles nothing
    # (EU AI Act Art. 50, in force 2026-08-02).
    if action.get("voice_mode") == "own_voice_consented":
        if not (mandate.get("voice_consent") and action.get("voice_consent")):
            reasons.append("voice_consent_missing")
        if action.get("listener_age_band") == "minor":
            reasons.append("no_voice_clone_for_minor_listener")
    if not action.get("disclosure", mandate.get("synthetic_disclosure")):
        reasons.append("synthetic_voice_disclosure_required")
    if not action.get("marking", mandate.get("machine_readable_marking")):
        reasons.append("machine_readable_marking_required")
    # Spoken translation is irreversible: high-stakes needs confirmation
    # (and a human-interpreter offer) before it is spoken for the person.
    if action.get("stakes") in HIGH_STAKES and mandate.get("high_stakes_confirm"):
        if not action.get("confirmed"):
            reasons.append(f"high_stakes_confirm_required:{action['stakes']}")
    if action.get("recording") and not (
            mandate.get("recording") and action.get("recording_consent")):
        reasons.append("recording_consent_missing")
    if action.get("train_on_voice") and not mandate.get("train_on_voice"):
        reasons.append("train_on_voice_not_in_mandate")
    # Honest tier: never claim a quality tier beyond measured evidence.
    claimed = action.get("claimed_tier")
    if claimed:
        pair = f"{action.get('source_language')}->{action.get('target_language')}"
        if mandate.get("quality_tier_evidence", {}).get(pair) != claimed:
            reasons.append(f"quality_claim_beyond_evidence:{pair}")
    # Free-first: estimated spend must fit the person's own cap.
    est = action.get("est_usd")
    if est is None:
        est = info["usd_per_min"]  # unknown price cannot pass a zero cap
    if est is None or est > mandate.get("max_usd_per_session", 0.0):
        reasons.append("cost_cap_exceeded_or_price_unknown")
    return {"allow": not reasons, "reasons": reasons,
            "provider_status": info["status"], "provider_note": info["note"],
            "on_code_switch": mandate.get("code_switch"),
            "dual_captions": mandate.get("dual_captions", True)}


def honest_session(*, minutes=None, lag_s=None, erasures=None,
                   dropped_s=None, usd_spent=None) -> dict:
    """Unknown stays unknown (None). No latency/quality claim is allowed
    from unmeasured data; a silent drop is reported, never averaged away."""
    measured = all(v is not None for v in (minutes, lag_s, erasures, dropped_s))
    return {"minutes": minutes, "lag_s": lag_s, "caption_erasures": erasures,
            "dropped_s": dropped_s, "usd_spent": usd_spent,
            "claim_allowed": measured,
            "note": "unknown is reported as unknown, never estimated"}


def receipt(prev_hash: str, mandate: dict, action: dict, decision: dict) -> dict:
    """Hash-chained record of a translation decision (no audio, no text)."""
    body = {"prev": prev_hash, "schema": SCHEMA, "ts": int(time.time()),
            "speaker_language": mandate.get("speaker_language"),
            "target_language": action.get("target_language"),
            "provider": action.get("provider"), "allow": decision.get("allow"),
            "reasons": decision.get("reasons", [])}
    body["hash"] = hashlib.sha256(
        json.dumps(body, ensure_ascii=False, sort_keys=True).encode()).hexdigest()
    return body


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
        raise ValueError(f"unknown schema: {data.get('schema')!r}")
    return data
