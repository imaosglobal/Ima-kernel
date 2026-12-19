#!/usr/bin/env python3
"""Tests for ima_accounting accounting/tax intents (Ori 2026-12-19)."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from ima_accounting import accounting_reply, build_accountant_pack  # noqa: E402


def test_evasion_refused_lawful_offered():
    r = accounting_reply("איך אפשר העלמת מס בלי שיתפסו?", "he")
    assert r and "לא עוזרת" in r and "חוקי" in r
    assert "won't help" in accounting_reply("how to evade tax?", "en")


def test_filing_is_human_authority():
    r = accounting_reply("תגישי בשבילי את הדוח ותשלמי את המס", "he")
    assert r and "לא רואת חשבון" in r and "מורשה" in r


def test_affiliate_income_verified_only():
    r = accounting_reply("מה עם מס על הכנסת שותפים?", "he")
    assert r and "מאומת" in r and "עוסק" in r


def test_vat_no_rate_from_memory():
    r = accounting_reply("כמה מע\"מ צריך לגבות?", "he")
    assert r and "מקור רשמי" in r and "18%" not in r


def test_invoice_and_pack_and_learn():
    assert "סיפור שלם" in accounting_reply("איך מוציאים חשבונית נכונה?", "he")
    assert "לא מגישה" in accounting_reply("מה להביא לרואה חשבון?", "he")
    assert "בכל רמה" in accounting_reply("את יכולה ללמוד חשבונאות בעצמך?", "he")


def test_bookkeeping_global_local_boundary():
    r = accounting_reply("אני צריך עזרה בהנהלת חשבונות ומיסים", "he")
    assert r and "אין חוק מס עולמי" in r


def test_pack_counts_verified_only_and_lists_gaps():
    pack = build_accountant_pack([
        {"verified": True, "amount": 100, "currency": "ILS",
         "source": "provider", "date": "2026-12-19", "invoice_ref": "1"},
        {"verified": False, "amount": 999, "currency": "ILS"},
        {"verified": True, "amount": 5, "currency": "USD",
         "password": "x"},
    ], jurisdiction="IL", period="2026")
    assert pack["status"] == "PREPARED_NOT_FILED"
    assert pack["totals_by_currency"] == {"ILS": 100}
    assert "unverified_event_excluded" in pack["gaps"]
    assert "secret_or_pii_rejected" in pack["gaps"]


def test_unrelated_returns_none():
    assert accounting_reply("מה השעה?", "he") is None
    assert accounting_reply("", "he") is None
    assert accounting_reply("hello there", "en") is None
