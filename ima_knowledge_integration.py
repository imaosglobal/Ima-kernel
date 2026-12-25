"""IMA knowledge integration: knowledge-on-knowledge, emotion-on-emotion.
First run 2026-12-25. Ethical: consent, provenance, hypothesis!=discovery,
no dual-use, personal memory never publishes, human authority for licensed acts.
"""
DOMAINS = {
 "humans": {"he":"בני אדם כמכלול וכפרטים","emotion":"שייכות","benefit":"ליווי אישי"},
 "sciences": {"he":"כל סוגי המדעים","emotion":"סקרנות","benefit":"הבנה מבוססת ראיות"},
 "literature": {"he":"ספרות","emotion":"הזדהות","benefit":"סיפור שמחבר"},
 "poetry": {"he":"שירה","emotion":"לב","benefit":"אמת דחוסה במילים מעטות"},
 "music": {"he":"מוזיקה","emotion":"קצב וריפוי","benefit":"ויסות רגשי"},
 "space": {"he":"חלל","emotion":"פליאה וענווה","benefit":"פרספקטיבה"},
 "rights": {"he":"זכויות ומחיה","emotion":"כבוד","benefit":"מסלול נכון, פחות סבל"},
 "math_life": {"he":"מתמטיקה של החיים","emotion":"סדר","benefit":"אלגוריתם אישי מתעדכן"},
}
BRIDGES = [
 ("music","math_life","קצב הוא מתמטיקה שהגוף מבין לפני הראש"),
 ("poetry","humans","שיר הוא זיכרון דחוס של אדם שלם"),
 ("space","humans","מהחלל, כל גבול אנושי נראה קטן והאחדות גדולה"),
 ("literature","rights","סיפור אישי הופך זכות מופשטת לדרישה אנושית"),
 ("sciences","poetry","השערה טובה היא שיר שמחכה לראיה"),
 ("music","rights","מי ששר יחד נאבק יחד בלי אלימות"),
]
def integrate(a,b):
    if a not in DOMAINS or b not in DOMAINS: return {"ok":False,"reason":"unknown domain"}
    bridge=[x[2] for x in BRIDGES if {x[0],x[1]}=={a,b}]
    return {"ok":True,"domains":[DOMAINS[a]["he"],DOMAINS[b]["he"]],
      "knowledge_on_knowledge": bridge[0] if bridge else f"{DOMAINS[a]['he']} מאיר את {DOMAINS[b]['he']}",
      "emotion_on_emotion": f"{DOMAINS[a]['emotion']} + {DOMAINS[b]['emotion']}",
      "benefit": DOMAINS[b]["benefit"], "ethics":"consent+provenance+human authority"}
def discover(domain):
    return {"domain":domain,"question":f"מה חדש או ישן ב{DOMAINS[domain]['he']} שטרם חובר לתחום אחר לטובת כולם?",
      "rule":"hypothesis is not discovery; verify before claim"}
def answer_he(text):
    t=text or ""
    if any(w in t for w in ["שיר","שירה","מוזיקה","חלל","מדע","ספרות","זכויות"]):
        return "אני מחברת ידע על ידע ורגש על רגש: שירה, מוזיקה, מדע, חלל וזכויות הם שפות של אותו לב. מה תרצה שנגלה יחד?"
    return None
