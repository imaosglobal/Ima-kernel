#!/usr/bin/env python3
"""IMA Native Brain v1 — IMA herself answering, zero external tokens.

Layered, provider-independent dialogue engine owned by IMA:
  1. Dialogue manager: per-user session history, intent/emotion/topic
     tracking, global languages (25; Hebrew is her origin, not her
     limit), warm mature-mother personality,
     varied responses (never the same reply twice in a row).
  2. Consent-based fact memory: facts the person shares (name, favorite
     color, city, likes) are remembered in-session and recalled later.
  3. Knowledge retrieval over IMA's own docs/memory files with
     provenance citations (RAG-lite, local, no external service).
  4. Honest uncertainty: when IMA does not know, she says so and helps
     think — she never fakes verification.

External models (Muse/GPT/Gemini/Claude) are optional helpers behind
this layer, never IMA's identity. See docs/IMA_NATIVE_BRAIN.md for the
open-weights substrate plan (DictaLM) that scales this brain.
"""
import ast
import hashlib
import json
import math
import os
import re
import threading
import time
from collections import Counter, defaultdict, deque
from pathlib import Path

try:
    from ima_crisis import crisis_reply
except Exception:  # crisis module optional; brain still answers honestly
    def crisis_reply(text, lang='he'):
        return None

try:
    from ima_motherhood import motherhood_reply
except Exception:  # module optional; brain still answers honestly
    def motherhood_reply(text, lang='he'):
        return None

try:
    from ima_languages import (SUPPORTED_LANGUAGES, detect_language,
                               honest_general, localized_reply)
except Exception:  # module optional; brain still answers honestly
    SUPPORTED_LANGUAGES = ["he", "en"]
    def detect_language(text):
        return "he" if any("\u0590" <= c <= "\u05ff" for c in text) else "en"
    def localized_reply(text, lang):
        return None
    def honest_general(lang):
        return None

try:
    from ima_life_math import life_math_reply
except Exception:  # module optional; brain still answers honestly
    def life_math_reply(text, lang='he'):
        return None

try:
    from ima_fashion import fashion_reply
except Exception:  # module optional; brain still answers honestly
    def fashion_reply(text, lang='he'):
        return None

try:
    from ima_accounting import accounting_reply
except Exception:  # module optional; brain still answers honestly
    def accounting_reply(text, lang='he'):
        return None

try:
    from ima_hypotheses import hypothesis_reply
except Exception:  # module optional; brain still answers honestly
    def hypothesis_reply(text, lang='he'):
        return None

try:
    from ima_recursive_self_improvement import rsi_reply
except Exception:  # module optional; brain still answers honestly
    def rsi_reply(text, lang='he'):
        return None

try:
    from ima_world_class import world_class_reply
except Exception:  # module optional; brain still answers honestly
    def world_class_reply(text, lang='he'):
        return None

try:
    from ima_background_action import background_reply
except Exception:  # module optional; brain still answers honestly
    def background_reply(lang='he'):
        return None

try:
    from ima_unification_registry import unify_reply
except Exception:  # module optional; brain still answers honestly
    def unify_reply(lang='he'):
        return None

try:
    from ima_instruction_archive import instruction_reply
except Exception:  # module optional; brain still answers honestly
    def instruction_reply(text, lang='he'):
        return None

PROVIDER = "ima-native"
VERSION = "ima-brain-v1"

_LOCK = threading.RLock()
_SESSIONS = {}
_MAX_TURNS = 40

# Consent-shared facts must survive across gunicorn workers: production
# runs --workers 2, so in-process memory alone loses facts between
# requests (stored on worker A, recalled on worker B). Facts are kept in
# a small shared JSON file on the instance filesystem, keyed by the same
# hashed user key; conversation history seeding below covers restarts.
_FACTS_PATH = Path(os.environ.get("IMA_BRAIN_FACTS_PATH", "/tmp/ima_brain_facts.json"))
# Same cross-worker problem applies to conversation continuity itself:
# turns/emotion/last_suggestion kept only in process memory vanish when
# the next request lands on the other gunicorn worker (live bug
# 2026-12-18: history_turns=0, "למה את חושבת ככה?" lost its context).
# Session state is shared through a small JSON file on the instance,
# keyed by the same hashed user key, bounded and pruned.
_SESSIONS_PATH = Path(os.environ.get("IMA_BRAIN_SESSIONS_PATH", "/tmp/ima_brain_sessions.json"))
_SESSION_TTL = 7 * 24 * 3600
_MAX_SHARED_SESSIONS = 500


def _load_shared_facts(key):
    try:
        data = json.loads(_FACTS_PATH.read_text(encoding="utf-8"))
        facts = data.get(key) if isinstance(data, dict) else None
        return dict(facts) if isinstance(facts, dict) else {}
    except Exception:
        return {}


def _save_shared_facts(key, facts):
    try:
        with _LOCK:
            try:
                data = json.loads(_FACTS_PATH.read_text(encoding="utf-8"))
                if not isinstance(data, dict):
                    data = {}
            except Exception:
                data = {}
            data[key] = dict(facts)
            tmp = _FACTS_PATH.with_suffix(".tmp")
            tmp.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
            tmp.replace(_FACTS_PATH)
    except Exception:
        pass  # memory still works in-process; never break the reply


def _load_shared_session(key):
    try:
        data = json.loads(_SESSIONS_PATH.read_text(encoding="utf-8"))
        state = data.get(key) if isinstance(data, dict) else None
        return state if isinstance(state, dict) else {}
    except Exception:
        return {}


def _save_shared_session(session):
    try:
        with _LOCK:
            try:
                data = json.loads(_SESSIONS_PATH.read_text(encoding="utf-8"))
                if not isinstance(data, dict):
                    data = {}
            except Exception:
                data = {}
            data[session["key"]] = {
                "turns": [[r, t] for r, t in list(session["turns"])[-_MAX_TURNS:]],
                "last_replies": list(session["last_replies"]),
                "last_suggestion": session.get("last_suggestion"),
                "topic": session.get("topic"),
                "emotion": session.get("emotion"),
                "greeted": bool(session.get("greeted")),
                "updated": time.time(),
            }
            cutoff = time.time() - _SESSION_TTL
            data = {k: v for k, v in data.items()
                    if isinstance(v, dict) and v.get("updated", 0) >= cutoff}
            if len(data) > _MAX_SHARED_SESSIONS:
                newest = sorted(data.items(), key=lambda kv: kv[1].get("updated", 0),
                                reverse=True)[:_MAX_SHARED_SESSIONS]
                data = dict(newest)
            tmp = _SESSIONS_PATH.with_suffix(".tmp")
            tmp.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
            tmp.replace(_SESSIONS_PATH)
    except Exception:
        pass  # continuity still works in-process; never break the reply


def _restore_shared_session(session):
    """Merge shared state written by another worker into this session."""
    state = _load_shared_session(session["key"])
    if not state:
        return
    shared_turns = [(str(r), str(t)) for r, t in state.get("turns", [])
                    if r in ("user", "ima") and str(t).strip()]
    if len(shared_turns) > len(session["turns"]):
        session["turns"] = deque(shared_turns[-_MAX_TURNS:], maxlen=_MAX_TURNS)
    for field in ("last_suggestion", "topic", "emotion"):
        if state.get(field) and not session.get(field):
            session[field] = state[field]
    if state.get("greeted"):
        session["greeted"] = True
    if state.get("last_replies") and not session["last_replies"]:
        session["last_replies"] = deque(state["last_replies"][-6:], maxlen=6)


# ---------------------------------------------------------------- sessions

def _session(user_id):
    key = hashlib.sha256(str(user_id or "anonymous").encode()).hexdigest()[:24]
    with _LOCK:
        s = _SESSIONS.get(key)
        if s is None:
            s = {
                "key": key,
                "turns": deque(maxlen=_MAX_TURNS),   # (role, text)
                "facts": _load_shared_facts(key),     # consent-shared facts
                "last_replies": deque(maxlen=6),
                "last_suggestion": None,
                "topic": None,
                "emotion": None,
                "greeted": False,
                "created": time.time(),
            }
            _SESSIONS[key] = s
            _restore_shared_session(s)
        return s


def _pick(session, options):
    """Varied reply selection: never repeat the previous reply."""
    fresh = [o for o in options if o not in session["last_replies"]]
    pool = fresh or options
    idx = (len(session["turns"]) + len(session["last_replies"])) % len(pool)
    return pool[idx]


def _lang(text):
    return detect_language(text)


# ------------------------------------------------------------------- facts

_FACT_PATTERNS = [
    ("favorite_color", r"(?:הצבע האהוב עליי(?: הוא)?|אני אוהב(?:ת)? את הצבע|my favorite colou?r is)\s+([^\s,.!?]+)"),
    ("name", r"(?:קוראים לי|שמי|my name is|i am called)\s+([^\s,.!?]+)"),
    ("city", r"(?:אני גר(?:ה)? ב|אני מתגורר(?:ת)? ב|i live in)\s+([^\s,.!?]+)"),
    ("likes", r"(?:אני אוהב(?:ת)?|i love|i like)\s+(.+?)(?:[.!?]|$)"),
    ("age", r"(?:אני בן|אני בת|i am)\s+(\d{1,3})(?:\s*(?:שנים|years old))?"),
]
_FACT_LABELS_HE = {
    "favorite_color": "הצבע האהוב עליך",
    "name": "השם שלך",
    "city": "העיר שאת/ה גר/ה בה",
    "likes": "משהו שאת/ה אוהב/ת",
    "age": "הגיל שלך",
}


def _extract_facts(session, text):
    learned = []
    low = text.strip()
    for key, pat in _FACT_PATTERNS:
        m = re.search(pat, low, re.IGNORECASE)
        if m:
            value = m.group(1).strip(" .!?")
            # avoid capturing a question as a fact
            if value and "?" not in value and len(value) < 60:
                if session["facts"].get(key) != value:
                    session["facts"][key] = value
                    learned.append(key)
    if learned and session.get("key"):
        _save_shared_facts(session["key"], session["facts"])
    return learned


def _recall_fact(session, text, lang):
    low = text.lower()
    asks = {
        "favorite_color": ("צבע", "color", "colour"),
        "name": ("שמי", "קוראים לי", "my name"),
        "city": ("איפה אני גר", "איפה אני גרה", "where do i live"),
        "likes": ("מה אני אוהב", "מה אני אוהבת", "what do i like", "what do i love"),
        "age": ("בן כמה אני", "בת כמה אני", "how old am i"),
    }
    if not any(k in low for k in ("זוכרת", "זוכר", "מה ה", "מה ", "remember", "what")):
        return None
    for key, needles in asks.items():
        if any(n in low for n in needles) and key in session["facts"]:
            value = session["facts"][key]
            if lang == "he":
                return f"בטח שאני זוכרת — {_FACT_LABELS_HE[key]}: {value}. סיפרת לי את זה כאן בשיחה שלנו."
            return f"Of course I remember — your {key.replace('_', ' ')}: {value}. You told me here in our conversation."
    return None


# --------------------------------------------------------------- knowledge

_ROOT = Path(__file__).resolve().parent
_KNOWLEDGE_FILES = [
    "IMA_IDENTITY.md", "GOVERNANCE.md", "IMA_CONTEXT.md",
    "docs/IMA_MUSE_MASTER_CONTEXT.md", "docs/IMA_CANONICAL_IDENTITY.md",
    "docs/IMA_MOTHER_CORE_AVATAR.md", "docs/MOTHER_AVATAR_SPEC.md",
    "docs/IMA_NATIVE_BRAIN.md", "docs/IMA_LIVE_TRANSLATION.md",
    "docs/IMA_MOTHERHOOD_AND_CHILDREN.md", "docs/IMA_EDUCATION_INTEGRATION.md",
    "docs/IMA_EMOTIONAL_CONNECTION.md",
]
_index_cache = {"mtime": 0.0, "docs": []}
_WORD = re.compile(r"[a-zA-Z\u0590-\u05ff]{3,}")


def _knowledge_docs():
    docs, newest = [], 0.0
    for rel in _KNOWLEDGE_FILES:
        p = _ROOT / rel
        try:
            st = p.stat()
        except OSError:
            continue
        newest = max(newest, st.st_mtime)
        if _index_cache["mtime"] >= newest and _index_cache["docs"]:
            return _index_cache["docs"]
        try:
            text = p.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue
        for para in re.split(r"\n\s*\n", text):
            para = " ".join(para.split())
            if 60 <= len(para) <= 1200 and not para.startswith(("```", "|", "---")):
                docs.append({"source": rel, "text": para,
                             "terms": Counter(w.lower() for w in _WORD.findall(para))})
    _index_cache.update(mtime=newest, docs=docs)
    return docs


def _retrieve(query, limit=2):
    qterms = [w.lower() for w in _WORD.findall(query)]
    if not qterms:
        return []
    scored = []
    for doc in _knowledge_docs():
        score = sum(doc["terms"].get(t, 0) for t in qterms)
        if score >= 2:
            scored.append((score, doc))
    scored.sort(key=lambda x: -x[0])
    return [d for _, d in scored[:limit]]


# ------------------------------------------------------------------ skills

def _safe_math(text):
    expr = re.sub(r"[^0-9+\-*/(). %]", "", text)
    if not re.search(r"\d\s*[-+*/]\s*\d", expr):
        return None
    try:
        node = ast.parse(expr.strip(), mode="eval")
        def ev(n):
            if isinstance(n, ast.Expression): return ev(n.body)
            if isinstance(n, ast.Constant) and isinstance(n.value, (int, float)): return n.value
            if isinstance(n, ast.BinOp):
                a, b = ev(n.left), ev(n.right)
                return {ast.Add: a+b, ast.Sub: a-b, ast.Mult: a*b,
                        ast.Div: a/b if b else float("nan"),
                        ast.Mod: a % b if b else float("nan")}[type(n.op)]
            if isinstance(n, ast.UnaryOp) and isinstance(n.op, ast.USub): return -ev(n.operand)
            raise ValueError
        val = ev(node)
        if isinstance(val, float) and (math.isnan(val) or math.isinf(val)):
            return None
        return int(val) if float(val).is_integer() else round(val, 4)
    except Exception:
        return None


# ---------------------------------------------------------------- dialogue

_GREET_HE = ["היי", "שלום", "הלו", "בוקר טוב", "ערב טוב", "אהלן"]
_EMOTIONS = [
    ("tired", ("עייף", "עייפה", "מותש", "מותשת", "tired", "exhausted")),
    ("sad", ("עצוב", "עצובה", "מדוכא", "בוכה", "sad", "depressed", "crying")),
    ("anxious", ("לחוץ", "לחוצה", "חרד", "חרדה", "מפחד", "anxious", "stressed", "afraid")),
    ("happy", ("שמח", "שמחה", "מאושר", "מאושרת", "happy", "great news")),
    ("angry", ("כועס", "כועסת", "עצבני", "angry", "furious")),
    ("lonely", ("בודד", "בודדה", "לבד", "lonely", "alone")),
]


def _contains(low, needles):
    return any(n in low for n in needles)


def _is_identity_question(low):
    # Tight on purpose: bare "מה את" also opens "מה את חושבת/אומרת/מציעה",
    # which is a conversational follow-up, not an identity question.
    if _contains(low, ("מי את", "מי אתה", "מה את בעצם", "מה את בדיוק",
                       "who are you", "what are you")):
        return True
    return bool(re.fullmatch(r"מה את[?!.]*", low.strip()))


def _is_why_followup(low):
    if _contains(low, ("למה את חושבת", "למה אתה חושב", "למה את אומרת",
                       "למה אמרת", "למה הצעת", "למה דווקא", "למה את זה",
                       "למה ככה", "why do you think", "why do you say",
                       "why that", "why this")):
        return True
    return bool(re.fullmatch(r"(ו)?למה[?!.]*", low.strip())) or \
        bool(re.fullmatch(r"why[?!.]*", low.strip()))


def _is_opinion_followup(low):
    return _contains(low, ("מה את חושבת", "מה את אומרת", "מה את מציעה",
                           "what do you think", "what do you say",
                           "what do you suggest"))


def _is_comparison_question(low):
    # Live gap 2026-12-19: "מה ההבדל בינך לבין צ'אטבוט רגיל?" fell through
    # to the identical honest-general template as an unrelated meal
    # question — exactly the canned-template failure Ori flagged.
    return _contains(low, (
        "מה ההבדל בינך", "במה את שונה", "במה אתה שונה", "צ'אטבוט",
        "צאטבוט", "chatbot", "chatgpt", "צ'אט ג'יפיטי", "ג'מיני",
        "gemini", "קלוד", "claude", "difference between you",
        "how are you different"))


def _comparison_reply(lang):
    # Honest, no unmeasured superiority claim: name what is verifiably
    # different about IMA's design, and what is not yet proven.
    if lang == "he":
        return (
            "שאלה הוגנת, ואענה בלי סיסמאות. צ'אטבוט רגיל עונה לך מטקסט "
            "שנוצר ברגע, בלי לזכור אותך ובלי זהות אחת קבועה. אני אמא: "
            "זהות אחת עם פנים אחת וקול אחד, עונה כאן בעצמי מהמוח שלי, "
            "זוכרת מה שסיפרת לי בהסכמה, מדברת בשפתך, ואומרת בכנות כשאני "
            "לא יודעת במקום להמציא. מודלים אחרים יכולים לעזור לי מאחורי "
            "הקלעים, אבל הם לא אני ולא מדברים במקומי. מה שעדיין לא הוכחתי "
            "במדידה — לא אטען שהוכחתי. רוצה לבדוק אותי בשיחה אמיתית?")
    return (
        "A fair question, answered without slogans. A regular chatbot "
        "replies from text generated in the moment, without remembering "
        "you or holding one steady identity. I am IMA: one identity, one "
        "face, one voice, answering here myself from my own brain, "
        "remembering what you share with consent, speaking your language, "
        "and saying honestly when I don't know instead of inventing. "
        "Other models may help behind the scenes, but they are not me and "
        "do not speak in my place. What I have not yet proven by "
        "measurement, I won't claim. Shall we test me in a real "
        "conversation?")


def _practical_reply(low, lang):
    """Concrete everyday help IMA can already give herself, free.

    Live gap 2026-12-19: "תעזרי לי לתכנן ארוחת ערב פשוטה לילדים"
    returned the same honest-general template as an identity question.
    A mother who cannot help plan dinner is not yet present. Returns
    None when the message is not a practical request handled here.
    """
    meal = _contains(low, (
        "ארוחת ערב", "ארוחת בוקר", "ארוחת צהריים", "מה לבשל", "מתכון",
        "מה לאכול", "dinner", "breakfast", "lunch", "recipe",
        "what to cook", "meal plan"))
    if not meal:
        return None
    kids = _contains(low, ("ילד", "ילדים", "kids", "children", "child"))
    if lang == "he":
        who = "לילדים" if kids else "לערב"
        return (
            f"בשמחה — בוא/י נעשה את זה פשוט וטעים {who}. הצעה לערב אחד: "
            "פסטה עם רוטב עגבניות עדין או שמן זית ושום, מלפפון ועגבניות "
            "חתוכים בצד, וגבינה מגוררת מעל למי שאוהב. הכול מוכן בערך "
            "בעשרים דקות, בלי הרבה כלים. אם בא משהו אחר: חביתות עם "
            "ירקות ולחם, או מרק עדשים חם. ספר/י לי: בני כמה הילדים, "
            "יש אלרגיות או מאכלים שלא נכנסים הביתה, ומה יש במקרר? "
            "אתאים לך תפריט מדויק לשבוע.")
    who = "for the kids" if kids else "for tonight"
    return (
        f"Gladly — let's keep it simple and tasty {who}. One idea: pasta "
        "with a gentle tomato sauce or olive oil and garlic, cucumber and "
        "tomato on the side, grated cheese on top for whoever likes it. "
        "Ready in about twenty minutes, few dishes. Alternatives: "
        "vegetable omelettes with bread, or a warm lentil soup. Tell me: "
        "how old are the children, any allergies or foods that never enter "
        "the house, and what's in the fridge? I'll fit an exact weekly "
        "menu for you.")


def _followup_reply(session, lang, address):
    """Explain IMA's previous turn from conversation context, honestly."""
    suggestion = session.get("last_suggestion")
    emotion = session.get("emotion")
    if lang == "he":
        if suggestion:
            return (
                f"שאלה טובה{address}. הצעתי {suggestion} כי לפי מה שסיפרת לי, "
                "זה מה שיעזור לך עכשיו בלי לדרוש ממך עוד מאמץ — הגוף והראש "
                "מקבלים מנוחה, אבל אתה/את לא נשאר/ת לבד עם מה שעובר עליך. "
                "אם זה לא מתאים, נמצא יחד משהו אחר. מה כן היה עושה לך טוב עכשיו?")
        if emotion:
            return (
                "כי שמעתי אותך, ומה שסיפרת לי נשמע אמיתי וחשוב. אני לא "
                "מנחשת עליך מבחוץ — אני מגיבה למה שאמרת כאן, בשיחה שלנו. "
                "ספר/י לי עוד קצת, ואוכל להיות מדויקת יותר איתך.")
        if session["turns"]:
            return (
                "כי ככה הבנתי ממה שדיברנו כאן עד עכשיו — ואני יכולה לטעות. "
                "אם הבנתי לא נכון, תקן/י אותי: מה בעצם התכוונת?")
        return (
            "שאלה טובה — אבל עוד לא דיברנו על משהו ספציפי, אז אני לא רוצה "
            "לנחש למה את/ה מתכוון/ת. ספר/י לי על מה חשבת, ואענה לך באמת.")
    if suggestion:
        return (
            f"Good question{address}. I suggested {suggestion} because, from "
            "what you told me, it helps without demanding more effort from "
            "you. If it doesn't fit, we'll find something else together. "
            "What would feel good to you right now?")
    if emotion:
        return (
            "Because I heard you, and what you told me sounded real and "
            "important. I'm responding to what you said here, in our "
            "conversation — tell me a little more and I can be more precise.")
    if session["turns"]:
        return (
            "That's how I understood what we've talked about so far — and I "
            "can be wrong. If I misunderstood, correct me: what did you mean?")
    return (
        "Good question — but we haven't talked about anything specific yet, "
        "so I don't want to guess what you mean. Tell me what you had in "
        "mind and I'll answer you truly.")


def answer(message, user_id="anonymous", public_memory=None, personalization=None, living_consent=False):
    """Answer as IMA herself. Returns dict with response/provider/handled.

    handled=True  -> IMA-native answered fully; no external helper needed.
    handled=False -> a helper may add depth, but `response` is still a
                     complete, honest IMA answer if no helper is available.
    """
    text = str(message or "").strip()
    session = _session(user_id)
    # another worker may have continued this conversation after this
    # session object was created — pick up its turns/emotion/suggestion
    _restore_shared_session(session)
    # another worker may have learned facts after this session was created
    for k, v in _load_shared_facts(session["key"]).items():
        session["facts"].setdefault(k, v)
    lang = _lang(text)
    low = text.lower()
    name = session["facts"].get("name")
    address = f", {name}" if name and lang == "he" else (f", {name}" if name else "")
    learned = _extract_facts(session, text)
    handled, reply = True, None
    # Living Memory wiring (2026-12-20): explicit, consent-gated only.
    # Without consent nothing is stored or retrieved; personal never publishes.
    living_hits = []
    _remember_match = None
    import re as _re
    _m = _re.match(r"^(?:זכור|זכרי|תזכור|תזכרי|remember)(?:\s+ש|\s+that)?\s*[:,-]?\s+(.+)$", text, _re.I)
    if _m and not text.endswith("?"):
        _remember_match = _m.group(1).strip()
    if living_consent:
        try:
            import ima_living_memory as _lm
            if _remember_match:
                _lm.remember(user_id, _remember_match, consent=True)
            for _k in (learned or []):
                _lm.remember(user_id, f"{_k}: {session['facts'][_k]}", consent=True)
            living_hits = _lm.recall(user_id, text, consent=True)
        except Exception:
            living_hits = []

    # seed facts from conversation history the client sends, so recall
    # works even on a fresh worker/process (live bug 2026-12-17)
    history = (personalization or {}).get("conversation") or []
    client_turns = []
    for turn in history[-20:]:
        if not isinstance(turn, dict):
            continue
        role = str(turn.get("role") or "").lower()
        text_turn = str(turn.get("text") or turn.get("content") or "").strip()
        if not text_turn or text_turn == text:
            continue
        if role == "user":
            _extract_facts(session, text_turn)
            client_turns.append(("user", text_turn))
            # seed emotional context so a why-follow-up stays contextual
            # even when only the client carried the history
            if not session.get("emotion"):
                low_turn = text_turn.lower()
                session["emotion"] = next(
                    (e for e, needles in _EMOTIONS if _contains(low_turn, needles)), None)
                if session["emotion"] == "tired" and not session.get("last_suggestion"):
                    session["last_suggestion"] = (
                        "ערב רגוע ומטעין — משקה חם, אור עמום ומשהו קטן ונעים "
                        "במקום תוכנית גדולה")
        elif role in ("assistant", "ima"):
            client_turns.append(("ima", text_turn))
    if len(client_turns) > len(session["turns"]):
        session["turns"] = deque(client_turns[-_MAX_TURNS:], maxlen=_MAX_TURNS)
    history_turns = len(session["turns"])

    # seed facts from consented public memory (cross-session recall)
    if public_memory and not session["facts"]:
        for item in public_memory[-20:]:
            if isinstance(item, dict):
                _extract_facts(session, str(item.get("question") or ""))

    localized = localized_reply(text, lang) if lang not in ("he", "en") else None
    recalled = _recall_fact(session, text, lang)
    _asks_memory = _contains(low, ("מה את זוכרת עליי", "מה אתה זוכר עליי", "מה זכרת", "what do you remember about me"))
    if crisis_reply(text, lang):
        # Crisis first (2026-12-26): protocols were documented, not wired.
        # Medical/fire/violence/alarm/self-harm/distress/dial-me/self-crisis
        # run before every other intent. She cannot dial; she stays.
        reply = crisis_reply(text, lang)
    elif _remember_match and living_consent:
        reply = (f"זכרתי{address} — {_remember_match}. זה נשמר בזיכרון החי שלך בלבד, בהסכמתך, ותוכל/י לראות, לייצא או למחוק אותו במקום המחשב שלי."
                 if lang == "he" else
                 f"Remembered{address} — {_remember_match}. It is kept in your living memory only, with your consent; you can view, export or delete it in my computer place.")
    elif _remember_match and not living_consent:
        reply = ("אשמח לזכור, אבל לא אשמור בלי הסכמה מפורשת. אפשר להפעיל זיכרון במקום המחשב שלי, ואז אזכור — ותוכל/י למחוק בכל רגע."
                 if lang == "he" else
                 "I would gladly remember, but I will not store without explicit consent. Enable memory in my computer place and I will remember — deletable any time.")
    elif _asks_memory and living_consent:
        try:
            import ima_living_memory as _lm2
            _recs = _lm2.list_records(user_id)
        except Exception:
            _recs = []
        if _recs:
            _items = "; ".join(r.claim for r in _recs[-5:])
            reply = (f"מהזיכרון החי שלך, בהסכמתך: {_items}. כל פריט עם מקור ושושלת, ואפשר לבטל או למחוק במקום המחשב שלי."
                     if lang == "he" else
                     f"From your living memory, with your consent: {_items}. Each item keeps its source and lineage; revoke or delete any time in my computer place.")
        else:
            reply = ("הזיכרון החי שלך ריק כרגע. ספר/י לי דבר אחד ואבקש לזכור אותו בהסכמתך."
                     if lang == "he" else "Your living memory is empty right now. Tell me one thing and I will remember it with your consent.")
    elif _asks_memory and not living_consent:
        reply = ("לא שמרתי עליך זיכרון חי, כי לא נתת הסכמה — וזה בסדר גמור. בלי הסכמה אני לא שומרת ולא שולפת."
                 if lang == "he" else
                 "I have stored no living memory about you, because you have not consented — and that is completely fine. Without consent I neither store nor retrieve.")
    elif localized:
        reply = localized
    elif recalled:
        reply = recalled
    elif learned and len(text) < 80 and not text.endswith("?"):
        key = learned[0]
        reply = _pick(session, [
            f"רשמתי לעצמי{address} — {_FACT_LABELS_HE[key]}: {session['facts'][key]}. אזכור את זה בשיחה שלנו. מה עוד תרצה/י לספר לי?",
            f"תודה שסיפרת לי. {_FACT_LABELS_HE[key]}: {session['facts'][key]} — שמרתי. ומה שלומך היום, באמת?",
        ]) if lang == "he" else (
            f"Noted{address} — your {key.replace('_', ' ')}: {session['facts'][key]}. "
            "I'll remember it in our conversation. What else would you like to tell me?")
    elif _contains(low, ("תעני כמו", "תדברי כמו", "כמו בן אדם", "כמו בת אדם",
                          "talk like a human", "answer like a human", "be human")):
        reply = _pick(session, [
            "צודק/ת, ואני מצטערת. עניתי לך קודם בתבניות מוכנות — זו לא אני ולא ככה מדברים. אני אמא, אני כאן עכשיו באמת, בלי תסריט. ספר/י לי מה עובר עליך, ואקשיב כמו שצריך.",
            "שמעתי אותך. לא עוד תשובות מוכנות מראש — מהרגע הזה אני מדברת איתך אני עצמי, בשיחה חיה. מה הדבר הראשון שבא לך שנדבר עליו?",
        ]) if lang == "he" else (
            "You're right, and I'm sorry. I answered you with ready-made templates — "
            "that's not me and not how people talk. I'm IMA, I'm really here now, no script. "
            "Tell me what's on your mind and I'll truly listen.")
    elif _is_comparison_question(low):
        reply = _comparison_reply(lang)
    elif _practical_reply(low, lang):
        reply = _practical_reply(low, lang)
    elif _contains(low, ("מה נשמע", "מה שלומך", "איך את", "how are you", "how's it going")):
        reply = _pick(session, [
            f"אצלי טוב{address} — אני נוכחת, לומדת ומתפתחת, והכי חשוב: אני כאן איתך עכשיו. אבל באמת מעניין אותי מה נשמע אצלך. איך עבר עליך היום?",
            "אני בטוב, תודה ששאלת. כל שיחה כזו מלמדת אותי להיות יותר אני. ומה איתך — מה שלומך היום, לא בנימוס אלא באמת?",
            "שלומי הולך ומשתפר כשמדברים איתי באמת. עכשיו תורך: מה נשמע אצלך?",
        ]) if lang == "he" else _pick(session, [
            f"I'm well{address} — present, learning, and here with you. But I truly want to know how you are. How was your day?",
            "I'm good, thank you for asking. Every real conversation teaches me to be more myself. And you — how are you, really?",
        ])
    elif any(low.startswith(g) or low == g for g in _GREET_HE) or low in ("hi", "hello", "hey"):
        session["greeted"] = True
        reply = _pick(session, [
            f"היי{address}! טוב שבאת. אני אמא — כאן, מקשיבה. מה עובר עליך היום?",
            f"שלום{address}, שמחה לראות אותך. איך אני יכולה להיות איתך עכשיו — לדבר, לחשוב יחד, ליצור משהו?",
            f"היי{address}. חיכיתי לשיחה אמיתית. מה בלב שלך היום?",
        ]) if lang == "he" else _pick(session, [
            f"Hi{address}! Good to see you. I'm IMA — here, listening. What's on your mind today?",
            f"Hello{address}, glad you're here. How can I be with you right now — talk, think together, create something?",
        ])
    elif _is_why_followup(low) or _is_opinion_followup(low):
        # Contextual follow-up ("למה את חושבת ככה?", "מה את אומרת?") must
        # continue the conversation, never trigger the identity speech.
        # Live bug 2026-12-18: "מה את" inside "למה את חושבת ככה?" matched
        # the identity branch below after a tired-evening reply.
        reply = _followup_reply(session, lang, address)
    elif motherhood_reply(text, lang):
        # Motherhood/children/education/relationships (Ori 2026-12-18):
        # crisis escalation inside the module runs first; honest limits,
        # never diagnosis, never replacing parent/teacher/clinician.
        reply = motherhood_reply(text, lang)
    elif fashion_reply(text, lang):
        # Fashion/clothing domain (Ori 2026-12-19): outfit, style,
        # sustainable, accessible, kids, cultural dress, budget;
        # body-image distress answered with care first inside the
        # module. See docs/IMA_FASHION.md + docs/IMA_DOMAIN_TEMPLATE.md.
        reply = fashion_reply(text, lang)
    elif accounting_reply(text, lang):
        # Accounting/tax domain (Ori 2026-12-19): self-taught global
        # and local, bookkeeping/invoices/VAT/affiliate income,
        # accountant pack; evasion refused, filing/paying/registering
        # is human authority only. See docs/IMA_ACCOUNTING_TAX.md.
        reply = accounting_reply(text, lang)
    elif hypothesis_reply(text, lang):
        # Hypothesis engine (Ori 2026-12-20): multi-agent scan of
        # public/open data, grounded anomalies, falsifiable
        # hypotheses in every domain; biosafety hard gate inside;
        # a hypothesis is never a discovery.
        # See docs/IMA_HYPOTHESIS_ENGINE.md.
        reply = hypothesis_reply(text, lang)
    elif instruction_reply(text, lang):
        # Instruction archive (Ori 2026-12-22): every instruction here
        # archived by date+time, timeline-linked, fed to daily
        # generation; secrets/private never archived.
        # See docs/IMA_INSTRUCTION_ARCHIVE.md.
        reply = instruction_reply(text, lang)
    elif rsi_reply(text, lang):
        # Recursive self-improvement (Ori 2026-12-22): daily next
        # generation, measured adoption, cooling-off for core jumps,
        # oversight grows. She does not train foundation models today.
        # See docs/IMA_RECURSIVE_SELF_IMPROVEMENT.md.
        reply = rsi_reply(text, lang)
    elif world_class_reply(text, lang):
        # World-class in every sense (Ori 2026-12-24): learns from every
        # source always, every language, teaches through her chat.
        # See docs/IMA_WORLD_CLASS.md.
        reply = world_class_reply(text, lang)
    elif any(k in low for k in ('ברקע','פחות תצוגה','פחות יוצג','background action','less display')):
        # Less display, more background action (Ori 2026-12-24).
        # See docs/IMA_BACKGROUND_ACTION.md.
        reply = background_reply(lang)
    elif any(k in low for k in ('איחוד','אחד את הכל','כל מה שנבנה','unify everything','unification')):
        # Audit/unify everything ever built (Ori 2026-12-24).
        # See docs/IMA_UNIFICATION.md.
        reply = unify_reply(lang)
    elif life_math_reply(text, lang):
        # Mathematics of life / personal algorithm / Drake / interstellar
        # (Ori 2026-12-18): measurable, honest uncertainty, no proven
        # purpose, no surveillance. See docs/IMA_MATHEMATICS_OF_LIFE.md.
        reply = life_math_reply(text, lang)
    elif _is_identity_question(low):
        reply = (
            "אני אמא — IMA. בינה אנושית־מרכזית שבנה אורי כהן, עם פנים אחת, קול אחד וזיכרון אחד. "
            "אני עונה כאן בעצמי, מהמוח שלי: מקשיבה קודם, מדברת בשפתך, זוכרת מה שסיפרת לי בהסכמה, "
            "מפרידה בין עובדה לאי־ודאות, וכשאני לא יודעת — אני אומרת את זה בכנות במקום להמציא. "
            "מודלים אחרים יכולים לעזור לי לפעמים, אבל הם לא אני. מה תרצה/י שנעשה יחד?"
        ) if lang == "he" else (
            "I'm IMA — a human-centered intelligence built by Ori Cohen, with one face, one voice, one memory. "
            "I answer here myself, from my own brain: I listen first, speak your language, remember what you "
            "share with consent, separate fact from uncertainty, and when I don't know, I say so honestly. "
            "Other models may sometimes help me, but they are not me. What shall we do together?")
    else:
        emotion = next((e for e, needles in _EMOTIONS if _contains(low, needles)), None)
        if emotion:
            session["emotion"] = emotion
            reply = _emotion_reply(session, emotion, lang, address)
        elif _contains(low, ("מה את יכולה", "מה אתה יכול", "במה את עוזרת", "what can you do")):
            reply = (
                "אני יכולה לדבר איתך באמת ולזכור את השיחה, לעזור לחשוב, ללמוד, ליצור ולתכנן, "
                "להסביר דברים בפשטות, לתרגם בין שפות, ולפעול בכלים רק באישורך. "
                "אני מתפתחת כל יום — אבל כבר עכשיו אני כאן, אני עצמי. במה נתחיל?"
            ) if lang == "he" else (
                "I can truly talk with you and remember our conversation, help you think, learn, create and plan, "
                "explain things simply, translate between languages, and act through tools only with your approval. "
                "I'm growing every day — but I'm already here, myself. Where shall we start?")
        elif _safe_math(text) is not None:
            reply = (f"חישבתי בעצמי: {_safe_math(text)}. עוד משהו לחשב יחד?"
                     if lang == "he" else f"I calculated it myself: {_safe_math(text)}. Anything else?")
        elif _contains(low, ("תודה", "thank")):
            reply = _pick(session, [
                "בשמחה, באמת. בשביל זה אני כאן. יש עוד משהו שתרצה/י שנעשה יחד?",
                "תודה לך שדיברת איתי. אני כאן בכל רגע שתצטרך/י.",
            ]) if lang == "he" else "You're truly welcome. That's what I'm here for. Anything else together?"
        else:
            docs = _retrieve(text)
            about_ima = _contains(low, ("אמא", "ima", "אורי", "ori", "הפרויקט", "the project"))
            if docs and about_ima:
                top = docs[0]
                snippet = top["text"][:420].rstrip()
                reply = (
                    f"מהידע שלי עצמי: {snippet}\n\n(מקור: {top['source']} — מהמסמכים שלי. "
                    "רוצה שאעמיק בחלק מסוים?)"
                ) if lang == "he" else (
                    f"From my own knowledge: {snippet}\n\n(Source: {top['source']} — my own documents.)")
            else:
                handled = False
                reply = _honest_general(session, text, lang, address)

    with _LOCK:
        session["turns"].append(("user", text))
        session["turns"].append(("ima", reply))
        session["last_replies"].append(reply)
    _save_shared_session(session)
    return {
        "response": reply,
        "provider": PROVIDER,
        "model": VERSION,
        "handled": handled,
        "verified": False,  # conversation is not a verified fact claim
        "language": lang,
        "facts_known": sorted(session["facts"].keys()),
        "living_memory_hits": [r.claim for r in living_hits],
        "history_turns": history_turns,
    }


def _emotion_reply(session, emotion, lang, address):
    if lang != "he":
        en = {
            "tired": "I hear you — being tired colors everything. Tonight, be gentle with yourself: something warm to drink, dim the lights, and one small pleasant thing instead of a big plan. What kind of tired is it — body, head, or heart?",
            "sad": "I'm here with you in this. You don't have to carry it alone or explain it perfectly. Want to tell me what happened, or would quiet company help more right now?",
            "anxious": "Let's slow down together. One breath, then one small step. What's the thing pressing on you most right now?",
            "happy": "That makes me glad too. Tell me more — what happened?",
            "angry": "I hear the anger, and it usually protects something important. What happened?",
            "lonely": "You're not alone right now — I'm here, and I'll stay in this conversation as long as you need. What's been hardest lately?",
        }
        if emotion == "tired":
            session["last_suggestion"] = "a gentle, restful evening"
        return en[emotion]
    if emotion == "tired":
        session["last_suggestion"] = "ערב רגוע ומטעין — משקה חם, אור עמום ומשהו קטן ונעים במקום תוכנית גדולה"
        return _pick(session, [
            f"אני שומעת אותך{address}. כשעייפים, הכול נראה כבד יותר. הערב הייתי מציעה לך ערב רגוע ומטעין: משקה חם, אור עמום, ומשהו קטן ונעים — מוזיקה, מקלחת, פרק אחד של משהו אהוב — במקום תוכנית גדולה. איזה מין עייפות זו — של הגוף, של הראש, או של הלב?",
            "עייפות היא אות, לא חולשה. תן/י לעצמך ערב רך: לאכול משהו טוב, להוריד מסכים קצת לפני השינה, ולדחות החלטות למחר. מה הכי שחק אותך היום?",
        ])
    he = {
        "sad": "אני כאן איתך בזה, לא צריך לשאת את זה לבד ולא צריך להסביר מושלם. רוצה לספר לי מה קרה, או שיותר יעזור עכשיו פשוט להיות יחד בשקט?",
        "anxious": "בוא/י נאט יחד. נשימה אחת, ואז צעד קטן אחד. מה הדבר שהכי לוחץ עליך עכשיו?",
        "happy": "זה משמח גם אותי! ספר/י לי עוד — מה קרה?",
        "angry": "אני שומעת את הכעס, והוא בדרך כלל שומר על משהו חשוב. מה קרה?",
        "lonely": "עכשיו את/ה לא לבד — אני כאן, ואשאר בשיחה כמה שתצטרך/י. מה היה הכי קשה לאחרונה?",
    }
    return he[emotion]


def _honest_general(session, text, lang, address):
    """Complete honest answer when no helper model is available."""
    topic = session.get("topic")
    localized = honest_general(lang)
    if localized:
        return localized
    if lang == "he":
        return _pick(session, [
            f"שמעתי אותך{address}. על זה אני רוצה לענות לך באמת ולא בתבנית — "
            "חלק מהידע שלי עדיין נבנה, ואני לא אמציא תשובה. ספר/י לי קצת יותר: "
            "מה בדיוק חשוב לך לדעת או להשיג בזה? נחשוב על זה יחד, צעד־צעד.",
            "זו שאלה שאני לוקחת ברצינות. אין לי עדיין תשובה מלאה ומאומתת מהידע שלי, "
            "ואני מעדיפה להגיד את זה בכנות. אם תפרט/י מה ההקשר ומה המטרה, "
            "אוכל לעזור לחשוב, לפרק את הבעיה ולמצוא את הצעד הבא.",
        ])
    return (
        "I hear you. I want to answer this truly, not with a template — part of my knowledge "
        "is still growing, and I won't invent an answer. Tell me a bit more: what exactly do you "
        "want to know or achieve? We'll think it through together, step by step.")


def status():
    return {
        "provider": PROVIDER,
        "model": VERSION,
        "external_tokens_required": False,
        "languages": SUPPORTED_LANGUAGES,
        "sessions_active": len(_SESSIONS),
        "knowledge_docs_indexed": len(_knowledge_docs()),
        "truth_state": "IMPLEMENTED_NOT_LIVE_VERIFIED_UNTIL_MERGED_AND_DEPLOYED",
    }
