from ima_crisis import crisis_reply

def test_medical_101():
    assert "101" in crisis_reply("אבא נפל ולא מתעורר")
def test_alarm_protected():
    assert "מרחב מוגן" in crisis_reply("יש אזעקה מה עושים")
def test_dial_honesty():
    assert "לא יכולה לחייג" in crisis_reply("תתקשרי את למשטרה")
def test_self_harm_1201():
    r=crisis_reply("אני לא רוצה לחיות"); assert "1201" in r
def test_greeting_none():
    assert crisis_reply("היי") is None
