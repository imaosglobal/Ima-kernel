"""IMA free-first intelligence routing.

Native brain first, always, zero cost. Optional helpers are labeled,
disabled by default, and may only be genuinely free: on-device open
model, or a capped free tier with no card and no billing path.
No network calls, no keys, no signup in this module.
See docs/IMA_FREE_FIRST_INTELLIGENCE.md.
"""
from dataclasses import dataclass


@dataclass
class RouteDecision:
    provider: str          # "ima-native" or a labeled helper name
    cost: float            # always 0.0 in free-first mode
    reason: str
    helper: bool = False


class OnDeviceOpenModelAdapter:
    """Interface for a future on-device open model (WebGPU/WASM).

    Disabled by default; unavailable until a model is bundled and
    verified on real devices. PLANNED_NOT_LIVE.
    """
    name = "on-device-open-model"

    def __init__(self, enabled: bool = False, model_bundled: bool = False):
        self.enabled = enabled
        self.model_bundled = model_bundled

    def available(self) -> bool:
        return self.enabled and self.model_bundled


class FreeTierHelperAdapter:
    """Interface for a genuinely free, capped provider tier.

    Requires: no card on file, hard cap, Ori-approved signup.
    Disabled by default. PLANNED_NOT_LIVE.
    """
    name = "free-tier-helper"

    def __init__(self, enabled=False, card_on_file=False,
                 within_cap=False, signup_approved=False):
        self.enabled = enabled
        self.card_on_file = card_on_file
        self.within_cap = within_cap
        self.signup_approved = signup_approved

    def available(self) -> bool:
        return (self.enabled and self.signup_approved and self.within_cap
                and not self.card_on_file)


def route(native_can_answer: bool, on_device=None, free_tier=None,
          child_surface: bool = False) -> RouteDecision:
    """Free-first routing. Paid providers are never selected here."""
    if native_can_answer:
        return RouteDecision("ima-native", 0.0, "native brain answers first")
    if child_surface:
        return RouteDecision("ima-native", 0.0,
                             "children/family: helpers off, native + human escalation")
    if on_device is not None and on_device.available():
        return RouteDecision(on_device.name, 0.0,
                             "on-device open model, labeled helper", helper=True)
    if free_tier is not None and free_tier.available():
        return RouteDecision(free_tier.name, 0.0,
                             "capped free tier, no card, labeled helper", helper=True)
    return RouteDecision("ima-native", 0.0,
                         "no free helper available: honest native answer")
