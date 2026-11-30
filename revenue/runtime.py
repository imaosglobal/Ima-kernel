"""Runtime bridge from verified billing events into IMA's partner revenue ledger."""

from __future__ import annotations

import os
import secrets
from decimal import Decimal

from api.database.supabase_rest import supabase_get, supabase_insert
from revenue.partner_engine import PartnerAgreement, PartnerRevenueEngine, RevenueEvent


def _agreement(row):
    return PartnerAgreement(
        partner_id=row["partner_id"],
        active=row.get("status") == "active",
        fixed_fee=Decimal(str(row.get("fixed_fee", 0))),
        transaction_share_bps=int(row.get("transaction_share_bps", 0)),
        referral_bps=int(row.get("referral_bps", 0)),
        point_unit_price=Decimal(str(row.get("point_unit_price", 0))),
        breakage_rate=Decimal(str(row.get("breakage_rate", 0))),
    )


def ingest_verified_event(payload: dict) -> dict:
    required = ["event_id", "event_type", "partner_id", "gross_amount", "currency"]
    missing = [key for key in required if payload.get(key) in (None, "")]
    if missing:
        raise ValueError("missing_fields:" + ",".join(missing))

    if payload.get("verified") is not True:
        raise ValueError("verified_event_required")

    if payload.get("consented") is not True:
        raise ValueError("required_consent_missing")

    existing = supabase_get(
        "revenue_events",
        {"event_id": f"eq.{payload['event_id']}", "select": "event_id,recognized_amount"},
    )
    if existing.get("status") == 200 and existing.get("data"):
        row = existing["data"][0]
        return {"ok": True, "idempotent": True, "event_id": row["event_id"], "recognized_amount": str(row["recognized_amount"])}

    partners = supabase_get(
        "revenue_partners",
        {"partner_id": f"eq.{payload['partner_id']}", "select": "*"},
    )
    if partners.get("status") != 200 or not partners.get("data"):
        raise ValueError("partner_not_configured")

    agreement = _agreement(partners["data"][0])
    engine = PartnerRevenueEngine([agreement])
    event = RevenueEvent(
        event_id=str(payload["event_id"]),
        event_type=payload["event_type"],
        partner_id=str(payload["partner_id"]),
        user_id=payload.get("user_id"),
        gross_amount=Decimal(str(payload["gross_amount"])),
        currency=str(payload["currency"]).upper(),
        verified=True,
        consented=True,
    )
    recognized = engine.calculate(event)

    result = supabase_insert(
        "revenue_events",
        {
            "event_id": event.event_id,
            "partner_id": event.partner_id,
            "user_id": event.user_id,
            "event_type": event.event_type,
            "gross_amount": str(event.gross_amount),
            "recognized_amount": str(recognized),
            "currency": event.currency,
            "verified": True,
            "consented": True,
            "source_event_id": payload.get("source_event_id"),
        },
    )
    if result.get("status", 500) >= 300:
        raise RuntimeError("revenue_ledger_write_failed")

    return {
        "ok": True,
        "idempotent": False,
        "event_id": event.event_id,
        "recognized_amount": str(recognized),
        "currency": event.currency,
    }


def status() -> dict:
    configured = bool(os.environ.get("IMA_REVENUE_INGEST_KEY"))
    return {
        "engine": "ready",
        "ingest_auth_configured": configured,
        "live_revenue_claim": False,
        "mode": "verified-events-only",
    }


def authorize_ingest(headers) -> bool:
    expected = os.environ.get("IMA_REVENUE_INGEST_KEY")
    supplied = headers.get("X-IMA-Revenue-Key")
    return bool(expected and supplied and secrets.compare_digest(supplied, expected))
