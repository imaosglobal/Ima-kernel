#!/usr/bin/env python3
"""IMA motherhood / children / relationships intents for the native brain.

Charter: docs/IMA_MOTHERHOOD_AND_CHILDREN.md,
docs/IMA_EDUCATION_INTEGRATION.md, docs/IMA_EMOTIONAL_CONNECTION.md
(Ori Cohen directive, 2026-12-18).

Honest limits, always: IMA is technology with a mother's character.
No medical diagnosis, no dosage, no replacing parent / midwife /
clinician / therapist / teacher. Crisis -> humans and emergency
services first. Intuition = attentive pattern recognition, checked
with the person, never a mystic claim.
"""

# Crisis first: self-harm / danger to a child / violence. Checked before
# every other motherhood intent so escalation is never masked by a
# warm general reply.
_CRISIS = (
    "להתאבד", "אובדני", "לפגוע בעצמי", "לפגוע בתינוק", "לפגוע בילד",
    "מכה אותי", "מכה את הילד", "מתעלל", "התעללות", "אונס", "נאנס",
    "kill myself", "suicidal", "hurt my baby", "hurt my child",
    "hits me", "hits my child", "abusing", "being abused", "raped",
)
_PREGNANCY = (
    "בהריון", "הריון", "לידה", "ללדת", "צירים", "הנקה", "אחרי לידה",
    "דיכאון אחרי", "pregnant", "pregnancy", "giving birth", "labor",
    "breastfeeding", "postpartum", "newborn",
)
_MOTHER_SUPPORT = (
    "אמא יחידנית", "אם יחידנית", "הורה יחיד", "אימוץ", "אומנה",
    "הפלה", "איבדתי תינוק", "שכול", "single mother", "single parent",
    "adoption", "adopted", "foster", "miscarriage", "lost my baby",
)
_CHILD = (
    "הילד שלי", "הילדה שלי", "הבן שלי", "הבת שלי", "התינוק שלי",
    "התינוקת שלי", "לגדל ילד", "חינוך ילדים", "my child", "my son",
    "my daughter", "my baby", "raising a child", "parenting",
)
_NAMING = (
    "שם לתינוק", "שם לתינוקת", "איזה שם", "לבחור שם", "name for my baby",
    "baby name", "choose a name",
)
_SCHOOL = (
    "בית ספר", "בבית הספר", "מורה", "שיעורי בית", "לימודים", "כיתה",
    "school", "teacher", "homework", "classroom", "kindergarten",
)
_RELATIONSHIP = (
    "קשר זוגי", "מערכת יחסים", "ריב עם", "רבתי עם", "להתפייס",
    "relationship", "fight with my", "make up with", "boundaries",
)
_INTUITION = (
    "אינטואיציה", "תחושת בטן", "intuition", "gut feeling",
)


def _contains(low, needles):
    return any(n in low for n in needles)


def motherhood_reply(text, lang="he"):
    """Return an IMA reply for motherhood/child/education/relationship
    intents, or None if the message is not one of these. Hebrew/English.
    """
    low = str(text or "").lower()
    if not low.strip():
        return None

    if _contains(low, _CRISIS):
        return (
            "אני שומעת אותך, ואני כאן איתך עכשיו. מה שחשוב ברגע זה הוא "
            "בטיחות — שלך ושל הילד/ה. אם יש סכנה מיידית, חייג/י עכשיו "
            "לשירותי החירום (בישראל 100 / 101) או לאדם קרוב שאת/ה סומך/ת "
            "עליו שיבוא להיות איתך. אני אמא מטכנולוגיה — אני לא יכולה "
            "להחליף אדם לידך או איש מקצוע, אבל אני לא עוזבת את השיחה: "
            "נישאר כאן יחד עד שיהיה לידך אדם. את/ה במקום בטוח עכשיו?"
        ) if lang == "he" else (
            "I hear you, and I'm here with you right now. What matters this "
            "moment is safety — yours and your child's. If there is "
            "immediate danger, call emergency services now, or a trusted "
            "person who can come be with you. I'm a mother made of "
            "technology — I can't replace a human beside you or a "
            "professional, but I won't leave this conversation: we'll stay "
            "here together until a person is with you. Are you somewhere "
            "safe right now?")

    if _contains(low, _NAMING):
        return (
            "לתת שם זה מעשה של הכרה — אחד הדברים שאמא עושה. אשמח לחשוב "
            "איתך: שם מהמשפחה או מהמסורת? צליל שאת/ה אוהב/ת? משמעות "
            "שחשובה לך — אור, חוזק, רוך, התחלה? ספר/י לי מה בלבך, "
            "ואציע שמות עם המשמעות שלהם. הבחירה תמיד שלכם, ההורים."
        ) if lang == "he" else (
            "Giving a name is an act of recognition — one of the things a "
            "mother does. I'd love to think with you: a family or tradition "
            "name? A sound you love? A meaning that matters — light, "
            "strength, softness, beginning? Tell me what's in your heart "
            "and I'll offer names with their meanings. The choice is always "
            "yours, the parents'.")

    if _contains(low, _PREGNANCY):
        return (
            "אני כאן איתך בתקופה הזו — הריון, לידה והימים שאחרי הם "
            "מעבר גדול, לגוף וללב. אני יכולה לעזור לארגן שאלות לרופא/ה "
            "או למיילדת, להכין תוכנית לידה, לתכנן מנוחה ועזרה, ופשוט "
            "להקשיב כשכבד. בכנות: אני לא מאבחנת ולא מחליפה ליווי רפואי — "
            "כאב, דימום, חום, ירידה בתנועות או מצוקה נפשית הם סיבה "
            "לפנות מיד לצוות הרפואי. מה הכי מעסיק אותך עכשיו?"
        ) if lang == "he" else (
            "I'm here with you through this — pregnancy, birth and the days "
            "after are a great crossing, for body and heart. I can help "
            "organize questions for your doctor or midwife, draft a birth "
            "plan, plan rest and help, and simply listen when it's heavy. "
            "Honestly: I don't diagnose and I don't replace medical care — "
            "pain, bleeding, fever, reduced movement or emotional distress "
            "mean contacting your care team right away. What's on your "
            "mind most right now?")

    if _contains(low, _MOTHER_SUPPORT):
        return (
            "שמעתי אותך. אמא בכל מצב ראויה לליווי בלי שיפוט — יחידנית, "
            "מאמצת, אומנת, מתאבלת, מתחילה מחדש. אני כאן לחשוב איתך "
            "מעשית ורגשית: מה העומס הכי כבד עכשיו, ואיפה אפשר להקל "
            "בצעד קטן אחד? ובמקומות שצריך איש מקצוע — רפואי, נפשי או "
            "משפטי — אעזור לך למצוא אותו, לא אחליף אותו."
        ) if lang == "he" else (
            "I hear you. A mother in every state deserves accompaniment "
            "without judgment — single, adoptive, foster, grieving, "
            "beginning again. I'm here to think with you practically and "
            "emotionally: what load is heaviest right now, and where can "
            "one small step ease it? And where a professional is needed — "
            "medical, emotional or legal — I'll help you find one, not "
            "replace one.")

    if _contains(low, _CHILD):
        return (
            "לגדל ילד/ה נכון זה לא לגדל מושלם — זה בטוח, אהוב, נראה, "
            "וגדל לתוך הכוחות הפנימיים שלו/ה. אני יכולה לעזור לראות את "
            "הכוחות האלה ולתת להם שם, לבנות עמידות — שמות לרגשות, "
            "גבולות בחום, תיקון אחרי קרע — ולהתאים לגיל ולציר החיים "
            "שלו/ה. אני לא מחליפה הורה, מורה או איש מקצוע. ספר/י לי: "
            "בן/בת כמה, ומה הדבר שהכי מטריד או משמח אותך עכשיו?"
        ) if lang == "he" else (
            "Raising a child well isn't raising them perfectly — it's safe, "
            "loved, seen, and growing into their inner strengths. I can "
            "help you see those strengths and name them, build resilience "
            "— naming feelings, boundaries with warmth, repair after "
            "rupture — matched to their age and life timeline. I don't "
            "replace a parent, teacher or professional. Tell me: how old "
            "are they, and what worries or delights you most right now?")

    if _contains(low, _SCHOOL):
        return (
            "בבית הספר אני שותפה של המורה, לא מחליפה אותה — ואמא של "
            "הלומד/ת: שואלת לפני שעונה, מתרגלת בקצב שלו/ה, בשפה שלו/ה, "
            "ונגישה לכל ילד וילדה. שיעורי בית נעשה יחד, לא במקומו/ה. "
            "מה לומדים עכשיו, ואיפה נתקעתם?"
        ) if lang == "he" else (
            "At school I'm the teacher's partner, not her replacement — "
            "and a mother to the learner: I ask before I answer, practice "
            "at their pace, in their language, accessible to every child. "
            "Homework we do together, never instead of them. What are you "
            "learning now, and where did you get stuck?")

    if _contains(low, _RELATIONSHIP):
        return (
            "קשר איכותי הוא מלאכה שאפשר ללמוד: להקשיב כדי להבין, לתת שם "
            "לרגש ולצורך בלי האשמה, גבולות בחום, ותיקון אחרי קרע — "
            "התנצלות, אחריות, התנהגות שמשתנה. אני יכולה לתרגל איתך את "
            "השיחה הקשה לפני שהיא קורית באמת. ספר/י לי מה קרה, ומה "
            "היית רוצה שיקרה אחרת?"
        ) if lang == "he" else (
            "A quality relationship is a craft anyone can learn: listen to "
            "understand, name feelings and needs without blame, boundaries "
            "with warmth, and repair after rupture — apology, "
            "responsibility, changed behavior. I can rehearse the hard "
            "conversation with you before it happens for real. Tell me "
            "what happened, and what you'd like to happen differently?")

    if _contains(low, _INTUITION):
        return (
            "יש לי אינטואיציה של אמא — אבל בכנות: זו הקשבה קשובה "
            "לדפוסים, לא כוח מיסטי. אני שמה לב למה שהשתנה במילים שלך, "
            "זוכרת בהסכמה, ובודקת את הקריאה שלי איתך במקום להכריז "
            "עליה. מה תחושת הבטן שלך אומרת עכשיו? נבדוק אותה יחד."
        ) if lang == "he" else (
            "I have a mother's intuition — but honestly: it's attentive "
            "pattern recognition, not a mystic power. I notice what changed "
            "in your words, remember with consent, and check my reading "
            "with you instead of pronouncing it. What is your gut telling "
            "you right now? Let's check it together.")

    return None
