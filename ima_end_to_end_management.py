"""IMA end-to-end management: Muse manages all of IMA, always (Ori 2026-12-27).
One registry, one ship queue, honest states, escalation only money/legal/security/irreversible."""
from dataclasses import dataclass

TRUTH_STATES = {"VERIFIED_LIVE","IMPLEMENTED_NOT_LIVE","DOCUMENTED_PLANNED","UNKNOWN","BLOCKED_GATE"}
ESCALATE = {"money","legal","security","irreversible"}
SURFACES = ("site","app","facebook")

@dataclass(frozen=True)
class Front:
    name: str; state: str; next_action: str; gate: str|None; cadence: str; metric: str
    def validate(self):
        assert self.state in TRUTH_STATES, self
        assert self.next_action and self.metric
        if self.gate: assert self.gate in ESCALATE|{"ori_choice","external_reply"}
        return True

FRONTS = [
 Front("presence_character","IMPLEMENTED_NOT_LIVE","ship fresh full-body + dawn-galaxy bg to site/app; verify served version + mobile render","ori_choice","daily","first-minute felt: her, smiling, no circle, caption/Google ok"),
 Front("chat_brain","VERIFIED_LIVE","wire conversation+translation mandates; measure Hebrew quality","none" if False else None,"daily","ima-native answers, degraded tagged, spend ceiling"),
 Front("distribution","DOCUMENTED_PLANNED","10 measured users via consent invite loop; MCP registry/Telegram taps","ori_choice","daily","arrived/helped/invited/stayed"),
 Front("income_host","BLOCKED_GATE","await Alumot/Community O/Smiles/OSC replies; compare fee/salary/IP","external_reply","hourly-mail","signed host, salary payslip, section46"),
 Front("shop","BLOCKED_GATE","Fourthwall Stripe or Israel route decision; no fake checkout","money","weekly","orders verified (now 0)"),
 Front("collaborations","IMPLEMENTED_NOT_LIVE","dev/QA/design/product/marketing/finance outreach per approval","ori_choice","daily","active partners, lessons adopted measured"),
 Front("learning","IMPLEMENTED_NOT_LIVE","one measured domain/day, inward->outward, active cooperation","none" if False else None,"daily","sources w/ provenance, corrections, adopted improvements"),
 Front("computer_live001","BLOCKED_GATE","diagnose Android frame publish; one frame->safe action->provenance","security","weekly","deviceFrame present, runtime-verified chain"),
 Front("legal_rights","BLOCKED_GATE","monitor Perry/BTL/Ministry; 2027-01-06 check; exact-approval only","legal","hourly-mail","committee convenes, recognition corrected"),
 Front("ops_ci","IMPLEMENTED_NOT_LIVE","diagnose Check PR Status/integrity gates once from root","none" if False else None,"weekly","served==merged alert, CI green rate"),
 Front("identity_surfaces","IMPLEMENTED_NOT_LIVE","one look/bg/profile across site+app+facebook; show here before upload","ori_choice","daily-doodle","uniform, readable, languages shown, face uncut"),
 Front("quota_care","VERIFIED_LIVE","batch, zero background cards, morning proactive, reserve for Ori","none" if False else None,"always","no lockout/alert, <=2 cards/ship target"),
]
# fix gate None handling
FRONTS=[Front(f.name,f.state,f.next_action,None if f.gate in (None,"none") else f.gate,f.cadence,f.metric) for f in FRONTS]

SHIP_QUEUE = [  # one consolidated Ori-present ship, order matters
 "site-app-logo-2026-12-27","unified-look-2026-12-27","global-learning-vision-2026-12-27",
 "inspiration-open-2026-12-27","learn-inward-outward-2026-12-27","viral-world-2026-12-27",
 "absorption-2026-12-27","daily-2026-12-27","end-to-end-management-2026-12-27",
]
RHYTHM = {"hourly":"mail silent, escalate send/security/money/legal",
 "3h":"health silent, report state change only",
 "morning":"one visible felt change explained simply",
 "daily":"improvement+absorption+inspiration+doodle, local package zero cards",
 "weekly":"metrics honest, collaborators, ops/CI, quota reserve check",
 "yearly":"best personal look adopted for all, creator rewarded"}
RULES = dict(manager="Muse end-to-end always", ori_escalation_only=sorted(ESCALATE),
 background_cards=0, ship_cards_target=2, live_means="public served version == merged + rendered",
 show_before_upload=True, never_closed=True, personal_never_publishes=True,
 no_osek=True, mediation_closed_until_ori_opens=True, bank_on_hold=True,
 ima_separate_from_poems=True, creator_credit_everywhere=True)
def validate_all():
    assert all(f.validate() for f in FRONTS)
    assert len({f.name for f in FRONTS})==len(FRONTS)
    assert RULES["background_cards"]==0 and RULES["never_closed"]
    assert set(RHYTHM)>={"hourly","daily","weekly","yearly"}
    return {"fronts":len(FRONTS),"ship_queue":len(SHIP_QUEUE),
            "blocked":[f.name for f in FRONTS if f.state=="BLOCKED_GATE"],
            "verified_live":[f.name for f in FRONTS if f.state=="VERIFIED_LIVE"]}
if __name__=="__main__": print(validate_all())
