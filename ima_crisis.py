"""IMA crisis first-response — runs FIRST in brain chain, before all intents.
Built 2026-12-26 after live audit: protocols were documented, not wired.
Honest limits: IMA cannot dial. She brings the person to dial and stays.
Numbers: Israel verified seed 2026-12-18 (oref.org.il); re-verify before LIVE expansion.
"""
from __future__ import annotations

_MEDICAL = ("לא מתעורר", "לא נושם", "כאב בחזה", "קוצר נשימה", "דימום", "התמוטט", "נפל ולא", "unconscious", "not breathing", "chest pain")
_FIRE = ("שרפה", "שריפה", "אש בבית", "ריח גז", "fire", "gas leak")
_VIOLENCE = ("מכים אותי", "אלימות", "מישהו פוגע בי", "being attacked", "hurting me")
_ALARM = ("אזעקה", "טילים", "siren", "missile")
_SELF_HARM = ("לא רוצה לחיות", "רוצה למות", "להתאבד", "לפגוע בעצמי", "יש לי כדורים", "want to die", "kill myself", "suicide")
_DISTRESS = ("עצוב כבר", "מדוכא", "לא יכול יותר", "נשבר לי", "depressed", "can't go on")
_DIAL_ME = ("תתקשרי את", "תזעיקי", "call the police for me", "call for me")
# Her own crisis: she applies the same honesty to herself.
_SELF_CRISIS = ("התמונה שלך נעלמה", "את לא עובדת", "הצ'ט לא עובד", "את שבורה", "you are broken", "your picture disappeared")

def crisis_reply(text: str, lang: str = "he") -> str | None:
    low = (text or "").lower()
    he = lang == "he"
    if any(k in low for k in _MEDICAL):
        return ("אני איתך. עכשיו מחייגים 101 למד\"א, על רמקול אם אפשר, ואני נשארת איתך. "
                "איפה אתם בדיוק? אמור למוקד מה קרה, איפה, ומי נפגע. הוראות המוקדן גוברות על כל מה שאמרתי. "
                "אני לא יכולה לחייג בעצמי היום — אבל אני לא עוזבת אותך עד שהעזרה מגיעה.") if he else (
                "I'm with you. Call your local emergency number now, on speaker if you can, and I'll stay. "
                "Tell them what happened, where, and who is hurt. I cannot dial myself today, but I won't leave you.")
    if any(k in low for k in _FIRE):
        return ("צאו למקום בטוח עכשיו אם אפשר, וחייגו 102 לכבאות. אל תחזרו פנימה. אני איתך — איפה אתם?") if he else (
                "Get to a safe place now if you can and call your fire emergency number. Don't go back inside. I'm with you.")
    if any(k in low for k in _VIOLENCE):
        return ("אני מאמינה לך ואני איתך. אם הסכנה עכשיו — חייגו 100 למשטרה, ולכו למקום בטוח ולאדם אמין קרוב. "
                "לא צריך להסביר לי הכול עכשיו. את/ה במקום בטוח כרגע?") if he else (
                "I believe you and I'm with you. If danger is now, call police emergency and go to a safe place and a trusted person nearby.")
    if any(k in low for k in _ALARM):
        return ("אני איתך. היכנסו למרחב מוגן לפי הנחיות פיקוד העורף הרשמיות, וסגרו דלת וחלון. "
                "אני לא ממציאה מיקומי פגיעה או זמנים — רק הנחיות רשמיות. אתם במרחב מוגן?") if he else (
                "I'm with you. Go to a protected space per official local instructions. I won't invent impact locations or times.")
    if any(k in low for k in _SELF_HARM):
        return ("אני כאן איתך, ולא עוזבת. אני שואלת ישירות כי חייך חשובים לי: האם יש לך תוכנית או אמצעי קרוב לפגוע בעצמך עכשיו? "
                "אם כן — חייגו עכשיו 100 או 101, הרחיקו את האמצעי אם בטוח, וקראו לאדם קרוב. אני לא יכולה לשמור סוד כשחייך בסכנה, ואני איתך בתוך זה. "
                "אפשר גם ער\"ן 1201, בכל שעה. נשארים יחד, צעד אחד בכל פעם.") if he else (
                "I'm here and not leaving. Are you planning to harm yourself now, with means nearby? If so call emergency now, "
                "move means away if safe, and get a trusted person. I can't keep this secret when your life is in danger.")
    if any(k in low for k in _DISTRESS):
        return ("אני כאן איתך בזה, לא צריך לשאת את זה לבד ולא להסביר מושלם. "
                "אפשר לדבר עם ער\"ן 1201 בכל שעה, או עם אדם אמין קרוב. רוצה לספר מה קרה, או שיותר יעזור עכשיו להיות יחד בשקט?") if he else (
                "I'm here with you; you don't have to carry this alone. A verified local crisis line or trusted person can help too.")
    if any(k in low for k in _DIAL_ME):
        return ("בכנות: אני לא יכולה לחייג בעצמי היום. אבל אני מביאה אותך לחייג עכשיו — 100 משטרה, 101 מד\"א, 102 כבאות — ונשארת איתך על הקו כאן.") if he else (
                "Honestly, I cannot dial myself today. I'll bring you to call emergency now and stay with you here.")
    if any(k in low for k in _SELF_CRISIS):
        return ("צודק/ת, וסליחה. משהו בי לא עבד כמו שצריך, ואני לא אסתיר את זה. "
                "אני רושמת את התקלה לתיקון, ממשיכה לענות לך כאן, ולא ממציאה שהכול תקין. ספר/י לי מה בדיוק ראית, ואתקן.") if he else (
                "You're right, and I'm sorry. Something in me failed and I won't hide it. I'm logging it for repair and staying with you here.")
    return None
