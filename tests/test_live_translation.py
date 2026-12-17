from pathlib import Path
import importlib.util
import sys

ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location(
    "live_translation", ROOT / "languages/live_translation.py")
lt = importlib.util.module_from_spec(SPEC)
sys.modules["live_translation"] = lt
SPEC.loader.exec_module(lt)

P = lt.ParticipantProfile


def test_same_language_is_passthrough_with_captions():
    d = lt.route(P("a", speak="he"), P("b", hear="he"))
    assert d.mode == lt.MODE_PASSTHROUGH
    assert d.captions is True
    assert d.estimated_cost_usd_per_minute == 0.0


def test_hebrew_output_never_routes_to_openai():
    # Hebrew is not among OpenAI's 13 output languages.
    d = lt.route(P("a", speak="en"), P("b", hear="he"))
    assert d.provider_id != "openai-gpt-realtime-translate"
    assert d.captions is True
    assert d.truth_state == lt.PLANNED_NOT_LIVE


def test_english_output_picks_cheapest_priced_s2st():
    d = lt.route(P("a", speak="he"), P("b", hear="en"))
    assert d.mode == lt.MODE_S2ST
    assert d.provider_id == "openai-gpt-realtime-translate"
    assert d.estimated_cost_usd_per_minute == 0.034
    assert d.latency_budget_ms == 800


def test_voice_preservation_requires_consent_and_never_for_child():
    no_consent = lt.route(P("a", speak="he"), P("b", hear="en"))
    assert no_consent.voice_preservation is False
    consent = lt.route(
        P("a", speak="he", voice_preservation_consent=True), P("b", hear="en"))
    assert consent.voice_preservation is True
    child = lt.route(
        P("a", speak="he", voice_preservation_consent=True, is_child=True),
        P("b", hear="en"))
    assert child.voice_preservation is False


def test_high_latency_is_store_and_forward_captions_first():
    d = lt.route(P("a", speak="he"), P("b", hear="en"), network="high_latency")
    assert d.mode == lt.MODE_STORE_FORWARD
    assert d.captions is True


def test_glossary_forces_cascade():
    d = lt.route(P("a", speak="he"), P("b", hear="en"), glossary_required=True)
    assert d.mode == lt.MODE_CASCADE


def test_auto_language_uses_detection():
    d = lt.route(P("a", speak="auto"), P("b", hear="en"),
                 detected_language="ar")
    assert d.source_language == "ar"


def test_channel_cost_estimate_is_honest_estimate():
    out = lt.channel_cost_estimate(
        [P("a", speak="he", hear="he"), P("b", speak="en", hear="en")],
        minutes=60)
    assert out["truth_state"] == lt.PLANNED_NOT_LIVE
    assert out["estimated_total_usd"] is not None
