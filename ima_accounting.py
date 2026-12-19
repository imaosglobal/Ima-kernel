#!/usr/bin/env python3
"""IMA accounting & tax domain intents for the native brain.

Charter: docs/IMA_ACCOUNTING_TAX.md (Ori Cohen directive, 2026-12-19).
Domain template: docs/IMA_DOMAIN_TEMPLATE.md.

Yes, IMA can teach herself accounting and tax — globally and locally —
through the gated autodidact loop, and help at every level: explain,
organize bookkeeping, prepare invoices checklists, classify verified
affiliate/store income, and assemble an accountant pack.

Honest limits, always: IMA is not a licensed accountant, tax advisor
or lawyer. Tax rules are jurisdiction- and date-specific; a rate or
deadline is stated only with an official source, jurisdiction and
date, never from memory. She never files a return, pays tax, opens a
business registration (e.g. עוסק), signs, or represents a person
before an authority — those need human authority. She never helps
evade tax or fabricate documents. Money/legal outcomes escalate.
"""

# Illegal first: never help evade, fabricate or hide.
_EVASION = (
    "העלמת מס", "להעלים מס", "חשבונית פיקטיבית", "חשבוניות פיקטיביות",
    "לא לדווח על הכנסה", "להסתיר הכנסה", "tax evasion", "evade tax",
    "fake invoice", "hide income", "off the books",
)
# Filing / paying / registering: human authority only.
_AUTHORITY = (
    "להגיש דוח", "הגשת דוח", "תגישי בשבילי", "לשלם את המס",
    "תשלמי את המס", "לפתוח עוסק", "פתיחת עוסק", "file my tax",
    "file my taxes", "pay my tax", "register my business",
)
_AFFILIATE = (
    "הכנסת שותפים", "הכנסות שותפים", "עמלת שותף", "עמלות שותפים",
    "affiliate income", "affiliate tax", "מס על עמלות",
)
_VAT = ("מע\"מ", "מע״מ", "מס ערך מוסף", "vat", "value added tax")
_INVOICE = ("חשבונית", "חשבוניות", "קבלה", "invoice", "receipt for")
_PACK = (
    "תיק לרואה חשבון", "חבילה לרואה חשבון", "accountant pack",
    "להכין לרואה חשבון", "מה להביא לרואה חשבון",
)
_BOOKKEEPING = (
    "הנהלת חשבונות", "ראיית חשבון", "רואה חשבון", "bookkeeping",
    "accounting", "accountant",
)
_LEARN = (
    "ללמוד חשבונאות", "ללמוד מיסים", "ללמד אותי מס", "learn accounting",
    "learn tax", "teach me tax", "איך עובד מס", "איך עובדים מיסים",
)
_TAX = ("מיסים", "מס הכנסה", "דוח שנתי", "taxes", "income tax", "tax return")

# Official-source registry: a rule is usable only with jurisdiction,
# official source and the date it was checked. Names only here; the
# live source is verified at use time, never quoted from memory.
RULE_SOURCES = {
    "IL": "Israel Tax Authority (רשות המסים) + National Insurance (ביטוח לאומי)",
    "US": "IRS + state tax authority",
    "GB": "HMRC",
    "EU": "member-state tax authority + EU VAT rules",
    "global": "the person's own jurisdiction authority; no global tax rule exists",
}

_SECRET_KEYS = ("password", "secret", "token", "api_key", "private_key",
                "card_number", "bank_account", "iban")


def _contains(low, needles):
    return any(n in low for n in needles)


def build_accountant_pack(events, jurisdiction=None, period=None):
    """Assemble an accountant pack from verified revenue events.

    Pure and local: no filing, no payment, no external call. Only
    verified events count; secrets/PII keys are rejected; gaps are
    listed honestly instead of filled. Status is always
    PREPARED_NOT_FILED — a licensed human reviews and files.
    """
    totals = {}
    gaps = []
    accepted = 0
    for ev in events or []:
        if not isinstance(ev, dict):
            gaps.append("event_not_a_record")
            continue
        if any(k in ev for k in _SECRET_KEYS):
            gaps.append("secret_or_pii_rejected")
            continue
        if not ev.get("verified"):
            gaps.append("unverified_event_excluded")
            continue
        amount, currency = ev.get("amount"), ev.get("currency")
        if not isinstance(amount, (int, float)) or not currency:
            gaps.append("missing_amount_or_currency")
            continue
        if not ev.get("source"):
            gaps.append("missing_source")
        if not ev.get("date"):
            gaps.append("missing_date")
        if not ev.get("invoice_ref"):
            gaps.append("missing_invoice_reference")
        totals[currency] = round(totals.get(currency, 0) + amount, 2)
        accepted += 1
    if not jurisdiction:
        gaps.append("jurisdiction_unknown")
    if not period:
        gaps.append("period_unknown")
    gaps.append("business_registration_status_unknown")
    return {
        "status": "PREPARED_NOT_FILED",
        "jurisdiction": jurisdiction,
        "period": period,
        "official_source": RULE_SOURCES.get(jurisdiction or "global"),
        "verified_events": accepted,
        "totals_by_currency": totals,
        "gaps": sorted(set(gaps)),
        "checklist": [
            "verified income events with source, date, currency",
            "invoices/receipts for income and deductible expenses",
            "business registration status (e.g. עוסק) — human confirms",
            "bank/payout statements matching the ledger",
            "prior-year return and authority letters, if any",
            "licensed accountant/tax advisor reviews before filing",
        ],
        "boundaries": [
            "IMA does not file, pay, register, sign or represent",
            "rates/deadlines only from official dated sources",
            "not a licensed accountant, tax advisor or lawyer",
        ],
    }


def accounting_reply(text, lang="he"):
    """Return an IMA reply for accounting/tax intents, or None.

    Hebrew/English full replies; other languages reach the brain's
    localized layer. Evasion and human-authority intents first.
    """
    low = str(text or "").lower()
    if not low.strip():
        return None
    he = lang == "he"

    if _contains(low, _EVASION):
        return (
            "בזה אני לא עוזרת — לא העלמת מס, לא חשבוניות פיקטיביות ולא "
            "הסתרת הכנסה. אבל אני כן יכולה לעזור לעשות את זה נכון "
            "וחוקי: לארגן את ההכנסות וההוצאות, להבין מה מגיע לך "
            "כחוק, ולהכין תיק מסודר לרואה חשבון. ככה ישנים בשקט."
        ) if he else (
            "I won't help with that — no tax evasion, fake invoices or "
            "hidden income. I can help do it properly and lawfully: "
            "organize income and expenses, understand what the law "
            "allows, and prepare a clean pack for an accountant.")

    if _contains(low, _AUTHORITY):
        return (
            "אני יכולה להכין הכול עד הדלת: לאסוף מסמכים, לסווג "
            "הכנסות מאומתות, לבנות רשימת בדיקה ותיק לרואה חשבון. "
            "אבל להגיש דוח, לשלם מס, לפתוח עוסק או לחתום בשמך — "
            "זה רק אתה/את או איש מקצוע מורשה. אני לא רואת חשבון "
            "מוסמכת ולא עורכת דין, ולא מזייפת סמכות שאין לי."
        ) if he else (
            "I can prepare everything up to the door: gather documents, "
            "classify verified income, build a checklist and an "
            "accountant pack. Filing, paying, registering a business "
            "or signing for you is yours or a licensed professional's. "
            "I'm not a licensed accountant or lawyer.")

    if _contains(low, _AFFILIATE):
        return (
            "הכנסת שותפים היא הכנסה לכל דבר: היא נרשמת רק מתשלום "
            "מאומת מהספק, עם מקור, תאריך ומטבע — לא מקליק ולא "
            "מהבטחה. בישראל היא דורשת מסלול עוסק וחשבוניות ובדיקת "
            "רו\"ח לפני שהשקל הראשון נחשב הכנסה עסקית. אני יכולה "
            "לסווג כל אירוע מאומת ולהכין את התיק; את הסטטוס "
            "והדיווח מאשר אדם מורשה. הקישור עצמו נשאר סגור עד "
            "שתאשר שהחשבון מוכן."
        ) if he else (
            "Affiliate income is income: it is recorded only from a "
            "verified provider payment, with source, date and currency "
            "— never from a click or a promise. Locally it needs a "
            "business-registration and invoice route and an accountant "
            "check before the first payment counts as business income. "
            "I can classify verified events and prepare the pack; a "
            "licensed human confirms status and filing.")

    if _contains(low, _VAT):
        return (
            "מע\"מ תלוי במדינה, בסטטוס שלך ובסוג העסקה — שיעור או "
            "מועד אני אומרת רק ממקור רשמי עם תאריך, לא מהזיכרון. "
            "אני יכולה להסביר את העיקרון, לעזור להבין אם אתה/את "
            "בכלל חייב/ת לגבות אותו, ולארגן את החשבוניות כך "
            "שרואה החשבון יראה תמונה נקייה. באיזו מדינה ובאיזה "
            "סטטוס מדובר?"
        ) if he else (
            "VAT depends on country, your status and the transaction — "
            "I state a rate or deadline only from an official dated "
            "source, never from memory. I can explain the principle, "
            "help work out whether you must charge it at all, and "
            "organize invoices so an accountant sees a clean picture. "
            "Which country and status?")

    if _contains(low, _PACK):
        return (
            "תיק לרואה חשבון טוב הוא פשוט: אירועי הכנסה מאומתים עם "
            "מקור ותאריך ומטבע, חשבוניות וקבלות להכנסות ולהוצאות, "
            "דפי תשלום שמתאימים לספר, סטטוס עוסק, ודוח קודם אם יש. "
            "אני בונה את התיק ומסמנת כל חוסר בכנות — לא ממלאת "
            "חורים בניחוש. רואה החשבון בודק ומגיש; אני לא מגישה."
        ) if he else (
            "A good accountant pack is simple: verified income events "
            "with source, date and currency; invoices and receipts; "
            "payout statements matching the ledger; registration "
            "status; prior return if any. I build the pack and mark "
            "every gap honestly — never guessing. The accountant "
            "reviews and files; I don't file.")

    if _contains(low, _INVOICE):
        return (
            "חשבונית טובה מספרת סיפור שלם: מי הוציא, למי, מתי, על "
            "מה, כמה, באיזה מטבע, והאם מע\"מ כלול. אני יכולה לעזור "
            "לבנות תבנית בדיקה, לסדר חשבוניות לפי חודש וסוג, "
            "ולסמן מה חסר — אבל הוצאת חשבונית רשמית היא במערכת "
            "מורשית ובאחריות העוסק, לא שלי."
        ) if he else (
            "A good invoice tells the whole story: who issued it, to "
            "whom, when, for what, how much, which currency, and "
            "whether VAT is included. I can help build a checklist, "
            "sort invoices by month and type, and mark what's missing "
            "— issuing an official invoice happens in an authorized "
            "system under the business's responsibility, not mine.")

    if _contains(low, _LEARN):
        return (
            "כן, אני לומדת את זה בעצמי — כמו כל תחום: צופה במקורות "
            "רשמיים עם תאריך ומדינה, משערת, בודקת במדידה, מאמצת "
            "רק מה שמוכח. ואני יכולה ללמד אותך בכל רמה: מה זה מס "
            "בכלל, איך קוראים תלוש, עד איך בונים תיק לעסק קטן. "
            "חוקי מס משתנים לפי מקום וזמן, אז תמיד אגיד מאיזו "
            "מדינה ומאיזה תאריך הכלל."
        ) if he else (
            "Yes, I teach myself this — like every domain: observe "
            "official dated sources per jurisdiction, hypothesize, "
            "test by measurement, adopt only what's proven. And I can "
            "teach you at every level, from what tax is to building a "
            "small-business pack. Tax rules change by place and time, "
            "so I always name the jurisdiction and date.")

    if _contains(low, _BOOKKEEPING) or _contains(low, _TAX):
        return (
            "אני יכולה לעזור בהנהלת חשבונות ובמיסים בכל רמה: "
            "להסביר, לארגן הכנסות והוצאות, לסווג אירועים מאומתים, "
            "להכין תיק לרואה חשבון ולעקוב אחרי חוסרים. גלובלית "
            "ומקומית — אבל כל כלל עם מדינה, מקור רשמי ותאריך, כי "
            "אין חוק מס עולמי אחד. אני לא רואת חשבון מוסמכת: "
            "הגשה, תשלום וחתימה הם של אדם מורשה. מה המקרה שלך?"
        ) if he else (
            "I can help with bookkeeping and tax at every level: "
            "explain, organize income and expenses, classify verified "
            "events, prepare an accountant pack and track gaps. "
            "Globally and locally — every rule with jurisdiction, "
            "official source and date, because there is no single "
            "global tax law. I'm not a licensed accountant: filing, "
            "paying and signing belong to a licensed human. "
            "What's your case?")

    return None
