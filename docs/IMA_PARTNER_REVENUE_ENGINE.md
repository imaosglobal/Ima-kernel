# IMA — Internal Partner Revenue Engine

Updated: 2026-11-30

## Purpose

IMA now has a dedicated internal commercial layer inspired by the economic structure of strong loyalty ecosystems such as airline frequent-flyer programs.

It is **not** a copy of any airline program and it is not exposed as the public IMA identity.

## What the engine can recognize

1. **Partner access fees** — a partner pays for an agreed commercial relationship.
2. **Transaction revenue share** — IMA receives a contracted share of a verified transaction.
3. **Referral commission** — IMA receives a contracted commission for a verified referral that converts.
4. **Point sales** — partners can fund loyalty/reward units under an explicit agreement.
5. **Breakage** — expired/unredeemed rewards may be recognized only when the accounting/legal rules and the specific agreement permit it.

## What does NOT count as revenue

- page views
- chat opens
- sign-ins
- clicks
- recommendations
- unverified checkout pages
- simulated/test transactions
- user data by itself

## Internal flow

IMA user action
→ explicit consent where required
→ partner attribution
→ real external transaction
→ verified payment/conversion event
→ revenue event
→ commission/share calculation
→ ledger
→ reconciliation
→ reporting

## Loyalty loop

Partner funds value
→ IMA grants transparent rewards
→ user receives useful value
→ user chooses whether to engage
→ verified partner transaction
→ contracted revenue share
→ part of the economics can fund further user value

The reward system must never make IMA artificially indispensable.

## Guardrails

- No hidden sale of personal data.
- No revenue recognition without a verified economic event.
- No lending/insurance/financial intermediation unless the responsible licensed provider and legal path are explicitly configured.
- No automatic binding partner contract.
- No automatic spend.
- Consent, attribution and provenance remain inspectable.
- The user can decline commercial recommendations.
- Commercial optimization must not override IMA's human-agency and truth contracts.

## Current activation state

The calculation engine, agreement registry and database schema are present.

The external-money layer remains **unconfigured** until a real payment provider/webhook and a real partner agreement are connected. This is deliberate: IMA must not pretend simulated money is revenue.

## Strategic model

The important lesson from the airline example is not "sell points."

It is:

**Build a trusted relationship layer whose economic value comes from repeated, consented, measurable activity — while keeping the user-facing value real.**

For IMA, this can eventually span:
- software/services
- education
- travel and local services
- professional services
- accessibility
- creators
- ethical commerce
- cloud/tool partners
- research and institutional programs

The same engine can measure partner economics without turning the public IMA experience into an advertising wall.
