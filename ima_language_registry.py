#!/usr/bin/env python3
"""IMA all-languages registry — toward every language, honestly tiered.

Ori, 2026-12-19: "25 languages out of how many? Why not all?"
Answer in numbers: Ethnologue 29th ed. (2026) counts 7,170 living
languages; ISO 639-3 lists 7,021 living individual languages; Unicode
CLDR 49 has full-UI (Modern) data for ~100 languages. Most of the
~7,170 are primarily oral, many endangered, few hundred have a large
written/digital corpus. So "all" is a direction with honest tiers,
not a claim:

  full    — complete UI pack + native core replies (25 today)
  partial — registered, prioritized by speakers, detection/script and
            fallback routing ready; UI/brain pack not yet complete
  planned — every other ISO 639-3 living language: any device locale
            is accepted and resolved through a fallback chain, never
            rejected and never silently forced to Hebrew.

No language is refused at the door. Depth grows language by language,
measured, in speaker order, with community consent for oral/endangered
languages — learning a people's language is done with them, not on them.
"""
from __future__ import annotations

import re

WORLD = {
    "living_languages_ethnologue_2026": 7170,
    "living_individual_iso639_3": 7021,
    "cldr_modern_full_ui_languages": 100,
    "cldr_languages_any_level": 185,
    "note": "counts differ by definition; ~45% endangered; only a few "
            "hundred have substantial written/digital corpora",
}

FULL = ["he", "en", "ar", "es", "fr", "de", "pt", "it", "ru", "zh",
        "ja", "ko", "hi", "nl", "pl", "uk", "tr", "fa", "ur", "bn",
        "ta", "th", "vi", "id", "sw"]

# Next tier, roughly by total speakers (millions, rounded, Ethnologue-
# scale estimates for prioritization only — not a census claim).
# code: (english name, speakers_m, script, rtl)
PARTIAL = {
    "pa": ("Punjabi", 125, "Guru", False), "mr": ("Marathi", 99, "Deva", False),
    "te": ("Telugu", 96, "Telu", False), "gu": ("Gujarati", 62, "Gujr", False),
    "kn": ("Kannada", 59, "Knda", False), "ml": ("Malayalam", 38, "Mlym", False),
    "or": ("Odia", 38, "Orya", False), "as": ("Assamese", 25, "Beng", False),
    "my": ("Burmese", 43, "Mymr", False), "km": ("Khmer", 18, "Khmr", False),
    "si": ("Sinhala", 17, "Sinh", False), "ne": ("Nepali", 30, "Deva", False),
    "ps": ("Pashto", 50, "Arab", True), "ku": ("Kurdish", 30, "Latn", False),
    "ckb": ("Central Kurdish", 8, "Arab", True), "sd": ("Sindhi", 27, "Arab", True),
    "am": ("Amharic", 57, "Ethi", False), "ha": ("Hausa", 94, "Latn", False),
    "yo": ("Yoruba", 50, "Latn", False), "ig": ("Igbo", 45, "Latn", False),
    "zu": ("Zulu", 28, "Latn", False), "xh": ("Xhosa", 19, "Latn", False),
    "so": ("Somali", 24, "Latn", False), "mg": ("Malagasy", 32, "Latn", False),
    "af": ("Afrikaans", 20, "Latn", False), "el": ("Greek", 13, "Grek", False),
    "cs": ("Czech", 13, "Latn", False), "sk": ("Slovak", 6, "Latn", False),
    "hu": ("Hungarian", 13, "Latn", False), "ro": ("Romanian", 24, "Latn", False),
    "bg": ("Bulgarian", 8, "Cyrl", False), "sr": ("Serbian", 9, "Cyrl", False),
    "hr": ("Croatian", 6, "Latn", False), "bs": ("Bosnian", 3, "Latn", False),
    "sl": ("Slovenian", 2, "Latn", False), "mk": ("Macedonian", 2, "Cyrl", False),
    "sq": ("Albanian", 8, "Latn", False), "lt": ("Lithuanian", 3, "Latn", False),
    "lv": ("Latvian", 2, "Latn", False), "et": ("Estonian", 1, "Latn", False),
    "fi": ("Finnish", 6, "Latn", False), "sv": ("Swedish", 10, "Latn", False),
    "da": ("Danish", 6, "Latn", False), "no": ("Norwegian", 5, "Latn", False),
    "ca": ("Catalan", 10, "Latn", False), "eu": ("Basque", 1, "Latn", False),
    "gl": ("Galician", 2, "Latn", False), "ga": ("Irish", 2, "Latn", False),
    "cy": ("Welsh", 1, "Latn", False), "ka": ("Georgian", 4, "Geor", False),
    "hy": ("Armenian", 7, "Armn", False), "az": ("Azerbaijani", 24, "Latn", False),
    "kk": ("Kazakh", 14, "Cyrl", False), "uz": ("Uzbek", 35, "Latn", False),
    "tg": ("Tajik", 8, "Cyrl", False), "tk": ("Turkmen", 7, "Latn", False),
    "mn": ("Mongolian", 6, "Cyrl", False), "bo": ("Tibetan", 6, "Tibt", False),
    "ug": ("Uyghur", 11, "Arab", True), "ti": ("Tigrinya", 10, "Ethi", False),
    "lo": ("Lao", 30, "Laoo", False), "ms": ("Malay", 33, "Latn", False),
    "fil": ("Filipino", 87, "Latn", False), "jv": ("Javanese", 68, "Latn", False),
    "su": ("Sundanese", 32, "Latn", False), "ceb": ("Cebuano", 22, "Latn", False),
    "ht": ("Haitian Creole", 12, "Latn", False), "qu": ("Quechua", 7, "Latn", False),
    "gn": ("Guarani", 6, "Latn", False), "ay": ("Aymara", 3, "Latn", False),
    "mi": ("Maori", 1, "Latn", False), "haw": ("Hawaiian", 0, "Latn", False),
    "yi": ("Yiddish", 1, "Hebr", True), "la": ("Latin", 0, "Latn", False),
    "eo": ("Esperanto", 2, "Latn", False), "sa": ("Sanskrit", 0, "Deva", False),
    "dv": ("Dhivehi", 0, "Thaa", True), "dz": ("Dzongkha", 1, "Tibt", False),
    "rw": ("Kinyarwanda", 14, "Latn", False), "sn": ("Shona", 15, "Latn", False),
    "st": ("Sesotho", 14, "Latn", False), "ny": ("Chichewa", 14, "Latn", False),
    "ak": ("Akan", 11, "Latn", False), "wo": ("Wolof", 12, "Latn", False),
    "bm": ("Bambara", 14, "Latn", False), "ff": ("Fulah", 29, "Latn", False),
}

# Related-language bridge for fallback (mutual intelligibility / shared
# written standard), used only until the person's own pack is full.
BRIDGE = {"ckb": "ku", "fil": "id", "ms": "id", "jv": "id", "su": "id",
          "ceb": "fil", "bs": "hr", "mk": "bg", "tg": "fa", "dv": "ar",
          "yi": "he", "as": "bn", "or": "bn", "sd": "ur", "ps": "fa",
          "ug": "tr", "az": "tr", "kk": "tr", "uz": "tr", "tk": "tr"}

_SCRIPT_RANGES = [
    (r"[\u0590-\u05FF]", "Hebr"), (r"[\u0600-\u06FF\u0750-\u077F]", "Arab"),
    (r"[\u0400-\u04FF]", "Cyrl"), (r"[\u0370-\u03FF]", "Grek"),
    (r"[\u0900-\u097F]", "Deva"), (r"[\u0980-\u09FF]", "Beng"),
    (r"[\u0A00-\u0A7F]", "Guru"), (r"[\u0A80-\u0AFF]", "Gujr"),
    (r"[\u0B00-\u0B7F]", "Orya"), (r"[\u0B80-\u0BFF]", "Taml"),
    (r"[\u0C00-\u0C7F]", "Telu"), (r"[\u0C80-\u0CFF]", "Knda"),
    (r"[\u0D00-\u0D7F]", "Mlym"), (r"[\u0D80-\u0DFF]", "Sinh"),
    (r"[\u0E00-\u0E7F]", "Thai"), (r"[\u0E80-\u0EFF]", "Laoo"),
    (r"[\u0F00-\u0FFF]", "Tibt"), (r"[\u1000-\u109F]", "Mymr"),
    (r"[\u10A0-\u10FF]", "Geor"), (r"[\u1100-\u11FF\uAC00-\uD7AF]", "Hang"),
    (r"[\u1200-\u137F]", "Ethi"), (r"[\u1780-\u17FF]", "Khmr"),
    (r"[\u1800-\u18AF]", "Mong"), (r"[\u3040-\u30FF]", "Jpan"),
    (r"[\u4E00-\u9FFF]", "Hans"), (r"[\u0530-\u058F]", "Armn"),
    (r"[\u0780-\u07BF]", "Thaa"),
]
_SCRIPT_LANGS = {}
for _c, (_n, _s, _script, _r) in PARTIAL.items():
    _SCRIPT_LANGS.setdefault(_script, []).append(_c)


def normalize_locale(tag):
    """Accept ANY device locale (BCP-47-ish); never reject a person."""
    t = str(tag or "").strip().replace("_", "-").lower()
    if not t:
        return {"tag": "en", "language": "en", "script": None, "region": None}
    parts = t.split("-")
    lang = parts[0]
    script = next((p.title() for p in parts[1:] if len(p) == 4 and p.isalpha()), None)
    region = next((p.upper() for p in parts[1:]
                   if (len(p) == 2 and p.isalpha()) or (len(p) == 3 and p.isdigit())), None)
    return {"tag": t, "language": lang, "script": script, "region": region}


def coverage_status(code):
    lang = normalize_locale(code)["language"]
    if lang in FULL:
        return "full"
    if lang in PARTIAL:
        return "partial"
    return "planned"  # registered direction: ISO 639-3 living language


def fallback_chain(tag):
    """exact -> bridge -> English. Hebrew only if the person chose it."""
    lang = normalize_locale(tag)["language"]
    chain = [lang]
    if lang in BRIDGE:
        chain.append(BRIDGE[lang])
    for cand in chain:
        if cand in FULL:
            return chain[:chain.index(cand) + 1]
    chain.append("en")
    return chain


def resolve_ui_language(tag):
    for cand in fallback_chain(tag):
        if cand in FULL:
            return cand
    return "en"


def detect_script(text):
    t = str(text or "")
    for pattern, script in _SCRIPT_RANGES:
        if re.search(pattern, t):
            return script
    return "Latn" if re.search(r"[A-Za-z]", t) else None


def script_candidates(text):
    script = detect_script(text)
    return {"script": script, "candidates": _SCRIPT_LANGS.get(script, [])}


def translation_route(source, target):
    """Free-first routing; paid helpers never silently enabled."""
    s, t = coverage_status(source), coverage_status(target)
    if s == "full" and t == "full":
        return {"route": "ima-native", "cost": 0,
                "note": "native core + on-device speech where available"}
    if "planned" in (s, t):
        return {"route": "bridge+honest", "cost": 0,
                "note": "answer via bridge language, say plainly the "
                        "person's language pack is still growing, "
                        "invite teaching with consent"}
    return {"route": "partial-pack", "cost": 0,
            "note": "core phrases native, depth via bridge until full"}


def response_scaffold(tag):
    """What IMA can honestly do today for this person's language."""
    lang = normalize_locale(tag)["language"]
    status = coverage_status(lang)
    return {"language": lang, "status": status,
            "ui_language": resolve_ui_language(lang),
            "chain": fallback_chain(lang),
            "rtl": PARTIAL.get(lang, (None, None, None, lang in
                                     {"he", "ar", "fa", "ur"}))[3],
            "promise": ("full pack" if status == "full" else
                        "registered and prioritized; depth growing" if
                        status == "partial" else
                        "accepted, bridged honestly, on the road to full")}


def completeness_metrics():
    full, partial = len(FULL), len(PARTIAL)
    total = WORLD["living_languages_ethnologue_2026"]
    return {"living_languages": total, "full": full, "partial": partial,
            "planned": total - full - partial,
            "full_pct": round(100 * full / total, 2),
            "registered_pct": round(100 * (full + partial) / total, 2),
            "next_by_speakers": [c for c, _ in sorted(
                PARTIAL.items(), key=lambda kv: -kv[1][1])[:10]],
            "honest": "25 full of ~7,170 is a beginning, not 'all "
                      "languages done'; every locale is accepted today"}
