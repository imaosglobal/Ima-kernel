# IMA Physical & Media Measurement Contract

## Principle

Measure the path from public encounter to real value, not exposure alone.

## Event chain

ENCOUNTER → OPEN → FIRST_ASK → USEFUL_VALUE → RETURN → SHARE_BY_CHOICE → PILOT_REQUEST → PAID_CONVERSION → VERIFIED_REVENUE

## Required dimensions

- channel
- placement/source
- campaign identifier
- timestamp
- destination
- event
- consent state
- evidence source
- verification state

## Unknown handling

No event evidence means UNKNOWN.

Never convert missing analytics into zero.

## QR/NFC convention

Use source-specific query parameters when supported by the destination:

- utm_source
- utm_medium
- utm_campaign
- utm_content

Example destination:

https://imaosglobal.github.io/Ima-kernel/?utm_source=physical&utm_medium=qr&utm_campaign=ima_global_2026&utm_content=poster

These parameters are measurement labels, not permission to infer identity.

## Revenue verification

Revenue becomes VERIFIED only when a payment, grant or other economic event is independently recorded by the appropriate system.

## Review cadence

Each channel is reviewed through:

PREPARED → CONNECTED → DELIVERING → MEASURED → VERIFIED → IMPROVED

The review must preserve negative results, failed placements and missing evidence.
