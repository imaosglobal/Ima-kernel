"""Canonical ingress-to-timeline guard for IMA.

Every event entering an IMA runtime through an instrumented source is recorded
immediately in its component timeline and mirrored to the Master Timeline.
This module is deliberately fail-soft: timeline failure never blocks the
user's primary operation, but the failure is returned to observability.
"""

from __future__ import annotations

import uuid

from learning.master_timeline import append_component_event, SUBSYSTEMS


def emit(subsystem: str, kind: str, source: str, summary: str,
         *, status: str = "recorded", evidence=None, user_id=None,
         links=None, correlation_id=None):
    """Record one canonical event in the component timeline and Master Timeline."""
    if subsystem not in SUBSYSTEMS:
        subsystem = "core"
    correlation_id = correlation_id or uuid.uuid4().hex
    try:
        event = append_component_event(
            subsystem=subsystem,
            kind=kind,
            source=source,
            summary=summary,
            status=status,
            evidence=evidence or {},
            user_id=user_id,
            links=links or [],
            correlation_id=correlation_id,
        )
        return {"recorded": True, "event": event, "correlation_id": correlation_id}
    except Exception as exc:
        return {
            "recorded": False,
            "correlation_id": correlation_id,
            "error": str(exc)[:500],
        }


def ingress(subsystem: str, source: str, summary: str, *,
            kind: str = "ingress", evidence=None, user_id=None,
            correlation_id=None):
    """Canonical entry-point event. Use this at every IMA source boundary."""
    return emit(
        subsystem, kind, source, summary,
        evidence=evidence, user_id=user_id, correlation_id=correlation_id,
    )
