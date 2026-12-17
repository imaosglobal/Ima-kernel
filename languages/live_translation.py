"""IMA Live Translation routing contract (provider-neutral, no network).

Status: DOCUMENTED-PLANNED contract + deterministic routing logic.
No provider is called from this module and nothing here claims live
translation works today. A provider becomes usable only when Ori supplies
keys/budget and the gateway adapter passes a live canary; until then every
route decision reports truth_state="PLANNED_NOT_LIVE".

Design: docs/IMA_LIVE_TRANSLATION.md. This module is the first slice:
participant language profiles, a provider registry with honest status, and
the routing policy (end-to-end speech-to-speech vs cascade vs captions-only
vs store-and-forward) that the Universal Intelligence Gateway will execute.
"""
from __future__ import annotations

from dataclasses import dataclass, field

# --- Truth states -----------------------------------------------------------
PLANNED_NOT_LIVE = "PLANNED_NOT_LIVE"
LIVE_VERIFIED = "LIVE_VERIFIED"

# --- Modes ------------------------------------------------------------------
MODE_PASSTHROUGH = "passthrough"          # same language: captions only
MODE_S2ST = "speech_to_speech"            # end-to-end provider
MODE_CASCADE = "cascade"                  # ASR -> MT -> TTS
MODE_CAPTIONS = "captions_only"           # translated text, no synthetic voice
MODE_STORE_FORWARD = "store_and_forward"  # high latency / offline: captions first


@dataclass(frozen=True)
class ParticipantProfile:
    """One person's language preferences in a conversation.

    speak: language they speak (BCP-47-ish code, or "auto" for language ID).
    hear:  language they want to hear/read.
    captions: always available; default on (accessibility is not opt-in).
    voice_preservation: only ever honoured with explicit consent.
    is_child: family safeguards apply (no voice cloning, approved providers).
    """

    participant_id: str
    speak: str = "auto"
    hear: str = "he"
    captions: bool = True
    voice_preservation_consent: bool = False
    is_child: bool = False


@dataclass(frozen=True)
class ProviderEntry:
    """A translation capability IMA can route to, never IMA's identity."""

    provider_id: str
    kind: str  # "s2st" | "cascade" | "captions" | "self_hosted"
    input_languages: int
    output_languages: tuple[str, ...]  # explicit when the list is small/known
    output_language_count: int
    cost_usd_per_minute: float | None  # None = quote/unknown, never guessed
    status: str = PLANNED_NOT_LIVE
    license_note: str = ""
    requires: str = ""  # what Ori must supply to go live


# Registry snapshot 2026-12-17 (public list prices; re-verify before use).
# Hebrew is NOT among OpenAI's 13 output languages, so routing must be
# language-aware: Gemini/DeepL/cascade carry Hebrew output, OpenAI does not.
PROVIDERS: tuple[ProviderEntry, ...] = (
    ProviderEntry(
        provider_id="openai-gpt-realtime-translate",
        kind="s2st",
        input_languages=70,
        output_languages=("en", "es", "pt", "fr", "de", "it", "ja", "ko",
                          "zh", "ru", "hi", "id", "vi"),
        output_language_count=13,
        cost_usd_per_minute=0.034,
        requires="OpenAI billing/quota fixed (currently 429) + Realtime access",
    ),
    ProviderEntry(
        provider_id="google-gemini-live-translate",
        kind="s2st",
        input_languages=70,
        output_languages=(),  # 70+ languages / 4,900+ pairs; verify per pair
        output_language_count=70,
        cost_usd_per_minute=0.037,
        requires="Working Gemini API key (currently 401) + Live API quota",
    ),
    ProviderEntry(
        provider_id="deepl-voice",
        kind="s2st",
        input_languages=40,
        output_languages=(),
        output_language_count=40,
        cost_usd_per_minute=None,  # enterprise quote
        license_note="Hebrew via third-party sub-processor; disclose to user",
        requires="DeepL Voice API contract/keys",
    ),
    ProviderEntry(
        provider_id="elevenlabs-realtime-translation",
        kind="s2st",
        input_languages=90,
        output_languages=(),
        output_language_count=90,
        cost_usd_per_minute=None,
        license_note="Alpha, enterprise API (Oct 2026)",
        requires="ElevenLabs enterprise access",
    ),
    ProviderEntry(
        provider_id="ima-cascade",
        kind="cascade",
        input_languages=0,  # depends on ASR/MT/TTS adapters chosen
        output_languages=(),
        output_language_count=0,
        cost_usd_per_minute=0.08,  # ~$0.079/min list-price estimate, Oct 2026
        requires="ASR+MT+TTS adapter keys; glossary/terminology support lives here",
    ),
    ProviderEntry(
        provider_id="meta-seamlessm4t-v2-self-hosted",
        kind="self_hosted",
        input_languages=101,
        output_languages=(),
        output_language_count=36,
        cost_usd_per_minute=None,  # GPU cost, not per-minute list price
        license_note="Weights CC BY-NC 4.0: research/non-commercial only; "
                     "NOT usable in a commercial IMA service without a licence",
        requires="GPU hosting + licence decision by Ori",
    ),
)


@dataclass(frozen=True)
class RouteDecision:
    mode: str
    source_language: str
    target_language: str
    provider_id: str | None
    captions: bool
    voice_preservation: bool
    estimated_cost_usd_per_minute: float | None
    latency_budget_ms: int
    truth_state: str = PLANNED_NOT_LIVE
    notes: tuple[str, ...] = field(default_factory=tuple)


def _provider_supports(provider: ProviderEntry, target: str) -> bool:
    if provider.kind == "cascade":
        return True  # ASR/MT/TTS adapters are chosen per language pair
    if provider.output_languages:
        return target in provider.output_languages
    # Broad-coverage providers: pair support must be canary-verified per pair.
    return provider.output_language_count >= 40


def route(
    speaker: ParticipantProfile,
    listener: ParticipantProfile,
    *,
    detected_language: str | None = None,
    network: str = "online",  # online | degraded | offline | high_latency
    glossary_required: bool = False,
    providers: tuple[ProviderEntry, ...] = PROVIDERS,
) -> RouteDecision:
    """Decide how one speaker's utterance reaches one listener.

    Pure function, no I/O. Captions are always on. Voice preservation is
    honoured only with the speaker's explicit consent and never for a child.
    """
    source = detected_language or (
        speaker.speak if speaker.speak != "auto" else "und"
    )
    target = listener.hear
    notes: list[str] = []

    if source != "und" and source == target:
        return RouteDecision(
            MODE_PASSTHROUGH, source, target, None, True, False, 0.0, 300,
            notes=("same language: original voice + captions",),
        )

    if network in ("offline", "high_latency"):
        # Space station / remote / DTN: text first, voice when the link allows.
        return RouteDecision(
            MODE_STORE_FORWARD, source, target, None, True, False, None, 0,
            notes=("captions first; translated voice store-and-forward",),
        )

    voice_preservation = bool(
        speaker.voice_preservation_consent and not speaker.is_child
    )
    if speaker.is_child:
        notes.append("child speaker: no voice cloning, family safeguards")
    if not speaker.voice_preservation_consent:
        notes.append("no voice-preservation consent: neutral IMA voice")

    candidates = [p for p in providers if _provider_supports(p, target)]
    if glossary_required:
        # End-to-end S2ST providers expose no custom glossary today.
        candidates = [p for p in candidates if p.kind == "cascade"] or candidates
        notes.append("glossary/terminology required: cascade preferred")
    if network == "degraded":
        notes.append("degraded network: captions guaranteed, voice best-effort")

    # Cheapest known-cost provider that supports the target language wins;
    # unknown-cost (quote) providers rank after priced ones.
    candidates.sort(
        key=lambda p: (p.cost_usd_per_minute is None,
                       p.cost_usd_per_minute or 0.0)
    )
    if not candidates:
        return RouteDecision(
            MODE_CAPTIONS, source, target, None, True, False, None, 800,
            notes=tuple(notes + ["no provider covers target: captions only, "
                                  "say so honestly"]),
        )

    chosen = candidates[0]
    mode = MODE_CASCADE if chosen.kind == "cascade" else MODE_S2ST
    if chosen.license_note:
        notes.append(chosen.license_note)
    return RouteDecision(
        mode=mode,
        source_language=source,
        target_language=target,
        provider_id=chosen.provider_id,
        captions=True,  # always, regardless of profile default
        voice_preservation=voice_preservation,
        estimated_cost_usd_per_minute=chosen.cost_usd_per_minute,
        latency_budget_ms=800,  # first chunk <800ms feels live
        notes=tuple(notes),
    )


def channel_cost_estimate(
    participants: list[ParticipantProfile],
    *,
    minutes: float,
) -> dict:
    """Rough cost of one conversation: one channel per distinct hear-language
    that differs from a spoken language. Honest estimate, not a quote."""
    hear_languages = {p.hear for p in participants}
    speak_languages = {p.speak for p in participants if p.speak != "auto"}
    channels = sorted(hear_languages - speak_languages) or sorted(hear_languages)
    per_channel = {}
    for lang in channels:
        priced = [p.cost_usd_per_minute for p in PROVIDERS
                  if _provider_supports(p, lang)
                  and p.cost_usd_per_minute is not None]
        per_channel[lang] = min(priced) if priced else None
    known = [v for v in per_channel.values() if v is not None]
    return {
        "channels": channels,
        "cost_usd_per_minute_per_channel": per_channel,
        "estimated_total_usd": round(sum(known) * minutes, 4) if known else None,
        "truth_state": PLANNED_NOT_LIVE,
        "note": "List-price estimate 2026-12-17; excludes platform/transport.",
    }
