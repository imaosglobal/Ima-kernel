import importlib.util
import pathlib

spec = importlib.util.spec_from_file_location(
    "ima_content_metrics",
    pathlib.Path(__file__).parent.parent / "tools" / "ima-content-metrics.py")
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)


def test_samples_cover_four_languages():
    langs = [s[0] for s in mod.SAMPLES]
    assert langs == ["he", "en", "ar", "es"]


def test_pages_are_public_paths():
    assert all(p.startswith("/") for p in mod.PAGES)
    assert "/embed/ima-embed.js" in mod.PAGES


def test_rate_limited_is_distinct():
    assert issubclass(mod.RateLimited, RuntimeError)


def test_summarize_brain_separates_transport_from_language():
    brain = [
        {"answered": True, "language_match": True},
        {"answered": True, "language_match": True},
        {"answered": True, "language_match": True},
        {"answered": False, "language_match": None,
         "error": "Remote end closed connection without response"},
    ]
    s = mod.summarize_brain(brain)
    assert s["brain_answered"] == "3/4"
    assert s["brain_language_match"] == "3/4"  # legacy continuity
    assert s["brain_language_match_answered"] == "3/3"


def test_summarize_brain_none_answered_is_unknown_not_zero():
    s = mod.summarize_brain([{"answered": False, "language_match": None}])
    assert s["brain_answered"] == "0/1"
    assert s["brain_language_match_answered"] is None
