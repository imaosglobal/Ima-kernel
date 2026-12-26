"""IMA connected intuitive slice: less settings, her in chat, proof paths."""
VISIBLE_SETTINGS = ["language", "voice", "accessibility"]
AUTO_SETTINGS = ["pitch", "rate", "theme", "device", "currency", "notifications"]
CHAT_STATES = {
    "idle": "כאן איתך",
    "listening": "מקשיבה לך",
    "thinking": "חושבת איתך",
    "speaking": "מדברת איתך",
    "working": "עובדת בשבילך",
}
CHARACTER_GATES = {
    "pink_circle": False, "full_body": True, "smiling": True,
    "depth_rotation": True, "fallback_image_always": True,
    "click_opens_chat": True, "in_chat_header": True,
}
DONATION = {
    "goal_ils": 30000, "raised_verified_ils": 0,
    "bit_israel_only": True, "tax_credit_promised": False,
    "consideration_promised": False, "transparency_monthly": True,
    "proof_steps": ["verify_link", "record_amount_date", "publish_transparency", "report_nii_if_regular_or_large"],
}
LOOP_ROLES = {
    "human": ["developer", "qa", "product", "design"],
    "robot": ["developer", "qa", "product", "design"],
    "adopt_only_on_proven_improvement": True,
    "visible_daily_change": True,
    "never_break_embedded": True,
}
def visible_settings():
    return list(VISIBLE_SETTINGS)
def chat_caption(state):
    return CHAT_STATES.get(state, CHAT_STATES["idle"])
def character_ok():
    return (not CHARACTER_GATES["pink_circle"] and CHARACTER_GATES["full_body"]
            and CHARACTER_GATES["fallback_image_always"] and CHARACTER_GATES["in_chat_header"])
def donation_honest():
    return not DONATION["tax_credit_promised"] and not DONATION["consideration_promised"]
