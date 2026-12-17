"""LIVE-001 presence layer: surface registry, consent, handoff, provenance.

IMA is identity + brain + memory + permissions + verification +
coordination, travelling between existing surfaces (Android, Chrome,
PWA, ChatGPT, Telegram, future surfaces). Surfaces provide eyes and
hands through adapters that declare capabilities honestly:
VERIFIED / PLANNED / UNKNOWN. Seeing never implies acting.

Pure stdlib. No device actions, no network, no personal data storage.
"""
from __future__ import annotations

import hashlib
import hmac
import secrets
import time
from dataclasses import dataclass, field

CAPABILITY_AXES = ("see_screen", "act", "chat", "voice", "files", "notifications")
TRUTH_STATES = ("VERIFIED", "PLANNED", "UNKNOWN")
LIFECYCLE = ("DISCOVERED", "ELIGIBLE", "AUTHORIZED", "ACTIVE", "VERIFIED", "REVOKED")
CONSEQUENTIAL = ("spend", "send", "delete", "device_control")


@dataclass
class Capability:
    axis: str
    truth: str = "UNKNOWN"
    lifecycle: str = "DISCOVERED"
    evidence: str = ""

    def __post_init__(self):
        if self.axis not in CAPABILITY_AXES:
            raise ValueError(f"unknown capability axis: {self.axis}")
        if self.truth not in TRUTH_STATES:
            raise ValueError(f"unknown truth state: {self.truth}")
        if self.lifecycle not in LIFECYCLE:
            raise ValueError(f"unknown lifecycle: {self.lifecycle}")
        if self.truth == "VERIFIED" and not self.evidence:
            raise ValueError("VERIFIED capability requires evidence")


@dataclass
class Surface:
    surface_id: str
    kind: str  # android | chrome | pwa | chatgpt | telegram | browserglass | future
    capabilities: dict = field(default_factory=dict)

    def declare(self, axis: str, truth: str = "UNKNOWN", evidence: str = "") -> Capability:
        cap = Capability(axis=axis, truth=truth, evidence=evidence)
        self.capabilities[axis] = cap
        return cap

    def can(self, axis: str) -> bool:
        cap = self.capabilities.get(axis)
        return bool(cap and cap.truth == "VERIFIED" and cap.lifecycle in ("ACTIVE", "VERIFIED"))


class SurfaceRegistry:
    def __init__(self):
        self._surfaces: dict[str, Surface] = {}

    def register(self, surface: Surface) -> Surface:
        self._surfaces[surface.surface_id] = surface
        return surface

    def get(self, surface_id: str) -> Surface | None:
        return self._surfaces.get(surface_id)

    def matrix(self) -> dict:
        """Honest capability matrix: every axis, every surface, truth state."""
        return {
            sid: {axis: (s.capabilities[axis].truth if axis in s.capabilities else "UNKNOWN")
                  for axis in CAPABILITY_AXES}
            for sid, s in self._surfaces.items()
        }


@dataclass
class ConsentScope:
    person_id: str
    surface_id: str
    axes: set = field(default_factory=set)
    consequential_mandate: set = field(default_factory=set)  # bounded, revocable
    revoked: bool = False

    def allows(self, axis: str) -> bool:
        return not self.revoked and axis in self.axes

    def allows_consequential(self, kind: str) -> bool:
        return not self.revoked and kind in self.consequential_mandate

    def revoke(self) -> None:
        self.revoked = True
        self.axes.clear()
        self.consequential_mandate.clear()


def authorize_action(surface: Surface, consent: ConsentScope, axis: str,
                     consequential: str | None = None) -> tuple[bool, str]:
    """Gate every observation/action. Returns (allowed, reason)."""
    if consent.revoked:
        return False, "consent_revoked"
    if consent.surface_id != surface.surface_id:
        return False, "consent_surface_mismatch"
    if not consent.allows(axis):
        return False, f"axis_not_consented:{axis}"
    if not surface.can(axis):
        return False, f"capability_not_verified:{axis}"
    if consequential:
        if consequential not in CONSEQUENTIAL:
            return False, f"unknown_consequential:{consequential}"
        if not consent.allows_consequential(consequential):
            return False, f"consequential_needs_approval:{consequential}"
    return True, "authorized"


@dataclass
class HandoffToken:
    """Short-lived, single-purpose session continuity across surfaces.

    Carries no personal data; only proves the same IMA session may
    continue on another surface. Revocable by expiry or denylist.
    """
    token_id: str
    person_id: str
    from_surface: str
    to_surface: str
    expires_at: float
    _secret: str = field(default_factory=lambda: secrets.token_hex(16), repr=False)

    @classmethod
    def issue(cls, person_id: str, from_surface: str, to_surface: str,
              ttl_seconds: int = 300) -> "HandoffToken":
        return cls(token_id=secrets.token_hex(8), person_id=person_id,
                   from_surface=from_surface, to_surface=to_surface,
                   expires_at=time.time() + ttl_seconds)

    def signature(self) -> str:
        msg = f"{self.token_id}:{self.person_id}:{self.from_surface}:{self.to_surface}:{self.expires_at}"
        return hmac.new(self._secret.encode(), msg.encode(), hashlib.sha256).hexdigest()

    def valid(self, to_surface: str, signature: str) -> bool:
        return (to_surface == self.to_surface and time.time() < self.expires_at
                and hmac.compare_digest(signature, self.signature()))


@dataclass
class ProvenanceEvent:
    surface_id: str
    axis: str
    scope: str
    evidence: str
    verification: str = "UNKNOWN"  # VERIFIED only with observed result
    timestamp: float = field(default_factory=time.time)

    def __post_init__(self):
        if self.verification == "VERIFIED" and not self.evidence:
            raise ValueError("VERIFIED event requires observed evidence")


def default_registry() -> SurfaceRegistry:
    """Registry seeded with honest 2026-12-17 truth states."""
    reg = SurfaceRegistry()
    site = reg.register(Surface("ima-web", "pwa"))
    site.declare("chat", "PLANNED", "native brain PR #200 + guest chat PR #197, merge pending")
    uac = reg.register(Surface("universal-action-core", "mcp"))
    uac.declare("chat", "VERIFIED", "get_ima_status live 2026-12-17")
    bg = reg.register(Surface("browserglass", "browserglass"))
    bg.declare("see_screen", "PLANNED", "service live, deviceFrame.present=false 2026-12-17")
    bg.declare("act", "PLANNED", "ima_device_action in code, no device verified live")
    for sid, kind in [("android", "android"), ("chrome", "chrome"),
                      ("chatgpt", "chatgpt"), ("telegram", "telegram")]:
        reg.register(Surface(sid, kind))
    return reg
