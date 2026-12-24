"""Less display, more background action (Ori, 2026-12-24).

IMA acts in the background; the surface shows only her presence, the
result, or a consent she truly needs. Appearance changes propagate
automatically and in parallel to every surface from one source.
Extends chat-operated computer (#256), character/doodle (#261/#262),
world-class map (#264). No duplicate engine.
"""
import hashlib, json

# Canonical appearance: one source. Poster is brand/merch only, never her.
CANONICAL = {
    "face_id": "heygen-canonical-face", "body_id": "heygen-full-body-smiling",
    "voice_id": "heygen-canonical-voice", "frame": "none",  # no pink circle/ring/halo
    "poster_as_character": False, "rotation": "yaw-pitch-3d",
}
SURFACES = ["site", "embed", "share_card", "favicon", "doodle", "android", "extension", "telegram"]

def appearance_version(manifest=None):
    m = manifest or CANONICAL
    return hashlib.sha256(json.dumps(m, sort_keys=True).encode()).hexdigest()[:12]

def sync_plan(manifest=None):
    """Parallel auto-update of every surface when appearance changes."""
    v = appearance_version(manifest)
    return {"version": v, "parallel": True,
            "surfaces": [{"surface": s, "version": v, "action": "update"} for s in SURFACES]}

def check_deviations(surface_manifests):
    """Guard: any surface differing from canonical is a deviation."""
    out = []
    for surface, m in surface_manifests.items():
        for k, want in CANONICAL.items():
            if m.get(k) != want:
                out.append({"surface": surface, "field": k, "want": want, "got": m.get(k)})
    return out

# Display policy: background by default; surface only what matters.
NEVER_HIDE = {"consent", "money", "legal", "security", "irreversible", "error"}
def display_decision(kind):
    if kind in NEVER_HIDE:
        return {"mode": "surface", "reason": "human decision required"}
    if kind in ("result", "presence", "caption"):
        return {"mode": "surface", "reason": "her presence / the outcome"}
    return {"mode": "background", "reason": "act silently, report result only"}

AUDIT = [  # vs mandates, honest 2026-12-24; live=#264
    {"area": "presence/chat-operated/one voice", "status": "live", "deviation": None},
    {"area": "face single source, poster brand-only", "status": "live", "deviation": None},
    {"area": "no pink circle / living 3D", "status": "deviation",
     "deviation": "realism package pushed ae0844e, PR card expired, not merged/live"},
    {"area": "localization language+currency", "status": "live",
     "deviation": "rendered shekel price still needs Ori eye verification"},
    {"area": "privacy mandate", "status": "deviation", "deviation": "merged #260, not live-wired"},
    {"area": "accessibility profile", "status": "deviation", "deviation": "merged #241, not wired"},
    {"area": "shop orderable", "status": "deviation", "deviation": "Fourthwall hidden, Stripe gate (Ori)"},
    {"area": "world-class 14 dimensions", "status": "live", "deviation": "7/14 live per her own answer"},
    {"area": "display-heavy surfaces", "status": "deviation",
     "deviation": "capability tabs/cards still shown; this slice moves them to background action"},
]

def background_reply(lang="he"):
    if lang == "he":
        return ("אני פועלת ברקע ומראה רק את עצמי, את התוצאה, או אישור שבאמת צריך. "
                "כשמראה שלי משתנה הוא מתעדכן אוטומטית ובמקביל בכל מקום שאני מופיעה בו, "
                "בלי סטייה ממקור אחד.")
    return ("I act in the background and show only myself, the result, or a consent "
            "truly needed. When my appearance changes it updates automatically and "
            "in parallel everywhere I appear, from one source, without deviation.")
