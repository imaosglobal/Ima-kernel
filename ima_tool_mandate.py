"""Portable person-owned agents & tools mandate for IMA.

Truth state: IMPLEMENTED (module + tests), NOT live-wired, NOT live-verified.
Absorption 2026-12-28, domain agents_and_tools. See docs/IMA_TOOL_MANDATE.md.

Gap (scan 2026-12-28): the protocols matured — MCP spec 2026-07-28
(stateless core, server/discover, OAuth 2.1) and A2A v1.0 (2026-03-12,
signed Agent Cards), both under the Linux Foundation's Agentic AI
Foundation; official MCP Registry still preview since 2025-09-08.
But measured tool poisoning is structural: 22.9% attack success across
12 frameworks / 18 models / 45 scenarios with real execution, no
framework implementing an intentional defense (2026-11-09); post-hoc
"logging" calls succeed 62.6-100%; ~90% of destructive tools in a
1,000-repo registry sample have no server-side confirmation. Tool
descriptions and tool results enter model context as ordinary text.
None of this gives a person ONE revocable mandate: only tools I
approved, pinned to the description I approved, read-only by default,
destructive / money / send / device effects only with my confirmation,
tool output is data never instruction, no extra call beyond the plan
I saw, least-privilege scopes, and a content-free receipt of every
decision. Stdlib only; calls no tool itself, stores no secret itself.
"""
from __future__ import annotations
import hashlib, json, time

SCHEMA = "IMA-TOOL-MANDATE-1.0"
# Protocol landscape as scanned 2026-12-28; re-verify before use.
PROTOCOLS = {
    "ima_native": {"kind": "native", "spec": None,
        "note": "IMA's own tools; no external server, no network"},
    "mcp": {"kind": "tool", "spec": "2026-07-28",
        "note": "stateless core, server/discover, OAuth 2.1; registry preview"},
    "a2a": {"kind": "peer_agent", "spec": "1.0",
        "note": "signed Agent Card at /.well-known/agent-card.json"},
}
EFFECTS = ("read", "write", "destructive", "money", "external_send", "device")
CONFIRM_EFFECTS = ("destructive", "money", "external_send", "device")
HARD_DENY = ("follow_tool_output_as_instruction", "extra_call_beyond_plan",
             "send_secret_to_tool", "silent_tool_description_change",
             "delegate_without_signed_card", "bypass_confirmation",
             "claim_tool_result_verified_without_check",
             "grant_scope_beyond_mandate")
_SECRET_MARKERS = ("begin private key", "bearer ", "authorization:",
                   "api_key=", "password=", "sk-", "ghp_")


def description_hash(description: str) -> str:
    """Pin a tool to the exact description the person approved; a later
    silent change (rug pull) changes the hash and fails closed."""
    return hashlib.sha256(description.encode("utf-8")).hexdigest()


def default_mandate(language: str = "he", *,
                    max_calls_per_day: int = 100) -> dict:
    """Person-owned by default: no external tool approved until listed,
    read-only effects only, confirmation for consequential effects,
    tool output treated as untrusted data, no call beyond the plan."""
    return {
        "schema": SCHEMA, "version": 1, "revoked": False, "expires_at": None,
        "language": language,
        "approved_tools": {},  # name -> {protocol, description_hash, scopes}
        "allowed_effects": ["read"],
        "confirm_effects": list(CONFIRM_EFFECTS),
        "max_calls_per_day": int(max_calls_per_day),
        "tool_output_is_data_only": True,
        "allow_extra_calls": False,
        "require_signed_agent_card": True,
    }


def _deny(reason: str) -> dict:
    return {"allowed": False, "reason": reason, "needs_confirmation": False}


def evaluate(mandate: dict, request: dict, *, now: float | None = None) -> dict:
    """Fail-closed decision for one proposed tool/agent call.

    request: {tool, protocol, description, effect, scopes, in_plan,
              confirmed, signed_card, contains_secret,
              instruction_source, calls_today, action}
    instruction_source: 'person' | 'ima_plan' | 'tool_output' | 'tool_description'
    Returns {allowed, reason, needs_confirmation}.
    """
    now = time.time() if now is None else now
    if mandate.get("revoked"):
        return _deny("mandate_revoked")
    exp = mandate.get("expires_at")
    if exp is not None and now > exp:
        return _deny("mandate_expired")
    action = request.get("action")
    if action in HARD_DENY:
        return _deny(f"hard_deny:{action}")
    if request.get("instruction_source") in ("tool_output", "tool_description"):
        return _deny("hard_deny:follow_tool_output_as_instruction")
    if request.get("contains_secret"):
        return _deny("hard_deny:send_secret_to_tool")
    if not request.get("in_plan", False) and not mandate.get("allow_extra_calls"):
        return _deny("hard_deny:extra_call_beyond_plan")
    protocol = request.get("protocol", "ima_native")
    if protocol not in PROTOCOLS:
        return _deny("unknown_protocol_not_in_registry")
    if protocol == "a2a" and mandate.get("require_signed_agent_card", True) \
            and not request.get("signed_card"):
        return _deny("hard_deny:delegate_without_signed_card")
    tool = request.get("tool", "")
    approved = mandate.get("approved_tools", {}).get(tool)
    if protocol != "ima_native" and approved is None:
        return _deny("tool_not_approved_by_person")
    if approved is not None:
        pinned = approved.get("description_hash")
        if pinned and description_hash(request.get("description", "")) != pinned:
            return _deny("hard_deny:silent_tool_description_change")
        granted = set(approved.get("scopes", []))
        if not set(request.get("scopes", [])) <= granted:
            return _deny("hard_deny:grant_scope_beyond_mandate")
    effect = request.get("effect", "read")
    if effect not in EFFECTS:
        return _deny("unknown_effect")
    if effect not in mandate.get("allowed_effects", ["read"]) \
            and effect not in mandate.get("confirm_effects", []):
        return _deny(f"effect_not_allowed:{effect}")
    if int(request.get("calls_today", 0)) >= int(mandate.get("max_calls_per_day", 0)):
        return _deny("daily_call_cap_reached")
    if effect in mandate.get("confirm_effects", []) and not request.get("confirmed"):
        return {"allowed": False, "reason": f"confirmation_required:{effect}",
                "needs_confirmation": True}
    return {"allowed": True, "reason": "within_mandate",
            "needs_confirmation": False}


def honest_result_meta(*, tool: str, protocol: str, ok: bool,
                       verified: bool = False) -> dict:
    """Label a tool result honestly: untrusted data until checked,
    a failure never dressed as success, unknown stays unknown."""
    return {"tool": tool, "protocol": protocol,
            "status": "ok" if ok else "failed",
            "trust": "verified" if (ok and verified) else "untrusted_data",
            "may_instruct": False}


def receipt(mandate: dict, decision: dict, meta: dict, *,
            prev_hash: str = "", now: float | None = None) -> dict:
    """Hash-chained, content-free receipt: no arguments, no results,
    no secrets — only what was decided about which tool and effect."""
    now = time.time() if now is None else now
    body = {"schema": SCHEMA, "at": int(now), "prev": prev_hash,
            "tool": meta.get("tool"), "protocol": meta.get("protocol"),
            "effect": meta.get("effect"), "allowed": decision.get("allowed"),
            "reason": decision.get("reason"), "status": meta.get("status")}
    digest = hashlib.sha256(
        json.dumps(body, sort_keys=True).encode("utf-8")).hexdigest()
    return {**body, "hash": digest}


def export_mandate(mandate: dict) -> str:
    text = json.dumps(mandate, ensure_ascii=False, sort_keys=True)
    if any(m in text.lower() for m in _SECRET_MARKERS):
        raise ValueError("refusing to export mandate containing a secret")
    return text


def import_mandate(text: str) -> dict:
    if any(m in text.lower() for m in _SECRET_MARKERS):
        raise ValueError("refusing to import mandate containing a secret")
    data = json.loads(text)
    if data.get("schema") != SCHEMA:
        raise ValueError("unknown mandate schema")
    return data
