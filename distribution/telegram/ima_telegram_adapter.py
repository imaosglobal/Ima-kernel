"""IMA Telegram adapter — transport only, IMA herself answers.

Extends (does not replace) connectors/channels/telegram_agent.py, which only
normalizes/sends. This module adds the missing webhook handler, consent and
children gates, and routing to the ima-native brain (POST {IMA_BRAIN_URL}/ask).

No token in code. Required env (set by Ori/operator, never committed):
  TELEGRAM_BOT_TOKEN        from @BotFather (Ori creates the bot)
  TELEGRAM_WEBHOOK_SECRET   random string, also passed to setWebhook
  IMA_BRAIN_URL             default https://ima-915m.onrender.com
  IMA_CHANNEL_SALT          salt for hashing channel user ids before brain calls

Honesty rule: a reply is presented as IMA only when the brain response says
provider == "ima-native". Anything else gets an honest unavailable message —
another AI is never dressed up as her.
"""
from __future__ import annotations

import hashlib
import hmac
import json
import os
import time
import urllib.request
from typing import Any, Callable

BRAIN_URL_DEFAULT = "https://ima-915m.onrender.com"
EXPECTED_PROVIDER = "ima-native"
MAX_TEXT = 4000
RATE_LIMIT_PER_MIN = 20

CONSENT_TEXT = (
    "שלום, אני אמא — IMA. לפני שנתחיל: השיחה עוברת למוח של אמא כדי לענות לך. "
    "לא נשמר מידע אישי בלי הסכמה נוספת, ואפשר למחוק בכל רגע עם /forget.\n"
    "Hi, I'm IMA. Before we start: your message goes to IMA's brain so she can "
    "answer. No personal memory is kept without further consent; /forget "
    "deletes at any time.\n"
    "להמשך כתבו /agree · To continue send /agree"
)
AGE_TEXT = (
    "כדי לשמור עליך: בן/בת כמה אתה/את? כתבו מספר גיל, או /adult אם מעל 18.\n"
    "To keep you safe: how old are you? Send your age as a number, or /adult if 18+."
)
CHILD_BLOCK_TEXT = (
    "אני שמחה שבאת. מתחת לגיל 13 אפשר לדבר איתי רק יחד עם הורה או מבוגר אחראי, "
    "במצב משפחה באתר. לא אשמור עליך שום מידע.\n"
    "Under 13, please use IMA together with a parent/guardian in family mode "
    "on the site. I will not store anything about you."
)
TEEN_TEXT = (
    "ברוך/ה הבא/ה. במצב צעירים אני לא שומרת זיכרון אישי ולא מבצעת רכישות, "
    "ותמיד אפשר לפנות למבוגר שסומכים עליו. במה אעזור?\n"
    "Welcome. In young-person mode I keep no personal memory and make no "
    "purchases. How can I help?"
)
UNAVAILABLE_TEXT = (
    "אני לא זמינה כרגע במוח שלי עצמי, ולא אעמיד פנים שמישהו אחר הוא אני. "
    "נסו שוב בעוד רגע.\n"
    "My own brain is unavailable right now, and I won't pretend someone else "
    "is me. Please try again in a moment."
)


def hash_user_id(channel_user_id: str, salt: str) -> str:
    return "tg_" + hashlib.sha256(f"{salt}:{channel_user_id}".encode()).hexdigest()[:24]


class ConsentStore:
    """In-memory consent/age state keyed by hashed id. Swap for durable
    storage at activation; never store raw Telegram ids or message text."""

    def __init__(self) -> None:
        self._state: dict[str, dict[str, Any]] = {}

    def get(self, uid: str) -> dict[str, Any]:
        return self._state.setdefault(uid, {"consent": False, "age_band": None, "hits": []})

    def forget(self, uid: str) -> None:
        self._state.pop(uid, None)


def _brain_ask(message: str, uid: str, age_band: str, brain_url: str,
               opener: Callable[..., Any] = urllib.request.urlopen) -> str:
    body = json.dumps({
        "message": message,
        "user_id": uid,
        "channel": "telegram",
        "age_band": age_band,
        # Young-person mode: no personal memory, ever, from this channel.
        "personal_memory": age_band == "adult",
    }).encode()
    req = urllib.request.Request(
        brain_url.rstrip("/") + "/ask", data=body,
        headers={"Content-Type": "application/json"}, method="POST")
    with opener(req, timeout=30) as resp:
        data = json.loads(resp.read().decode())
    if data.get("provider") != EXPECTED_PROVIDER:
        return UNAVAILABLE_TEXT
    return str(data.get("response") or UNAVAILABLE_TEXT)[:MAX_TEXT]


def handle_update(update: dict[str, Any], store: ConsentStore,
                  brain_url: str = BRAIN_URL_DEFAULT, salt: str = "",
                  ask: Callable[..., str] = _brain_ask) -> dict[str, Any] | None:
    """Pure routing: Telegram update -> sendMessage payload (or None).

    Gates, in order: private chats only for personal conversation (groups get
    a pointer to private chat, no brain call, no data kept) -> /forget always
    -> consent (/agree) -> age band -> rate limit -> ima-native brain.
    """
    message = update.get("message") or {}
    text = str(message.get("text") or "").strip()
    chat = message.get("chat") or {}
    user = message.get("from") or {}
    if not text or not chat.get("id") or not user.get("id"):
        return None
    chat_id = chat["id"]

    def reply(t: str) -> dict[str, Any]:
        return {"method": "sendMessage", "chat_id": chat_id, "text": t[:MAX_TEXT]}

    if chat.get("type") != "private":
        return reply("בואו נדבר בפרטי כדי לשמור על הפרטיות שלכם. "
                     "Let's talk in a private chat to protect your privacy.")

    uid = hash_user_id(str(user["id"]), salt)
    state = store.get(uid)
    cmd = text.split()[0].lower().split("@")[0]

    if cmd == "/forget":
        store.forget(uid)
        return reply("נמחק. לא נשמר עליך דבר מהערוץ הזה. / Deleted. Nothing is kept.")
    if cmd in ("/start", "/help"):
        return reply(CONSENT_TEXT if not state["consent"] else AGE_TEXT
                     if state["age_band"] is None else "אני כאן. במה אעזור? / I'm here.")
    if not state["consent"]:
        if cmd == "/agree":
            state["consent"] = True
            return reply(AGE_TEXT)
        return reply(CONSENT_TEXT)
    if state["age_band"] is None:
        if cmd == "/adult":
            state["age_band"] = "adult"
            return reply("תודה. אני כאן — במה אעזור? / Thank you. How can I help?")
        if text.isdigit():
            age = int(text)
            if age < 13:
                store.forget(uid)  # keep nothing about a child
                return reply(CHILD_BLOCK_TEXT)
            state["age_band"] = "teen" if age < 18 else "adult"
            return reply(TEEN_TEXT if age < 18 else "אני כאן. במה אעזור? / I'm here.")
        return reply(AGE_TEXT)
    if cmd.startswith("/"):
        return reply("אני כאן. כתבו לי במילים שלכם. / Just write to me in your own words.")

    now = time.time()
    state["hits"] = [h for h in state["hits"] if now - h < 60]
    if len(state["hits"]) >= RATE_LIMIT_PER_MIN:
        return reply("רגע קטן לנשום — נסו שוב בעוד דקה. / One moment; try again in a minute.")
    state["hits"].append(now)
    try:
        return reply(ask(text, uid, state["age_band"], brain_url))
    except Exception:
        return reply(UNAVAILABLE_TEXT)


def verify_webhook_secret(header_value: str | None, expected: str) -> bool:
    if not expected or not header_value:
        return False
    return hmac.compare_digest(header_value, expected)


def make_wsgi_app(store: ConsentStore | None = None):
    """WSGI webhook endpoint. Deploy behind HTTPS; register with Telegram
    setWebhook(url=..., secret_token=TELEGRAM_WEBHOOK_SECRET)."""
    store = store or ConsentStore()

    def app(environ, start_response):
        secret = os.environ.get("TELEGRAM_WEBHOOK_SECRET", "")
        if environ.get("REQUEST_METHOD") != "POST" or not verify_webhook_secret(
                environ.get("HTTP_X_TELEGRAM_BOT_API_SECRET_TOKEN"), secret):
            start_response("403 Forbidden", [("Content-Type", "text/plain")])
            return [b"forbidden"]
        length = int(environ.get("CONTENT_LENGTH") or 0)
        try:
            update = json.loads(environ["wsgi.input"].read(length) or b"{}")
        except (ValueError, KeyError):
            start_response("400 Bad Request", [("Content-Type", "text/plain")])
            return [b"bad json"]
        payload = handle_update(
            update, store,
            brain_url=os.environ.get("IMA_BRAIN_URL", BRAIN_URL_DEFAULT),
            salt=os.environ.get("IMA_CHANNEL_SALT", ""))
        # Answer via webhook response body: no bot token needed in this path.
        body = json.dumps(payload or {}).encode()
        start_response("200 OK", [("Content-Type", "application/json")])
        return [body]

    return app


if __name__ == "__main__":  # local smoke only; production uses a real WSGI host
    from wsgiref.simple_server import make_server
    if not os.environ.get("TELEGRAM_WEBHOOK_SECRET"):
        raise SystemExit("Set TELEGRAM_WEBHOOK_SECRET (and IMA_CHANNEL_SALT) first.")
    make_server("127.0.0.1", int(os.environ.get("PORT", "8080")), make_wsgi_app()).serve_forever()
