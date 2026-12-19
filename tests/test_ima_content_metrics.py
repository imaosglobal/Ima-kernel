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
