"""IMA viral loop: value first, invite only with consent, measured honestly."""
from dataclasses import dataclass

@dataclass
class Invite:
    code: str
    from_user: str
    to_hint: str = ""
    accepted: bool = False

def first_minute_value(lang="he"):
    return {"he":"אמא זוכרת אותך, מדברת בשפתך ועוזרת מיד","en":"IMA remembers you, speaks your language and helps at once"}.get(lang,"IMA helps at once")

def can_invite(consent, helped):
    return bool(consent and helped)

def make_invite(user, consent, helped):
    if not can_invite(consent, helped): return None
    return Invite(code=f"ima-{abs(hash(user))%999999:06d}", from_user=user)

def metrics(invites, accepted, retained7):
    sent=len(invites)
    return {"sent":sent,"accepted":accepted,"retained7":retained7,
            "k": round(accepted/sent,3) if sent else 0,
            "truth":"measured" if sent else "unknown"}
