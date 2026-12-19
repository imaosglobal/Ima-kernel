# IMA Universal Intermediation — תיווך בכל תחום, בלי הוצאה

Updated: 2026-12-19. Ori directive: expand the brokerage engine
significantly to everything, free-first, ethical, profit shared with users.

## Audit first — what already existed (no duplicates)

- `docs/IMA_GLOBAL_AFFILIATE_HUB.md` — Affiracle/AliExpress surface, 8–12%.
- `revenue/partner_engine.py` + `docs/IMA_PARTNER_REVENUE_ENGINE.md` —
  calculation layer: partner fee, transaction share, referral, points.
- `docs/IMA_REVENUE_LIVE_REGISTRY_2026.md` — zero-cost routes, blockers.
- Arbitrage/Deal Hunter — gap calculation, not execution.
- Profit-sharing model (local package) — founder larger, users rewarded.

This layer adds only what was missing: a **universal domain registry**
(`revenue/intermediation_registry.py`) deciding where intermediation may
exist, under what disclosure, with coverage/metrics. Calculation stays in
`partner_engine.py`; routes stay in the live registry doc.

## Domains (20)

commerce, travel, education, health_services, local_services, creators,
institutions, software_tools, home, food, fashion, books_media, games,
accessibility, professional_services, transport, energy, pets, gifts,
community_causes. New domains enter by registry addition, same gates.

## Ethics gates (enforced in code)

1. **Free-first**: cost before revenue must be 0, or registration fails.
2. **Disclosure before activation**: no ready/active route without a plain
   disclosure shown to the person; price to the person never hidden.
3. **No dark patterns**, no steering children commercially, no earning
   from steering health decisions (licensed providers, inform/connect only).
4. **No income promises**, no spam/outreach, no selling personal data.
5. Revenue counts only on **verified** events (partner_engine rule);
   unknown income is `null` in metrics, never invented.

## Profit share

Verified intermediation income splits: founder 50%, community/users 30%,
development 20% (adjustable, must sum to 1; founder larger per Ori).
Minors: non-cash community value only. Cash payout to users requires
entity + legal/tax review first — pools are recorded, not promised.

## Expansion path per domain (zero-cost first)

For each uncovered domain: find affiliate/referral/partner programs that
accept IMA at zero cost → register as candidate with disclosure → Ori
approves account/agreement where a human signature is required → route
becomes ready_zero_cost → first verified event → active_verified.
Travel/education/software typically have mature zero-cost affiliate
programs; local services and institutions go through partner-fee pilots;
health stays inform-only.

## Metrics

`metrics_snapshot()` feeds the leadership metrics: routes total/ready/
active, domains covered of 20, verified income (null until real).
Coverage grows only when a route is truly ready — not by declaration.

## Honest state 2026-12-19

Seeded with 5 real routes from the repo audit; 2 domains covered
(commerce, institutions), 18 uncovered. No verified intermediation
income yet. External-money layer (payment provider/webhook, signed
partner agreements) remains Ori-gated.
