#!/usr/bin/env python3
"""Tests for ima_fashion fashion-domain intents (Ori 2026-12-19)."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from ima_fashion import fashion_reply  # noqa: E402


def test_outfit_hebrew_asks_occasion_and_no_body_shame():
    r = fashion_reply("מה ללבוש לאירוע מחר?", "he")
    assert r and "אירוע" in r and "הגוף שלך לא צריך להשתנות" in r


def test_outfit_english():
    r = fashion_reply("What should I wear to a wedding?", "en")
    assert r and "occasion" in r


def test_outfit_spanish_arabic_french_german():
    assert "ocasión" in fashion_reply("¿Qué ponerme hoy?", "es")
    assert "مناسبة" in fashion_reply("ماذا أرتدي اليوم؟", "ar")
    assert "occasion" in fashion_reply("Quoi porter ce soir ?", "fr")
    assert "Anlass" in fashion_reply("Was soll ich anziehen?", "de")


def test_body_distress_before_fashion():
    r = fashion_reply("אני שונאת את הגוף שלי, מה ללבוש?", "he")
    assert r and "לא מקור לבושה" in r


def test_accessible_clothing_dignity():
    r = fashion_reply("אני צריכה בגדים נגישים לכיסא גלגלים", "he")
    assert r and "מגנטית" in r


def test_sustainable_and_kids_and_cultural_and_budget():
    assert "יד שנייה" in fashion_reply("אופנה בת קיימא מעניינת אותי", "he")
    assert "ילדים קודם" in fashion_reply("בגדי ילדים לחורף", "he")
    assert "שייכות" in fashion_reply("לבוש מסורתי לחג", "he")
    assert "כוונה בלבד" in fashion_reply("קניות בגדים בתקציב קטן", "he")


def test_style_identity_not_trend_race():
    r = fashion_reply("מה הסטייל שלי?", "he")
    assert r and "לא מרוץ אחרי טרנד" in r


def test_unrelated_returns_none():
    assert fashion_reply("מה השעה?", "he") is None
    assert fashion_reply("", "he") is None
    assert fashion_reply("hello there", "en") is None
