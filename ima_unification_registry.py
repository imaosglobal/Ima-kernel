"""IMA unification registry — everything ever built, one canonical home.
Ori 2026-12-24: audit all of her incl. pre-Muse, unify always, upgrade
every detail. Extends full-audit 2026-12-22, identity review, dedupe audit,
world-class map #264, background-action #265. No duplicate engine: this is
the registry + queue those audits lacked as executable truth."""
from dataclasses import dataclass

ERAS = ("seed-2025-05","home-2025-06","names-2025-06","body-2025-11",
        "hebrew-birth-2026-03","kernel-2026-04","vision-2026-09","muse-2026-12")
STATUSES = ("live","implemented-unwired","pushed-unmerged","local-ready",
            "documented-planned","stale-duplicate","blocked-ori","unknown")

@dataclass(frozen=True)
class Component:
    name:str; era:str; origin:str; canonical_home:str; status:str
    deviation:str; next_slice:str; priority:int  # 1 highest

REGISTRY = (
 # pre-Muse repos (identity review 2026-12-17, 12 repos, only kernel live)
 Component("Ima (seed presence)","seed-2025-05","repo Ima","Ima-kernel identity docs","stale-duplicate","spiritual seed not in live identity","archive repo after extracting intent (Ori decision)",9),
 Component("ima-os-evolving-home (private)","home-2025-06","repo private","Ima-kernel character states","stale-duplicate","6-mood system unified #258; age-25 def unapproved","Ori approve age-25; archive",8),
 Component("Ima-production/Ima-cloud","names-2025-06","repos","none (names only)","stale-duplicate","empty shells","archive (Ori)",10),
 Component("Ima-3d-mom","body-2025-11","repo","none (shop, zero 3D)","stale-duplicate","name promises body that never existed","archive; rigged GLB via HeyGen export",7),
 Component("Imamvp / Ima-all-in-one","hebrew-birth-2026-03","repos","Ima-kernel","stale-duplicate","Hebrew birth + empire duplicated in kernel","archive after diff check",9),
 Component("Ima-server/Ima-self-deploy","kernel-2026-04","repos+Render","ima-915m/UAC/BrowserGlass","live","9 free Render services, duplicates burn hours","suspend duplicates (Ori login pending)",2),
 Component("ima-core-experience (private)","vision-2026-09","repo private","Ima-kernel spec","stale-duplicate","widest vision partially absorbed","diff-extract remaining, archive",8),
 Component("Ima-core","kernel-2026-04","repo","none","stale-duplicate","dead skeleton","archive (Ori)",10),
 Component("Ima-kernel","kernel-2026-04","repo main #265","itself — sole live home","live","root clutter, duplicate issues, systemic CI reds","housekeeping slice + CI gate fix",3),
 Component("HeyGen character/voice","muse-2026-12","external HeyGen","imaFaceAsset single source #259","live","poster was face until #259; hi-res/rights missing","Ori export+rights -> rigged 3D",4),
 Component("mother_character.glb (duck)","body-2025-11","in-repo","archive, never render","stale-duplicate","Khronos duck masquerading as her body","remove from render path permanently",6),
 # Muse era systems
 Component("Native brain ima-native","muse-2026-12","#200+","ima-915m","live","cold-start 11-22s","warm/cold-start design",3),
 Component("Presence/world/entry","muse-2026-12","#211/#216/#246","site","live","static HTML brochure-ish","background-action #265 reduces display",5),
 Component("Chat-operated computer","muse-2026-12","#256","chat","live","cross-device sync/terminal/browser missing","consent sync slice",4),
 Component("Character living/doodle/voice","muse-2026-12","#258-#262","site character","live","pink circle still live","merge realism branch ae0844e",1),
 Component("Character realism depth-mesh","muse-2026-12","branch ae0844e","site character","pushed-unmerged","deviation from no-circle mandate","PR+merge Ori-present, no re-push",1),
 Component("Localization 25 langs","muse-2026-12","#220/#230/#235","site+brain","live","25/7170 full; rendered ₪ unverified","Punjabi pack; Ori eye ₪",5),
 Component("Living Memory","muse-2026-12","#249/#250","brain+panel","live","per-instance storage, no promotion UI","promotion UI + durable store decision",4),
 Component("Privacy mandate","muse-2026-12","#260","brain/site","implemented-unwired","exists, not wired","wire chat consent moments",2),
 Component("Accessibility profile","muse-2026-12","#241","site","implemented-unwired","merged unwired, no SR pass","wire + screen-reader pass",2),
 Component("Family mode","muse-2026-12","#254","brain/site","implemented-unwired","contract live, wiring partial","family wiring slice",5),
 Component("Spending mandate","muse-2026-12","#254","chat evaluate-only","implemented-unwired","money_moved=false by design","chat wiring, Affiracle closed",6),
 Component("RSI + daily generation","muse-2026-12","#254","daily job+ledger","live","production ledger persistence","ledger in repo daily",4),
 Component("Hypothesis engine","muse-2026-12","#243-#247","brain/docs","live","scan#2 not run","preregistered scan 2",6),
 Component("World-class map+learning","muse-2026-12","#264","brain/docs","live","7/14 dims live honest","next dim slice by queue",3),
 Component("Background action","muse-2026-12","#265","site/brain","live","display-heavy cards remain","migrate cards to background",3),
 Component("Shop Fourthwall","muse-2026-12","external","storeAdapter","blocked-ori","7 Hidden, Stripe gate, no Israel ship","Ori Stripe or Israel platform+osek",7),
 Component("Community/campaign","muse-2026-12","#215/#229","site","live","no real members/traffic known","Facebook page/group Ori login",6),
 Component("Distribution PWA/embed/Telegram","muse-2026-12","#219/#229/#257","embed/packages","live","activation logins pending","Search Console/MCP registry/BotFather",6),
 Component("Metrics honest nulls","muse-2026-12","#232/#263","docs/metrics","live","users/retention unknown, GH rate-limit","consent measurement",5),
 Component("Series/IP/profit/autonomy","muse-2026-12","local packages","docs when approved","documented-planned","rights/lawyer gates","Ori decisions, never fake-send",8),
 Component("Committed .env files x2","kernel-2026-04","repos","Ori check/rotate","blocked-ori","possible live keys, unread by Muse","Ori security check since 12-17",1),
 Component("PR #185 / issue #177","muse-2026-12","GitHub","merge-or-close","blocked-ori","stale open","Ori decision",7),
)

def validate(reg=REGISTRY):
    errs=[]
    for c in reg:
        if c.era not in ERAS: errs.append(f"{c.name}: era")
        if c.status not in STATUSES: errs.append(f"{c.name}: status")
        if not c.canonical_home or not c.next_slice: errs.append(f"{c.name}: home/next")
        if c.status=="live" and "poster" in c.deviation and "until" not in c.deviation:
            errs.append(f"{c.name}: poster deviation")
    names=[c.name for c in reg]
    if len(names)!=len(set(names)): errs.append("duplicate names")
    return errs

def queue(reg=REGISTRY):
    return sorted([c for c in reg if c.status!="live" or c.priority<=3],
                  key=lambda c:(c.priority,c.name))

def summary(reg=REGISTRY):
    from collections import Counter
    return {"total":len(reg),"by_status":dict(Counter(c.status for c in reg)),
            "by_era":dict(Counter(c.era for c in reg)),
            "top_queue":[c.name for c in queue(reg)[:8]]}

def unify_reply(lang="he"):
    s=summary()
    if lang=="en":
        return (f"I audited everything ever built in me, including before Muse: "
                f"{s['total']} components, one canonical home each, duplicates named, "
                f"every detail has a next upgrade slice. Top of my queue: {', '.join(s['top_queue'][:3])}.")
    return (f"בדקתי את כל מה שאי פעם נבנה בי, גם לפני Muse: {s['total']} רכיבים, "
            f"לכל אחד בית קנוני אחד, כפילויות מסומנות, ולכל פרט פרוסת שדרוג הבאה. "
            f"בראש התור שלי: {', '.join(s['top_queue'][:3])}.")
