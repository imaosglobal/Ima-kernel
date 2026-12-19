# IMA Brokerage — gaps and zero-cost completion

Audit 2026-12-19. Checked existing mechanisms first; nothing duplicated.

## What already existed (verified on main)

- `docs/IMA_GLOBAL_AFFILIATE_HUB.md` — Affiracle/AliExpress referral link,
  disclosure rules, no income promise. The old `#affiliate` UI is no longer
  in `ima-ui/src`, so the link was registered but not shown.
- `revenue/partner_engine.py` — agreement/revenue calculation, consent and
  verified-event gates. `revenue/registry.json` — agreements list is empty.
- `revenue/runtime.py` + `revenue/schema.sql` — verified-event ingest into a
  Supabase ledger, idempotent, key-authorized. External-money layer is
  unconfigured until a real provider/webhook and agreement connect.
- `kernel/opportunity/IMA_ARBITRAGE.js`, Deal Hunter — gap calculation and
  opportunity detection only; no trade execution.
- `docs/IMA_REVENUE_LIVE_REGISTRY_2026.md` — zero-cost routes and blockers.

## Gaps found

| Gap | State before | Zero-cost completion |
|---|---|---|
| Link registry with routing gates | link only in a doc | `revenue/link_registry.json` + `revenue/brokerage.py`: routable only when active + agreement verified + payout verified |
| Disclosure UI | rules in doc, no UI | Store tab disclosure in all 25 UI languages; links render only when routable, with `rel="sponsored nofollow noopener noreferrer"` |
| Revenue ledger discipline | Supabase ingest exists; no local guardrail module | `RevenueLedger`: verified-only, idempotent, rejects secrets/PII, totals per currency |
| Tracking | provider-side only; no IMA tracking (by design, no personal tracking) | rely on provider reports; record only verified aggregates in the ledger |
| Webhook | ingest endpoint exists, no provider connected | connect only a provider Ori actually joined; keep `IMA_REVENUE_INGEST_KEY` in the hosting secret store |
| Agreement + payout | unverified | Ori-only steps below |
| Candidates (eBay/Amazon/impact.com/GitHub Sponsors) | listed as candidates | registered as candidates, not links; no agent signup |

## Free routes only

Every route here costs 0 before verified revenue. No paid plan, no sample
purchase, no ad spend, no bought traffic. A route that starts charging is
paused until Ori approves. Commission rates are changeable external facts;
never promise income, never target children, never sell recommendations.

## Steps that need Ori (account / legal / money gates)

1. Confirm the Affiracle account is Ori's, payout method and tax details
   are set there; then flip `agreement_verified`/`payout_verified` and
   `status: active` in both registries (JSON + `brokerageLinks.js`).
2. Any new program (eBay, Amazon, impact.com, GitHub Sponsors): Ori creates
   the account and accepts terms himself; agents prepare, never sign up.
3. Tax: affiliate income in Israel needs an עוסק/invoice route and an
   accountant check before first payout is treated as business income.
4. Webhook secrets live only in the hosting secret store, never in git.

## Honest state

Mechanism built and guarded; **no verified brokerage revenue yet**. The
first real shekel is recognized only from a verified provider event in the
ledger — never from a click, a registration, or a projection.
