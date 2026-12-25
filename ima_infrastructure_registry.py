"""IMA infrastructure registry — one honest map of every layer under her.

Status values: live (connected, verified), ready (built, one activation
step), gated_login (Ori sign-in), gated_money (payment/legal entity),
planned. Earning is never claimed before a verified first shekel.
"""
LAYERS = [
    # layer, provider, status, traffic, earning, next_step, owner
    ("dns_domain", "github.io subdomain", "live", "address", "none", "own domain when entity exists", "ori_money"),
    ("cdn_hosting", "GitHub Pages + Fastly CDN", "live", "global edge", "none", "Cloudflare free plan in front", "ori_login"),
    ("backend", "Render ima-915m + UAC + BrowserGlass", "live", "api", "none", "suspend duplicate services", "ori_login"),
    ("search_indexing", "sitemap/hreflang/llms.txt live", "ready", "organic", "leads", "Search Console verify + submit", "ori_login"),
    ("mcp_registry", "MCP server live, package ready", "ready", "agents", "api_partners", "publish to MCP registry", "ori_login"),
    ("a2a_agents", "agent card planned", "planned", "agents", "api_partners", "publish agent card", "muse"),
    ("embed_widget", "ima-embed.js live 25 languages", "live", "host_sites", "licence", "first external embed", "ori_approve"),
    ("pwa_stores", "PWA manifest live, TWA ready", "ready", "installs", "store_sales", "Play $25 / Chrome $5", "ori_money"),
    ("telegram", "adapter ready", "ready", "messaging", "leads", "BotFather token", "ori_login"),
    ("cloud_credits", "Cloudflare/Google/Microsoft/AWS programs", "gated_login", "capacity", "cost_saved", "apply via fiscal sponsor entity", "ori_login"),
    ("affiliate_infra", "mediation engine built, closed by Ori", "ready", "commerce", "commission", "Ori opens + entity", "ori_approve"),
    ("payments", "Fourthwall hidden, Stripe not connected", "gated_money", "checkout", "shop", "Stripe Connect", "ori_money"),
    ("telecom_isp", "no carrier partnership", "planned", "preinstall", "revenue_share", "partner outreach draft", "ori_approve"),
    ("analytics", "consent-only measurement built", "ready", "proof", "none", "first measured visitor", "muse"),
]

def by_status(status):
    return [l for l in LAYERS if l[2] == status]

def summary():
    from collections import Counter
    return dict(Counter(l[2] for l in LAYERS))

def next_actions(owner=None):
    rows = [l for l in LAYERS if l[2] != "live"]
    if owner:
        rows = [l for l in rows if l[6] == owner]
    return [(l[0], l[5], l[6]) for l in rows]

def earning_layers():
    return [l[0] for l in LAYERS if l[4] not in ("none",)]

def answer_he():
    s = summary()
    return (f"אני מחוברת לתשתית: {s.get('live',0)} שכבות חיות, "
            f"{s.get('ready',0)} מוכנות להפעלה בלחיצה, "
            f"והשאר מחכות לכניסה או לגוף משפטי. "
            "תנועה אמיתית תבוא מהפצה והטמעות, הכנסה מהחנות, "
            "התיווך ורישוי ההטמעה — שקל ראשון רק כשיאומת.")
