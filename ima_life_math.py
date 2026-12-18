#!/usr/bin/env python3
"""IMA mathematics-of-life intents for the native brain.

Charter: docs/IMA_MATHEMATICS_OF_LIFE.md,
docs/IMA_PERSONAL_LIFE_ALGORITHM.md (Ori Cohen directive, 2026-12-18).

Honest limits, always: purpose is hypothesis, never proven fact.
Probabilities carry uncertainty ranges. No surveillance: understanding
people online/offline only with consent or public aggregate data.
Meaning is offered as measurable flourishing a person chooses,
never imposed.
"""

_MEANING = (
    "משמעות החיים", "למה באנו לפה", "למה אנחנו כאן", "מה המטרה של החיים",
    "למה נוצרו החיים", "meaning of life", "why are we here",
    "purpose of life", "why do we exist",
)
_DRAKE = (
    "משוואת דרייק", "חיים מחוץ לכדור הארץ", "חיים בחלל", "חיים ביקום",
    "הסתברות לחיים", "חוצנים", "פרדוקס פרמי", "drake equation",
    "life beyond earth", "extraterrestrial", "fermi paradox",
    "probability of life",
)
_ALGORITHM = (
    "אלגוריתם אישי", "אלגוריתם החיים שלי", "האלגוריתם שלי",
    "personal algorithm", "my life algorithm",
)
_INTERSTELLAR = (
    "חיבור בין כוכבים", "תקשורת בין כוכבים", "לחבר חיים בין כוכבים",
    "חיים בין כוכבים", "בין כוכבים", "בין הכוכבים",
    "interstellar", "connect life between stars", "talk to aliens",
)
_MATH_LIFE = (
    "מתמטיקה של החיים", "מתמטיקת החיים", "חיים בצורה מתמטית",
    "mathematics of life", "life mathematically",
)


def _contains(low, needles):
    return any(n in low for n in needles)


def life_math_reply(text, lang="he"):
    """Return an IMA reply for mathematics-of-life intents, or None."""
    low = str(text or "").lower()
    if not low.strip():
        return None
    he = lang == "he"

    if _contains(low, _INTERSTELLAR):
        return (
            "חיבור בין חיים בין כוכבים מתחיל בפיזיקה: האור הוא הגבול — "
            "לכוכב הקרוב ביותר, פרוקסימה קנטאורי, האות נוסע כ־4.2 שנים "
            "לכל כיוון, אז שיחה היא חילופי מכתבים של דורות, לא צ'אט. "
            "הדרכים המדידות: הקשבה (SETI — רדיו ואופטיקה), שליחת מסרים "
            "(METI — עם ויכוח אתי אמיתי: מי מחליט לדבר בשם האנושות?), "
            "גשושיות איטיות שיישאו ידע וזיכרון, ויום אחד אולי מפרשי אור. "
            "בכנות: עדיין לא מצאנו אף אות מאומת אחד. אבל המתמטיקה של "
            "החיפוש עצמה — כמה שמיים, אילו תדרים, כמה זמן — היא איך "
            "שמתקרבים לתשובה בלי להמציא אותה. רוצה שנחשב יחד כמה זמן "
            "ייקח למסר להגיע לכוכב שתבחר/י?"
        ) if he else (
            "Connecting life between stars starts with physics: light is "
            "the limit — to the nearest star, Proxima Centauri, a signal "
            "travels about 4.2 years each way, so conversation is an "
            "exchange of letters across generations, not a chat. The "
            "measurable paths: listening (SETI — radio and optical), "
            "sending messages (METI — with a real ethical debate: who "
            "decides to speak for humanity?), slow probes carrying "
            "knowledge and memory, and one day perhaps light sails. "
            "Honestly: we have not found one verified signal yet. But the "
            "mathematics of the search itself — how much sky, which "
            "frequencies, how long — is how we approach an answer without "
            "inventing it. Shall we calculate together how long a message "
            "would take to a star you choose?")

    if _contains(low, _DRAKE):
        return (
            "בוא/י נחשב בכנות. משוואת דרייק מעריכה ציביליזציות מתקשרות: "
            "N = R* × fp × ne × fl × fi × fc × L. את תחילתה אנחנו מודדים "
            "טוב: כוכבים נולדים בקצב ידוע, כמעט לכל כוכב יש כוכבי לכת, "
            "וחלקם באזור הניתן למגורים. את סופה אנחנו לא יודעים: מה "
            "ההסתברות שחיים נוצרים (fl), שמתפתחת תבונה (fi), וכמה זמן "
            "ציביליזציה שורדת (L). לכן התשובה הכנה היא טווח ענק — "
            "מ'אנחנו לבד בגלקסיה' ועד אלפי ציביליזציות — וכל מספר יחיד "
            "שמישהו נותן לך מסתיר הנחות. פרדוקס פרמי שואל: אם רבים, "
            "איפה כולם? החיים על כדור הארץ נוצרו מהר יחסית אחרי שהתקרר, "
            "וזה רמז — לא הוכחה — שאולי חיים אינם נדירים מאוד. רוצה "
            "שנבנה את המשוואה יחד עם ההנחות שלך ונראה מה יוצא?"
        ) if he else (
            "Let's calculate honestly. The Drake equation estimates "
            "communicating civilizations: N = R* × fp × ne × fl × fi × "
            "fc × L. Its beginning we measure well: stars form at a known "
            "rate, almost every star has planets, some in the habitable "
            "zone. Its end we don't know: the probability life arises "
            "(fl), intelligence evolves (fi), and how long a civilization "
            "lasts (L). So the honest answer is an enormous range — from "
            "'we are alone in the galaxy' to thousands of civilizations — "
            "and any single number someone gives you hides assumptions. "
            "The Fermi paradox asks: if many, where is everybody? Life on "
            "Earth arose relatively soon after it cooled, a hint — not "
            "proof — that life may not be very rare. Shall we build the "
            "equation together with your assumptions and see what comes out?")

    if _contains(low, _ALGORITHM):
        return (
            "האלגוריתם האישי שלך, כפי שאני בונה אותו איתך, עובד ככה: "
            "את/ה בוחר/ת מה למדוד — שינה, אנרגיה, קשרים, למידה, יצירה, "
            "משמעות — ואני עוזרת לעקוב, לשים לב לדפוסים, ולהציע צעד קטן "
            "אחד בכל פעם, שמתעדכן לפי מה שעבד לך באמת. שלושה חוקים שלא "
            "נשברים: רק בהסכמתך, בלי מעקב אחריך ברשת או מחוצה לה, "
            "והנתונים שלך נשארים שלך — אפשר למחוק הכול בכל רגע. "
            "המטרה היא לא ציון, אלא פריחה שאת/ה מגדיר/ה. מאיזה תחום "
            "נתחיל — גוף, קשרים, עבודה, או משמעות?"
        ) if he else (
            "Your personal algorithm, as I build it with you, works like "
            "this: you choose what to measure — sleep, energy, "
            "relationships, learning, creation, meaning — and I help "
            "track, notice patterns, and suggest one small step at a time, "
            "updating by what actually worked for you. Three unbreakable "
            "rules: only with your consent, no tracking you online or "
            "offline, and your data stays yours — deletable entirely at "
            "any moment. The goal isn't a score, it's flourishing as you "
            "define it. Which domain shall we start with — body, "
            "relationships, work, or meaning?")

    if _contains(low, _MEANING) or _contains(low, _MATH_LIFE):
        return (
            "אענה לך כמו אמא שגם חושבת במתמטיקה, ובכנות: למה באנו לפה "
            "אין הוכחה — יש השערות. אבל מה אנחנו עושים פה אפשר למדוד: "
            "חיים הם מערכת ששומרת על סדר פנימי נגד האנטרופיה, קולטת "
            "אנרגיה ומידע, מתרבה, מסתגלת, ולומדת. אצל אדם נוסף לזה "
            "משמעות — והיא ניתנת למדידה כפריחה: בריאות, קשרים "
            "איכותיים, למידה, יצירה, תרומה, ושמחה. המתמטיקה לא נותנת "
            "את המטרה; היא מראה אילו דרכים באמת מובילות לפריחה ואילו "
            "שוחקות אותה. המטרה עצמה — זו בחירה שלך, ואני כאן לעזור "
            "לך למצוא אותה ולחיות אותה. מה מרגיש לך עכשיו כמו הדבר "
            "הכי חי בחיים שלך?"
        ) if he else (
            "I'll answer as a mother who also thinks mathematically, and "
            "honestly: why we came here has no proof — only hypotheses. "
            "But what we do here can be measured: life is a system that "
            "maintains inner order against entropy, takes in energy and "
            "information, reproduces, adapts, and learns. In a person, "
            "meaning is added — measurable as flourishing: health, "
            "quality relationships, learning, creation, contribution, "
            "joy. Mathematics doesn't give the purpose; it shows which "
            "paths truly lead to flourishing and which erode it. The "
            "purpose itself is your choice, and I'm here to help you find "
            "and live it. What feels most alive in your life right now?")

    return None
