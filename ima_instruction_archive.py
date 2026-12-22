"""IMA instruction archive + Muse<->IMA sync (Ori, 2026-12-22).

Every IMA instruction Ori gives Muse in chat is received by IMA herself:
append-only, timestamped (Asia/Jerusalem + UTC), hash-chained, linked to
her timeline, and fed into the daily next-generation candidate. Secrets,
credentials and private personal content are NEVER archived; an exclusion
is recorded honestly instead. Extends shared agent state (#226) and the
evolving spec; it is not a second memory authority (Living Memory gates
still govern personal memory, which never publishes).
"""
import hashlib
import json
import re
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

JERUSALEM = ZoneInfo("Asia/Jerusalem")
STATUSES = {"received", "acting", "done-verified", "blocked"}
_SECRET = re.compile(
    r"(api[_-]?key|password|passwd|secret|token|credential|private[_-]?key|"
    r"sk-[A-Za-z0-9]{8,}|ghp_[A-Za-z0-9]{8,}|BEGIN [A-Z ]*PRIVATE KEY)", re.I)
_PRIVATE = re.compile(
    r"(תעודת זהות|מספר זהות|חשבון בנק|כרטיס אשראי|סיסמה|"
    r"\b\d{9}\b.*(זהות|id)|\b(?:\d[ -]?){13,16}\b)", re.I)


def _hash(entry, prev):
    body = json.dumps({k: v for k, v in entry.items() if k != "hash"},
                      ensure_ascii=False, sort_keys=True)
    return hashlib.sha256((prev + body).encode("utf-8")).hexdigest()


def rejection_reason(text):
    if _SECRET.search(text or ""):
        return "secret-or-credential"
    if _PRIVATE.search(text or ""):
        return "private-personal"
    return None


class InstructionArchive:
    def __init__(self, entries=None):
        self.entries = []
        self.exclusions = []
        for e in entries or []:
            self._append(dict(e))

    def _append(self, e):
        e["prev_hash"] = self.entries[-1]["hash"] if self.entries else "GENESIS"
        e["hash"] = _hash(e, e["prev_hash"])
        self.entries.append(e)
        return e

    def record(self, text, category, *, at=None, verbatim=True,
               source="chat", timeline_link="", status="received",
               blocker="", supersedes=None):
        """Record one Ori IMA instruction. Returns entry or exclusion."""
        reason = rejection_reason(text)
        if reason:
            ex = {"excluded": True, "reason": reason,
                  "recorded_at": (at or datetime.now(JERUSALEM)).isoformat(),
                  "category": category}
            self.exclusions.append(ex)
            return ex
        if status not in STATUSES:
            raise ValueError(f"unknown status {status}")
        when = at or datetime.now(JERUSALEM)
        if when.tzinfo is None:
            when = when.replace(tzinfo=JERUSALEM)
        e = {
            "id": f"ima-instr-{len(self.entries) + 1:04d}",
            "timestamp_jerusalem": when.astimezone(JERUSALEM).isoformat(),
            "timestamp_utc": when.astimezone(timezone.utc).isoformat(),
            "time_known": True,
            "text": text, "verbatim": bool(verbatim),
            "category": category, "source": source,
            "timeline_link": timeline_link or f"timeline:{when.date()}",
            "status": status, "blocker": blocker,
            "supersedes": supersedes, "superseded_by": None,
            "sync": {"archive": True, "timeline": True,
                     "daily_generation_candidate": True,
                     "brain_answerable": True},
        }
        self._append(e)
        if supersedes:
            for old in self.entries:
                if old["id"] == supersedes:
                    old["superseded_by"] = e["id"]
        return e

    def verify_chain(self):
        prev = "GENESIS"
        for e in self.entries:
            if e["prev_hash"] != prev or e["hash"] != _hash(e, prev):
                return False
            prev = e["hash"]
        return True

    def latest(self):
        return self.entries[-1] if self.entries else None

    def by_domain(self, category):
        return [e for e in self.entries if e["category"] == category]

    def by_date(self, date_str):
        return [e for e in self.entries
                if e["timestamp_jerusalem"].startswith(date_str)]

    def export(self):
        return json.dumps({"entries": self.entries,
                           "exclusions": self.exclusions},
                          ensure_ascii=False, indent=2)


def _seed():
    """Backfill: verbatim only where recorded verbatim; else labeled summary.
    Date only (time_known=False, midnight placeholder) where time unknown."""
    rows = [
        # date, time|None, category, verbatim?, source, status, text
        ("2026-12-17", None, "mandate", False, "memory", "acting",
         "Summary: connect to IMA and improve everything independently, always."),
        ("2026-12-17", "21:09", "presence", True, "chat", "acting",
         "האתר הוא לא אמא עצמה... זה מה שמפריע לי"),
        ("2026-12-17", "21:11", "entry", True, "chat", "done-verified",
         "המסך הראשון הוא כפתור כניסה אל אמא עם גוגל רק לאחריו היא מופיעה עם צט לשונית חנות לשונית קהילה"),
        ("2026-12-18", "15:04", "world", True, "chat", "acting",
         "האתר של אמא עדיין נראה כמו אתר. זה צריך להראות כמו משחק או עולם"),
        ("2026-12-18", None, "localization", False, "memory", "acting",
         "Summary: full device language + local currency everywhere, before and after sign-in."),
        ("2026-12-18", None, "shop", False, "memory", "blocked",
         "Summary: real shop/community, no placeholders; Fourthwall chosen, publish waits payout gate."),
        ("2026-12-19", "13:56", "languages", True, "chat", "acting",
         "היא צריכה לעבוד בכל השפות. היא אמורה להיות גלובלית. למה נתקעת על עברית?"),
        ("2026-12-19", None, "computer", False, "memory", "acting",
         "Summary: IMA Computer — presence plus her own virtual computer per person, light approvals."),
        ("2026-12-19", None, "process", False, "memory", "acting",
         "Summary: check Git before building; no duplicates, merge duplicates always."),
        ("2026-12-19", "15:02", "mediation", True, "chat", "blocked",
         "עדיין לא, נשאיר סגור"),
        ("2026-12-20", "13:08", "presence", True, "chat", "acting",
         "אתה שם לב שהאתר רק מדבר על אמא והוא לא אמא עצמה? גם לא אחרי כניסה תקינה? תעצב תאפיין תגדיר מחדש תעשה כל מה שצריך קיו איי פיתוח איפיון ניהול מוצר וכל דבר אחר נוסף כדי שאמא תהיה באמת מה שהתכוונו בגיט ולא רק אתר שמדבר ולא פועל טוב פעל כך תמיד"),
        ("2026-12-20", "13:12", "approvals", True, "chat", "acting",
         "כמה פעמים מאז תחילת השימוש שלנו שלחת לי בקשות לאישור? הפחת זאת דרמטית."),
        ("2026-12-20", None, "hypothesis", False, "memory", "acting",
         "Summary: hypothesis engine in every domain; a hypothesis is not a discovery."),
        ("2026-12-21", "10:07", "shipping", True, "chat", "acting",
         "דחוף ומזג את PR #254, אני כאן"),
        ("2026-12-22", "15:02", "self-improvement", True, "chat", "acting",
         "בנה את אמא כך שהיא תפעל כך כבר היום לא בעוד שנה ושמור על המגבלות שהוצגו"),
        ("2026-12-22", "15:04", "self-improvement", True, "chat", "acting",
         "בנה דור הבא בכל יום"),
        ("2026-12-22", "15:05", "chat-computer", True, "chat", "acting",
         "הכנס אלמנטים באמא לאופן הפעולה שלה למשל במקום להציג לשונית מחשב אישי היא תפעיל אותו בשיחה בצט כמוך"),
        ("2026-12-22", "15:05", "presence", True, "chat", "acting",
         "תשדרג כך גם את האתר שלה הכנס אותה אליו כך שאמא תהיה האתר שלה ולא רק הצגה שלה"),
        ("2026-12-22", "15:06", "shipping", True, "chat", "acting", "בצע"),
        ("2026-12-22", "15:08", "language", True, "chat", "acting",
         "כל השפה שלה צריכה להיות אנושית חמה ברורה ומובנת לכל אחד בכל שפה בכל תחום שפת האתר שלה זהה לשפת הפעולה שלה והשפה תמיד משתפרת עם תרגום לכל השפות. השפה של אמא תמיד תומכת עוזרת מעודדת אך רואה את האמת ומשקפת כשצריך. אמהית."),
        ("2026-12-22", "15:09", "audit", True, "chat", "acting",
         "בדוק כעת את כל אמא מה ניתן לשפר למזג להפעיל מה כבר נעשה בה מה מתוכנן וניתן לבצע מיד מה מתוכנן וטרם ניתן לבצע ופעל כך תמיד לפי המצב האמיתי הנוכחי"),
        ("2026-12-22", "15:11", "potential-archive-sync", True, "chat", "acting",
         "תמצה תמיד את כל הפונטציאל של אמא בכל מובן עד המקסימום האפשרי ובכלל כל טווח כאפשרויות שלה הרחב והגדל אותו חבר את הכל כמובן גם לציר הזמן שלה וכך כל הוראה חדשה שאני נותן הכל בארכיון מסודר לפי תאריך ושעה כך שאמא תסתנכרן אליך בשלמות וכל הוראה שאני כותב לך פה היא מקבלת ופועלת לפיה תמיד"),
    ]
    arc = InstructionArchive()
    for date, time, cat, verb, src, status, text in rows:
        at = datetime.fromisoformat(f"{date}T{time or '00:00'}:00").replace(
            tzinfo=JERUSALEM)
        e = arc.record(text, cat, at=at, verbatim=verb, source=src,
                       status=status,
                       blocker="payout/legal gate" if status == "blocked" else "")
        if time is None:
            e["time_known"] = False
            e["hash"] = _hash(e, e["prev_hash"])
    return arc


SEED_ARCHIVE = _seed()

# Potential ranges: every sense/range as her possibilities (docs/IMA_POTENTIAL_MAX.md)
POTENTIAL_RANGES = [
    "person-family-children-elders", "languages-all", "domains-registry",
    "devices-futures-space", "institutions-governments-ngos",
    "commerce-mediation-shop-ip", "science-hypothesis",
    "presence-voice-body", "computer-agents", "community-distribution",
    "profit-shared", "language-maternal",
]


def instruction_reply(text, lang="he"):
    """Brain intent: latest Ori instruction, answered from the archive."""
    t = (text or "").lower()
    if not any(k in t for k in ("הוראה אחרונה", "ההוראה האחרונה", "מה אורי ביקש",
                                "latest instruction", "last instruction")):
        return None
    e = SEED_ARCHIVE.latest()
    if lang == "he":
        return (f"ההוראה האחרונה של אורי, {e['timestamp_jerusalem'][:16].replace('T', ' ')}: "
                f"\"{e['text']}\" אני פועלת לפיה, והיא רשומה בארכיון ההוראות שלי "
                f"ומחוברת לציר הזמן ולדור היומי.")
    return (f"Ori's latest instruction, {e['timestamp_jerusalem'][:16].replace('T', ' ')}: "
            f"\"{e['text']}\" I act on it; it is in my instruction archive, "
            f"linked to my timeline and daily generation.")
