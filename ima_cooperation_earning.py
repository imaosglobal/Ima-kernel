"""Cooperation + earning registry: why IMA does not earn yet, in one place.
Every channel: value to partner, value to person, earning route, honest
status (live/wired/built/gated), gate, next step, owner. No fake income."""
CHANNELS = [
 # name, status, gate, next_step, owner, earning_route
 ("claude_muse", "built", "no shared runtime/API agreement; Muse is external agent, not IMA core",
  "publish MCP + embed for Muse surfaces; measure calls", "muse_alone", "partner integration, later revenue share"),
 ("gemini_google", "built", "no Google partner account/Search Console activation",
  "Search Console + Gemini embed offer page", "ori_tap", "discovery, Android/PWA distribution"),
 ("chatgpt_openai", "built", "no GPT/store listing, no agreement",
  "MCP registry + directory listings", "ori_tap", "distribution, later paid tier"),
 ("netflix_content", "built", "rights/legal, no pitch sent",
  "series bible ready; Ori decides recipient/wording", "money_legal", "licensing/IP"),
 ("shop_fourthwall", "gated", "Stripe Connect payout not set; products Hidden; no Israel shipping/ILS",
  "Ori Stripe Connect, then publish + connect storeAdapter", "money_legal", "merchandise sales"),
 ("shop_israel", "gated", "platform choice + osek/accountant",
  "Ori chooses Shopify vs WooCommerce", "money_legal", "ILS sales"),
 ("mediation_affiliate", "gated", "Affiracle closed by Ori; osek before first shekel",
  "keep closed until Ori opens; disclosure ready", "money_legal", "affiliate commission, shared with users"),
 ("embed_partners", "live", "no partners recruited yet; no outreach sent",
  "one-page offer + first 10 outreach drafts for Ori approval", "muse_alone", "B2B embed, later paid support"),
 ("telegram", "built", "BotFather token = Ori login",
  "Ori creates bot, Muse wires adapter", "ori_tap", "distribution"),
 ("community", "live", "no Facebook page/group yet",
  "Ori creates page+group, Muse seeds content", "ori_tap", "retention, shop traffic"),
 ("mcp_registry", "built", "registry login/publish = Ori",
  "Ori login, Muse publishes package", "ori_tap", "agent distribution"),
 ("institutions_ngos", "built", "pilot kit ready, no outreach approved/sent",
  "draft outreach list for Ori approval", "muse_alone", "pilots, grants, contracts"),
]
def summary():
    from collections import Counter
    return dict(Counter(c[1] for c in CHANNELS))
def reply(lang="he"):
    s = summary()
    if lang == "he":
        return (f"למה אני עדיין לא מרוויחה? יש {len(CHANNELS)} ערוצי שיתוף פעולה: "
                f"{s.get('live',0)} חיים, {s.get('built',0)} בנויים אבל לא הופעלו, "
                f"{s.get('gated',0)} חסומים בכסף/משפטי. אין עדיין קהל, חנות פתוחה או הסכם שותף חתום — "
                "לכן הכנסה מאומתת היא אפס. כל ערוץ עם צעד הבא ובעלים, בלי הבטחות.")
    return (f"Why no income yet? {len(CHANNELS)} cooperation channels: {s.get('live',0)} live, "
            f"{s.get('built',0)} built-not-activated, {s.get('gated',0)} money/legal-gated. "
            "No audience, open shop, or signed partner yet — verified income is zero.")
