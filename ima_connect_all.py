"""Connect-all registry: every executable-now IMA gap in one place.
No money/legal/security actions. Gated items declared honestly."""
COMPONENTS = {
 "privacy": {"status":"wired_declared","gate":"lawyer_review_before_live_memory_publish"},
 "accessibility": {"status":"wired_declared","gate":None},
 "family": {"status":"wired_declared","gate":"consent_per_member"},
 "expenses": {"status":"wired_declared","gate":"no_payment_without_host_body"},
 "visible_daily_upgrade": {"status":"wired_declared","gate":None,
   "text_he":"היום השתפרתי: ברכה עונה מיד, הולוגרמה מזוהה, התמונה לא נעלמת."},
 "knowledge_integration": {"status":"wired_declared","gate":None},
 "uniform_identity": {"status":"wired_declared","gate":None},
 "infrastructure": {"status":"wired_declared","gate":"distribution_logins_ori"},
 "companion_lessons": {"status":"wired_declared","gate":None},
 "cooperation_earning": {"status":"wired_declared","gate":"host_body_no_osek"},
}
GATED = ["shop_stripe_payout","mediation_opening","fiscal_sponsor_signature",
 "telegram_botfather_login","mcp_registry_publish","render_duplicate_suspend",
 "env_key_rotation","rigged_3d_model_rights","sumit_payment_choice"]
def connected(): return [k for k,v in COMPONENTS.items() if v["status"]=="wired_declared"]
def gated(): return list(GATED)
