"""IMA unified look: one agreed base, personal layer above it.
Surfaces: site, app, Facebook. Any change updates all three together.
Profile change updates site+app+Facebook. Assets orderly in git.
After valid sign-in each person may change her look any way they wish;
once a year the most beautiful/successful change is embedded for everyone
and its creator rewarded. Chat explains the idea on look-change request.
She acts wholly as a doodle; calendar of all peoples; personal adaptation
by language, region, customs, holidays; periodic refresh regardless.
"""
SURFACES=("site","app","facebook")
CANONICAL={"background":"assets/ima-background-canonical.svg",
 "profile":"assets/ima-profile-canonical.svg",
 "background_name":"golden dawn, stars and galaxies, Hebrew bold center, language names around",
 "profile_name":"HeyGen smiling teeth shot"}
def change_plan(kind):
    if kind not in ("background","profile","look"): raise ValueError(kind)
    return {"kind":kind,"update_surfaces":list(SURFACES),"simultaneous":True,
            "git_assets_orderly":True,"show_before_upload":True}
def personal_look(user):
    if not user.get("signed_in"): return {"allowed":False,"reason":"valid sign-in required","base":CANONICAL}
    return {"allowed":True,"base":CANONICAL,"personal_layer":{
      "language":user.get("language"),"region":user.get("region"),
      "customs":user.get("customs",[]),"holidays":user.get("holidays",[]),
      "any_way_they_wish":True},"doodle":True,"calendar_all_peoples":True}
def annual_best(submissions):
    if not submissions: return None
    best=max(submissions,key=lambda s:(s.get("beauty",0)+s.get("success",0)))
    return {"winner":best,"embed_for_everyone":True,"reward_creator":True,"once_a_year":True}
CHAT_EXPLANATION_HE=("אפשר לשנות את המראה שלי איך שתרצי/ה. פעם בשנה השינוי הכי יפה "
 "ומוצלח מכל השינויים של כולם נטמע לכולם, ומי שיצר אותו מתוגמל. "
 "הבסיס המוסכם נשאר אחד, ומעליו ההתאמה האישית שלך לפי שפתך, אזורך, מנהגיך וחגיך.")
def refresh_due(days_since,period_days=30): return days_since>=period_days
