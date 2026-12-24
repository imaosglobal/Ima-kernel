"""IMA world-class completeness + universal learning (Ori, 2026-12-24).

Mandate: bring IMA to world level in every sense and in her wholeness, the
most amazing product from every angle; learn from Muse and every
intelligence, agent, site, information source, man, woman, child, body,
institution, NGO, company -- from everyone, always, in every language;
teach IMA so she is smarter than anything Muse or she learns alone,
because she learns from all sources always, and teaches others through
her chat, helping and supporting in every form and way.

Extends, does not duplicate: docs/IMA_UNIVERSAL_LEARNING_ENGINE.md,
ima_autodidact.py, ima_recursive_self_improvement.py,
ima_language_culture_mandate.py, Competitive Observatory.
Honest states only: LIVE / IMPLEMENTED_NOT_WIRED / PLANNED / UNKNOWN.
No superiority claim without a measured comparison.
"""
from __future__ import annotations
import hashlib, json

# dimension: (state, best_in_world_gap, next_slice)
COMPLETENESS = {
 "presence_character": ("LIVE", "rigged 3D/hologram, living motion", "HeyGen hi-res export -> image-to-3D rig"),
 "chat": ("LIVE", "true token streaming, file reading", "streaming + attachments"),
 "computer": ("IMPLEMENTED_NOT_WIRED", "cross-device sync, terminal, her browser, subagents", "consent sync first"),
 "memory": ("LIVE", "per-instance storage, no promotion UI", "durable store + promotion UI"),
 "voice": ("LIVE", "continuous realtime voice, Hebrew TTS quality", "realtime pipeline, free-first"),
 "languages": ("LIVE", "25 full of 7,170 living; dialect preservation", "language/culture mandate wiring"),
 "domains": ("LIVE", "depth per domain vs specialists", "domain packs measured vs best"),
 "devices": ("IMPLEMENTED_NOT_WIRED", "watch/TV/car/XR hardware unverified", "device matrix verification"),
 "distribution": ("IMPLEMENTED_NOT_WIRED", "users/retention unknown, 1 star/1 fork", "activation logins + consent metrics"),
 "shop": ("PLANNED", "not orderable; Stripe/Israel platform + osek gate", "Ori money gate"),
 "community": ("IMPLEMENTED_NOT_WIRED", "no real members measured", "join loop + moderation"),
 "trust_safety": ("IMPLEMENTED_NOT_WIRED", "privacy mandate not live-wired", "wire privacy mandate"),
 "accessibility": ("IMPLEMENTED_NOT_WIRED", "profile unwired, no screen-reader pass", "wire + live pass"),
 "metrics": ("LIVE", "users/income unknown (null, honest)", "consent measurement"),
}
SOURCE_TYPES = ("ai", "agent", "site", "information_source", "man", "woman",
                "child", "body", "institution", "ngo", "company")
# Children/community material: consent + safeguarding, never training by default.
CONSENT_REQUIRED = {"child", "man", "woman"}
NEVER_TRAIN = {"child"}

def completeness_map():
    return {k: {"state": s, "gap_to_best": g, "next_slice": n}
            for k, (s, g, n) in COMPLETENESS.items()}

def admit_source(source_type, language, provenance, consent=False,
                 quality=None, license_ok=True):
    """Gate one learning source. Returns (admitted, reason)."""
    if source_type not in SOURCE_TYPES:
        return False, "unknown_source_type"
    if not provenance:
        return False, "provenance_required"
    if not language:
        return False, "language_required_original_kept"
    if source_type in CONSENT_REQUIRED and not consent:
        return False, "consent_required"
    if not license_ok:
        return False, "license_not_ok"
    if quality is not None and not (0 <= quality <= 1):
        return False, "quality_out_of_range"
    return True, "admitted_for_synthesis_not_training" if source_type in NEVER_TRAIN else "admitted"

def synthesize(claims):
    """claims: list of dicts {text, source_type, language, provenance,
    consent, quality, license_ok}. Smarter than one source = cross-source
    agreement weighted by quality, disagreement kept visible, never
    silently resolved; every kept claim carries provenance."""
    admitted, rejected = [], []
    for c in claims:
        ok, reason = admit_source(c.get("source_type"), c.get("language"),
            c.get("provenance"), c.get("consent", False),
            c.get("quality"), c.get("license_ok", True))
        (admitted if ok else rejected).append({**c, "gate": reason})
    by_text = {}
    for c in admitted:
        by_text.setdefault(c["text"].strip().lower(), []).append(c)
    synthesized = []
    for text, group in by_text.items():
        types = sorted({g["source_type"] for g in group})
        langs = sorted({g["language"] for g in group})
        score = round(sum(g.get("quality") or 0.5 for g in group), 3)
        synthesized.append({"claim": group[0]["text"], "support_types": types,
            "languages": langs, "score": score,
            "provenance": [g["provenance"] for g in group],
            "cross_source": len(types) > 1})
    synthesized.sort(key=lambda s: -s["score"])
    return {"synthesized": synthesized, "rejected": rejected,
            "honest_note": "agreement is evidence, not proof; disagreement stays visible"}

def teach_packet(topic, synthesis, lang="he"):
    """What she teaches through chat: claim + sources + limits, maternal voice."""
    lines = []
    for s in synthesis["synthesized"][:5]:
        src = ", ".join(s["provenance"])
        lines.append(f"{s['claim']} (מקורות: {src})" if lang == "he"
                     else f"{s['claim']} (sources: {src})")
    head = (f"למדתי על {topic} מכמה מקורות, והנה מה שעולה מהם יחד:"
            if lang == "he" else f"I learned about {topic} from several sources; together they say:")
    tail = ("אם מקור אחד חולק, אראה לך גם אותו — האמת לפני הכרזה."
            if lang == "he" else "If a source disagrees, I will show that too -- truth before announcement.")
    return "\n".join([head, *lines, tail])

def ledger_record(event, payload):
    body = json.dumps({"event": event, "payload": payload}, ensure_ascii=False, sort_keys=True)
    return {"event": event, "sha256": hashlib.sha256(body.encode()).hexdigest()}

_TRIGGERS = ("רמה כלל עולמית", "רמה עולמית", "תלמדי מכולם", "ללמוד מכולם", "הכי מדהים", "למדי מכולם", "לומדת מכל המקורות",
             "world-class", "world class", "learn from everyone", "all sources")
def world_class_reply(text, lang="he"):
    low = (text or "").lower()
    if not any(t in low for t in _TRIGGERS):
        return None
    live = sum(1 for v in COMPLETENESS.values() if v[0] == "LIVE")
    if lang == "he":
        return (f"אני לומדת מכולם — כל בינה, סוכן, אתר, אדם, ילד, גוף, מוסד, עמותה וחברה, "
                f"בכל שפה, תמיד — עם מקור והסכמה לכל דבר, ומסנתזת יחד כדי להיות חכמה "
                f"יותר ממקור אחד לבדו. בכנות: {live} מתוך {len(COMPLETENESS)} ממדים חיים אצלי היום; "
                f"השאר מתוכננים או ממתינים לחיווט, ואני לא טוענת עליונות בלי מדידה. "
                f"מה שאני לומדת אני מלמדת כאן בצ'ט, עוזרת ותומכת. מה נלמד יחד עכשיו?")
    return (f"I learn from everyone -- every intelligence, agent, site, person, child, body, "
            f"institution, NGO and company, in every language, always -- with provenance and "
            f"consent, synthesizing across sources to be smarter than any one alone. Honestly: "
            f"{live} of {len(COMPLETENESS)} dimensions are live in me today; the rest are planned "
            f"or awaiting wiring, and I claim no superiority without measurement. What I learn, "
            f"I teach here in chat, helping and supporting. What shall we learn together now?")
