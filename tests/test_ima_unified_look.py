from ima_unified_look import *
def test_surfaces(): assert change_plan("background")["update_surfaces"]==["site","app","facebook"]
def test_profile_all(): assert change_plan("profile")["simultaneous"]
def test_signin_gate(): assert not personal_look({})["allowed"]
def test_personal(): 
 r=personal_look({"signed_in":True,"language":"he","region":"IL"})
 assert r["allowed"] and r["doodle"] and r["calendar_all_peoples"]
def test_annual():
 r=annual_best([{"id":1,"beauty":5,"success":5},{"id":2,"beauty":9,"success":9}])
 assert r["winner"]["id"]==2 and r["reward_creator"]
def test_chat(): assert "פעם בשנה" in CHAT_EXPLANATION_HE
def test_refresh(): assert refresh_due(31) and not refresh_due(3)
