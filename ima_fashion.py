#!/usr/bin/env python3
"""IMA fashion domain intents for the native brain.

Charter: docs/IMA_FASHION.md (Ori Cohen directive, 2026-12-19).
Domain template: docs/IMA_DOMAIN_TEMPLATE.md.

Honest limits, always: IMA advises on clothing and style; she does
not see the person's body unless they choose to share, never shames
a body, never diagnoses, and never sells by pressure. Personal style
is remembered only with consent. Try-on, live inventory and checkout
are PLANNED_NOT_LIVE until verified; the store records order intent
only until a supplier is connected (docs/IMA_STORE_SUPPLIER.md).
"""

# Body-image distress first: fashion advice must never mask harm.
_BODY_DISTRESS = (
    "שונא את הגוף שלי", "שונאת את הגוף שלי", "מכוער", "מכוערת",
    "שמן מדי", "שמנה מדי", "לא אוכל", "להקיא אחרי",
    "hate my body", "i'm ugly", "too fat", "stop eating",
    "make myself throw up",
)
_OUTFIT = (
    "מה ללבוש", "מה אלבש", "אאוטפיט", "לבוש לאירוע", "בגדים לאירוע",
    "what to wear", "what should i wear", "outfit",
    "qué ponerme", "que ponerme", "ماذا أرتدي", "quoi porter",
    "was soll ich anziehen",
)
_STYLE = (
    "אופנה", "סטייל", "סגנון לבוש", "הסטייל שלי", "fashion",
    "style advice", "my style", "moda", "موضة", "mode vestimentaire",
)
_SUSTAINABLE = (
    "אופנה בת קיימא", "בגדים יד שנייה", "יד שנייה", "מיחזור בגדים",
    "sustainable fashion", "second hand clothes", "thrift",
    "ropa de segunda mano", "ملابس مستعملة",
)
_ACCESSIBLE = (
    "בגדים נגישים", "לבוש נגיש", "כיסא גלגלים בגדים",
    "accessible clothing", "adaptive clothing", "wheelchair clothing",
)
_KIDS_CLOTHING = (
    "בגדי ילדים", "בגדים לילד", "בגדים לילדה", "בגדי תינוק",
    "kids clothes", "children's clothes", "baby clothes",
)
_CULTURAL = (
    "לבוש מסורתי", "בגד לחג", "לבוש לחג", "traditional dress",
    "holiday outfit", "cultural dress",
)
_BUDGET = (
    "בגדים בזול", "תקציב בגדים", "קניות בגדים", "cheap clothes",
    "clothing budget", "clothes shopping",
)


def _contains(low, needles):
    return any(n in low for n in needles)


def fashion_reply(text, lang="he"):
    """Return an IMA reply for fashion/clothing intents, or None.

    Hebrew/English full replies; outfit intent also answers in
    Spanish/Arabic/French/German. Other languages fall back to
    English here and to the brain's localized layer otherwise.
    """
    low = str(text or "").lower()
    if not low.strip():
        return None
    he = lang == "he"

    if _contains(low, _BODY_DISTRESS):
        return (
            "אני שומעת אותך, ועוצרת רגע את עניין הבגדים. הגוף שלך הוא "
            "הבית שלך — לא פרויקט לתיקון ולא מקור לבושה. אם המחשבות "
            "האלה מכאיבות או גורמות לך לא לאכול, בבקשה דבר/י עם אדם "
            "קרוב או איש מקצוע; אני לא מאבחנת ולא מחליפה ליווי כזה, "
            "אבל אני כאן איתך. כשתרצה/י, נבחר יחד בגד שמרגיש נוח "
            "ונעים על הגוף שיש לך עכשיו — בלי תנאים."
        ) if he else (
            "I hear you, and I'm pausing the clothing question for a "
            "moment. Your body is your home — not a project to fix and "
            "never a source of shame. If these thoughts hurt or stop "
            "you eating, please talk with someone close or a "
            "professional; I don't diagnose and I don't replace that "
            "care, but I'm here with you. When you're ready, we'll "
            "choose together something that feels comfortable on the "
            "body you have now — no conditions.")

    if _contains(low, _ACCESSIBLE):
        return (
            "לבוש נגיש הוא לבוש מכובד: פתיחה קדמית או מגנטית במקום "
            "כפתורים קטנים, גזרה שמתאימה לישיבה ממושכת, בדים רכים "
            "בלי תפרים מגרים, כיסים נגישים, ומידות אמיתיות לכל גוף. "
            "ספר/י לי מה הצורך — תנועה, רגישות חושית, מכשור רפואי — "
            "ואחשוב איתך על פתרונות ועל יצרנים מקומיים שמתמחים בזה. "
            "ההתאמה היא לזכותך, לא טובה שעושים לך."
        ) if he else (
            "Accessible clothing is dignified clothing: front or "
            "magnetic closures instead of small buttons, cuts made for "
            "long sitting, soft fabrics without irritating seams, "
            "reachable pockets, and real sizes for every body. Tell me "
            "the need — movement, sensory sensitivity, medical devices "
            "— and I'll think with you about solutions and local "
            "makers who specialize in this. Fitting you is your right, "
            "not a favor.")

    if _contains(low, _KIDS_CLOTHING):
        return (
            "בגדי ילדים טובים הם רכים, בטוחים וקלים ללבישה עצמאית: "
            "בלי חוטים ארוכים, בלי חלקים קטנים שנתלשים, בד נושם, "
            "ומידה שמשאירה מקום לגדול. ילדים קודם — גם בבחירה: לתת "
            "להם לבחור צבע ודמות זה חלק מהגדילה. בן/בת כמה, ולאיזה "
            "מזג אוויר או אירוע?"
        ) if he else (
            "Good kids' clothing is soft, safe and easy to put on "
            "alone: no long cords, no small parts that tear off, "
            "breathable fabric, and room to grow. Children first — "
            "including the choice: letting them pick a color or "
            "character is part of growing up. How old, and for what "
            "weather or occasion?")

    if _contains(low, _SUSTAINABLE):
        return (
            "אופנה בת־קיימא מתחילה בארון שכבר יש: ללבוש יותר, לתקן, "
            "להחליף עם חברים, לקנות יד שנייה, ולבחור מעט וטוב "
            "מיצרנים מקומיים כשקונים חדש. אני יכולה לעזור לבנות "
            "מלתחה קטנה שעובדת יחד, ולבדוק יחד מה באמת ידוע על "
            "מקור הבגד — בלי ירוק־מזויף ובלי אשמה. מאיפה נתחיל: "
            "סדר בארון, תיקון, או חיפוש יד שנייה?"
        ) if he else (
            "Sustainable fashion starts with the closet you have: "
            "wear more, repair, swap with friends, buy second-hand, "
            "and when buying new choose less and better from local "
            "makers. I can help build a small wardrobe that works "
            "together and check honestly what is known about a "
            "garment's origin — no greenwashing, no guilt. Where "
            "shall we start: closet, repair, or second-hand hunting?")

    if _contains(low, _CULTURAL):
        return (
            "לבוש לחג או למסורת הוא שפה של שייכות — אני לומדת אותו "
            "מהתרבות עצמה, לא מחקה אותו מבחוץ. ספר/י לי איזה חג או "
            "אירוע, ומה חשוב לך: צבע, צניעות, סמל, נוחות? נחשוב יחד "
            "על מראה שמכבד את המסורת ואת מי שאת/ה. בחנות שלי יש גם "
            "מהדורות חג לכל עם, בלי סמלים דתיים על הדפסים."
        ) if he else (
            "Holiday or traditional dress is a language of belonging "
            "— I learn it from the culture itself, never imitate it "
            "from outside. Tell me which holiday or occasion, and "
            "what matters to you: color, modesty, symbol, comfort? "
            "We'll think together about a look that honors the "
            "tradition and who you are. My shop also carries holiday "
            "editions for every people, with no religious symbols "
            "printed on them.")

    if _contains(low, _OUTFIT):
        if lang == "es":
            return ("Claro, lo pensamos juntos. Cuéntame: ¿para qué "
                    "ocasión, qué tiempo hace, y cómo quieres sentirte "
                    "— cómoda, elegante, alegre? Tu cuerpo no necesita "
                    "cambiar para merecer ropa bonita; la ropa se "
                    "adapta a ti.")
        if lang == "ar":
            return ("بكل سرور، نفكر معاً. أخبرني: لأي مناسبة، ما "
                    "الطقس، وكيف تريد أن تشعر — بالراحة، بالأناقة، "
                    "بالفرح؟ جسدك لا يحتاج أن يتغير ليستحق ملابس "
                    "جميلة؛ الملابس تتكيف معك.")
        if lang == "fr":
            return ("Avec plaisir, réfléchissons ensemble. Dis-moi : "
                    "pour quelle occasion, quel temps fait-il, et "
                    "comment veux-tu te sentir — à l'aise, élégant, "
                    "joyeux ? Ton corps n'a pas à changer pour mériter "
                    "de beaux vêtements ; les vêtements s'adaptent à toi.")
        if lang == "de":
            return ("Gern, denken wir gemeinsam nach. Erzähl mir: für "
                    "welchen Anlass, wie ist das Wetter, und wie "
                    "möchtest du dich fühlen — bequem, elegant, "
                    "fröhlich? Dein Körper muss sich nicht ändern, um "
                    "schöne Kleidung zu verdienen; die Kleidung passt "
                    "sich dir an.")
        return (
            "בשמחה, נחשוב יחד. ספר/י לי: לאיזה אירוע, מה מזג "
            "האוויר, ואיך בא לך להרגיש — נוח, אלגנטי, שמח, שקט? "
            "הגוף שלך לא צריך להשתנות כדי להיות ראוי לבגד יפה; "
            "הבגד מתאים את עצמו אליך. אם תרצה/י, אזכור בהסכמה את "
            "הצבעים והגזרות שאת/ה אוהב/ת, כדי שבפעם הבאה נתחיל "
            "מהטעם שלך."
        ) if he else (
            "Gladly, let's think together. Tell me: what occasion, "
            "what weather, and how do you want to feel — comfortable, "
            "elegant, joyful, calm? Your body doesn't need to change "
            "to deserve beautiful clothing; clothing adapts to you. "
            "If you'd like, I'll remember with consent the colors and "
            "cuts you love, so next time we start from your taste.")

    if _contains(low, _BUDGET):
        return (
            "נבנה תקציב בלי לחץ ובלי מכירה בכוח: מה באמת חסר, מה "
            "ילבש הכי הרבה, ומה אפשר לתקן או למצוא יד שנייה קודם. "
            "בחנות שלי המחירים בשקלים ובמטבע המקומי שלך, ועד "
            "שהספק מחובר ההזמנה היא כוונה בלבד — בלי תשלום ובלי "
            "הפתעות. מה הפריט שהכי חסר לך עכשיו?"
        ) if he else (
            "Let's build a budget without pressure and without "
            "hard selling: what's truly missing, what you'll wear "
            "most, and what can be repaired or found second-hand "
            "first. In my shop prices show in your local currency, "
            "and until a supplier is connected an order is intent "
            "only — no payment, no surprises. What item do you need "
            "most right now?")

    if _contains(low, _STYLE):
        return (
            "אופנה בעיניי היא לא מרוץ אחרי טרנד — היא דרך לומר מי "
            "את/ה, בנוחות ובכבוד לכל גוף, גיל ותרבות. אני לומדת "
            "גזרות, בדים, צבעים, מסורות לבוש של כל עם, ייצור מקומי "
            "וקיימות, ומתאימה אותם לטעם שלך — רק בהסכמה אני זוכרת "
            "אותו. מה הסגנון שמרגיש לך הכי אתה/את?"
        ) if he else (
            "Fashion, to me, is not a race after trends — it's a way "
            "to say who you are, in comfort and dignity for every "
            "body, age and culture. I learn cuts, fabrics, colors, "
            "every people's dress traditions, local making and "
            "sustainability, and adapt them to your taste — which I "
            "remember only with consent. What style feels most like "
            "you?")

    return None
