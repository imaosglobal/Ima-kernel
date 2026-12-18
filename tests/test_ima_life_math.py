"""Tests for ima_life_math intents (Ori directive 2026-12-18)."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from ima_life_math import life_math_reply


def test_meaning_hebrew_honest_no_proven_purpose():
    r = life_math_reply("מה משמעות החיים? למה באנו לפה?", "he")
    assert r and "אין הוכחה" in r and "פריחה" in r


def test_meaning_english():
    r = life_math_reply("What is the meaning of life?", "en")
    assert r and "no proof" in r and "flourishing" in r


def test_drake_uncertainty_range():
    r = life_math_reply("מה ההסתברות לחיים מחוץ לכדור הארץ? משוואת דרייק", "he")
    assert r and "דרייק" in r and "טווח" in r


def test_drake_english():
    r = life_math_reply("Explain the Drake equation", "en")
    assert r and "Drake" in r and "range" in r


def test_personal_algorithm_consent_no_surveillance():
    r = life_math_reply("בני לי אלגוריתם אישי", "he")
    assert r and "בהסכמתך" in r and "בלי מעקב" in r


def test_personal_algorithm_english():
    r = life_math_reply("Build my personal algorithm", "en")
    assert r and "consent" in r and "no tracking" in r


def test_interstellar_light_delay():
    r = life_math_reply("איך מחברים חיים בין כוכבים?", "he")
    assert r and "4.2" in r and "SETI" in r


def test_interstellar_english():
    r = life_math_reply("How do we connect life between stars?", "en")
    assert r and "Proxima" in r and "light" in r


def test_unrelated_returns_none():
    assert life_math_reply("מה השעה?", "he") is None
    assert life_math_reply("", "he") is None
    assert life_math_reply(None, "en") is None
