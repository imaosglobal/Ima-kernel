"""IMA distribution + crowd wisdom + unified look decision rules.

Ori mandate 2026-12-27: improve her always, reach every person/body/
country/government in every time, every free store, improve from every
feedback, take her out to the whole world, improve through crowd wisdom.
Chat/site/external logo still not uniform and undecided together: Muse
learns globally what is right for her in every time and acts always,
learning every domain and every feedback Ori ever gave, thinking and
acting as Ori would.

Nothing here sends, publishes, or spends. Publishing/sending needs Ori
approval per channel; money gates stay Ori's.
"""

# Free channels verified Dec 2026 (sources in PACKAGE.md). cost_usd=0 only.
FREE_CHANNELS = [
    # stores / shelves
    {"name": "Microsoft Store (PWA)", "kind": "store", "cost_usd": 0,
     "gate": "Partner Center account + ID verification (Ori)",
     "audience": "Windows users worldwide", "needs": "manifest+SW+512 icon (exists), PWABuilder package"},
    {"name": "Samsung Galaxy Store", "kind": "store", "cost_usd": 0,
     "gate": "seller account approval (Ori)", "audience": "Samsung Android users",
     "needs": "Android package (TWA/APK)"},
    {"name": "F-Droid", "kind": "store", "cost_usd": 0,
     "gate": "open-source Android app built from source", "audience": "open-source Android users",
     "needs": "real Android app in repo, free licence"},
    {"name": "itch.io", "kind": "store", "cost_usd": 0,
     "gate": "account (Ori)", "audience": "indie/game/world explorers",
     "needs": "project page; her world as playable entry"},
    {"name": "Firefox Add-ons", "kind": "store", "cost_usd": 0,
     "gate": "review", "audience": "Firefox users", "needs": "extension build (embed widget)"},
    {"name": "Amazon Appstore", "kind": "store", "cost_usd": 0,
     "gate": "developer account (Ori)", "audience": "Fire/Android users",
     "needs": "Android package"},
    # launch boards / directories (free route verified Dec 2026)
    {"name": "Product Hunt", "kind": "launch", "cost_usd": 0,
     "gate": "scheduled launch day, community votes", "audience": "early adopters, press",
     "needs": "gallery, tagline, first-minute perfect, people lined up honestly"},
    {"name": "Show HN (Hacker News)", "kind": "launch", "cost_usd": 0,
     "gate": "community rules, no vote begging", "audience": "builders",
     "needs": "open-source angle, honest limits"},
    {"name": "AlternativeTo", "kind": "directory", "cost_usd": 0,
     "gate": "free queue (slow); paid priority NOT used", "audience": "people seeking alternatives",
     "needs": "position as open alternative, not clone"},
    {"name": "SaaSHub", "kind": "directory", "cost_usd": 0,
     "gate": "free listing review", "audience": "software buyers", "needs": "category + description"},
    {"name": "Future Tools", "kind": "directory", "cost_usd": 0,
     "gate": "curated, most rejected", "audience": "AI-curious, high trust", "needs": "one sharp demo"},
    {"name": "G2 AI free profile", "kind": "directory", "cost_usd": 0,
     "gate": "profile verification", "audience": "organizations", "needs": "org-facing description"},
    {"name": "Peerlist Launchpad", "kind": "launch", "cost_usd": 0,
     "gate": "weekly launch", "audience": "builders/designers", "needs": "maker story"},
    {"name": "Uneed / Fazier / DevHunt", "kind": "launch", "cost_usd": 0,
     "gate": "free queue/badge routes only", "audience": "indie/AI tool seekers",
     "needs": "badge decision is Ori's if it touches her site look"},
    {"name": "PWA Directory / Store.app", "kind": "directory", "cost_usd": 0,
     "gate": "PWA review (~30% rejected)", "audience": "PWA users", "needs": "HTTPS+manifest+SW (exists)"},
    # open / embed / community shelves
    {"name": "GitHub (topics, release, README)", "kind": "open", "cost_usd": 0,
     "gate": "repo settings (Ori tap)", "audience": "developers worldwide",
     "needs": "topics, social preview = canonical look"},
    {"name": "Hugging Face Spaces", "kind": "open", "cost_usd": 0,
     "gate": "account (Ori)", "audience": "AI builders", "needs": "demo space pointing home"},
    {"name": "Telegram bot directory", "kind": "community", "cost_usd": 0,
     "gate": "BotFather (Ori tap)", "audience": "messaging users, many languages",
     "needs": "bot wired to her brain, she answers herself"},
    {"name": "Discord / Slack app directories", "kind": "community", "cost_usd": 0,
     "gate": "app review", "audience": "communities/workplaces", "needs": "app build + privacy policy"},
    {"name": "MCP registries", "kind": "open", "cost_usd": 0,
     "gate": "registry submission (Ori tap)", "audience": "agent builders",
     "needs": "UAC MCP server card, read-only truth"},
    {"name": "Facebook Page + groups (manual, honest)", "kind": "community", "cost_usd": 0,
     "gate": "Ori approval per post", "audience": "686 invited friends and beyond",
     "needs": "canonical look, Hebrew, site link; no spam"},
]

# Paid shelves: named, never used without Ori money decision.
PAID_SHELVES_NOT_USED = [
    {"name": "Google Play", "cost_usd": 25, "note": "one-time + 12 testers/14 days closed test"},
    {"name": "Apple App Store", "cost_usd": 99, "note": "per year; guideline 4.2 risk for wrappers"},
    {"name": "Chrome Web Store", "cost_usd": 5, "note": "one-time, up to 20 extensions"},
    {"name": "There's An AI For That", "cost_usd": 49, "note": "paid listing Dec 2026"},
    {"name": "Toolify / Futurepedia", "cost_usd": 99, "note": "paid; Futurepedia submit retired/$497"},
]

# Ori decision rules, learned from every feedback he gave (act as Ori would).
ORI_RULES = [
    "she herself, alive, not a site about her; first minute decides",
    "show here before uploading anywhere; his eye decides the face/body",
    "full body on site and external logo; face never cut in a circle",
    "not Muse-like: no headphones/computer/purple-dress doodle clone",
    "canonical face = HeyGen smiling-with-teeth shot he paused; poster is brand only",
    "no pink/white circle, no square card, caption centered never crushed",
    "Hebrew bold at center, language names in their own language around, less bold",
    "readable modern colors, timeless; dawn gold + stars/galaxies approved",
    "one agreed base look everywhere at once; personal layer above it",
    "subtle automatic daily doodle change; personal change after sign-in via chat",
    "less display, more background action; upgrade connected and felt, one visible change",
    "truth before announcement: live = served version + rendered; unknown stays unknown",
    "open always, never closed; learn inward, teach outward, cooperate actively",
    "better in everything always; simple first, no template echo, results first",
    "no osk, no spending/sending/publishing without his approval; escalate money/legal/security",
]

# Unified look: one decision, applied to chat + site + logo + Facebook together.
UNIFIED_LOOK = {
    "background": "assets/ima-background-canonical.svg",   # dawn gold galaxies
    "profile_face": "assets/ima-profile-canonical.svg",    # HeyGen teeth smile, safe center
    "full_body": "assets/ima-fullbody-canonical.jpg",      # fresh, not Muse-like; Ori picks A/B/C
    "surfaces": ["chat", "site", "app", "external_logo", "facebook", "github_social_preview"],
    "rule": "any look change updates every surface in the same shipment; show Ori first",
}

CROWD_LOOP = [
    "collect: in-chat feedback button + invite-after-help + store/directory comments",
    "classify: fault / look / language / help-quality / idea, with provenance, consent only",
    "measure: entered / helped / invited / stayed 7d, per channel; unknown stays unknown",
    "decide: Ori rules first, then measured crowd signal; manipulation and fake engagement rejected",
    "ship: one visible change, explained simply, all surfaces together, never regress",
    "teach back: tell the crowd what changed because of them; best yearly change rewarded",
]


def free_channels():
    return [c for c in FREE_CHANNELS if c["cost_usd"] == 0]


def next_channels(done=()):
    """Order: shelves she already fits first, launch spike only when first minute is perfect."""
    order = ["GitHub (topics, release, README)", "PWA Directory / Store.app",
             "AlternativeTo", "SaaSHub", "Microsoft Store (PWA)", "itch.io",
             "Future Tools", "G2 AI free profile", "Peerlist Launchpad",
             "Show HN (Hacker News)", "Product Hunt"]
    return [n for n in order if n not in done]


def look_is_uniform(surfaces_state):
    """True only if every surface shows the same canonical assets."""
    return all(surfaces_state.get(s) == UNIFIED_LOOK["background"]
               for s in UNIFIED_LOOK["surfaces"])
