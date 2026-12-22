# IMA Revenue Readiness — shop, mediation, thank-you points (2026-12-22)

Prepared locally, zero cards. Nothing published, sent, signed up, or sold.
Sources: `~/workspace/ima/fourthwall/SETUP.md` (2026-12-18),
`~/workspace/ima/israel-store/ROUTE.md` (2026-12-19),
`~/workspace/ima/profit-sharing/MODEL.md` (2026-12-18), audit 2026-12-22.
Existing merged work reused, not duplicated: storeAdapter + order-intent
(hosted_checkout mode already supported), mediation registry/routes
(PR #237–#238), education/motherhood (PR #221).

## 1. Shop order-path wiring (prepared, gated)

New pure module `ima-ui/src/services/storeRouting.js` sits beside the
existing `storeAdapter.js`: `resolveStoreRoute({country, cfg})` returns
`fourthwall` / `israel` / `intent_only` with honest he/en disclosure.
Config switch = `DEFAULT_STORE_CONFIG`; flipping a route live requires
ALL its gates, enforced in code + tests (29/29 local):

- World → Fourthwall orderable only when `published && payoutReady
  (Stripe Connect) && https storeUrl`. Published without payout is
  flagged by `validateStoreConfig` and stays intent-only — no fake checkout.
  Current reality (audit/memory): 7 products Hidden, store "Coming soon",
  publishing waits on Ori's Stripe Connect setup. Until then: intent-only.
- Israel → never routed to Fourthwall checkout while POD shipping to
  Israel is suspended (checked 2026-12-18/19). ILS route orderable only
  when platform chosen (Shopify vs WooCommerce — Ori) + עוסק/accountant
  gate + sample order verified + https URL. Proposed ₪ prices in
  `ISRAEL_PRICES_ILS` (₪39–179 incl. shipping, ROUTE.md estimates,
  margins unverified until sample order).
- Wiring step at ship time (Ori-present session): StoreCommunity/chat
  order button calls `resolveStoreRoute` with device country; orderable
  → hosted checkout URL; else existing `createOrderIntent` + disclosure
  text. No change to chat-computer package files in this slice (overlap
  avoided; integration is one import + one branch).

## 2. Mediation disclosure check

`checkMediationLink()` + `MEDIATION_DISCLOSURE` (he/en) in storeRouting.js:
a mediated/affiliate link shows only with adjacent disclosure, never with
an earnings promise, and **Affiracle stays blocked** (`affiracleOpen:false`)
until Ori opens it ("עדיין לא, נשאיר סגור", 2026-12-19). Registry/routes
from #237–#238 unchanged; verified mediation income to date: none.
First shekel of income in Israel still needs עוסק + accountant check.

## 3. Profit-share stage 1 — thank-you points (non-cash design in code)

`ima-ui/src/services/thankYouPoints.js` implements MODEL.md stage 1:
closed-loop points, zero cash value, non-transferable, 18-month expiry,
earn on completed purchase (pending through 30-day return window),
single-level referral, contribution rewards, monthly cap, clawback on
refund/chargeback, copy guard blocking profit/income promises (he/en).
Children: no purchase/referral points, no profit marketing; educational/
creative benefits only with guardian consent. Founder-earns-more and the
distributable-profit waterfall stay as designed in MODEL.md §3/§5 —
illustrative ranges only, nothing promised, no sales yet to share.

Not live, not publishable until: real sales + lawyer (securities,
consumer, minors advertising) + accountant (points liability, tax)
review per MODEL.md §9, and Ori chooses percentages/name/redemption.

## Exact Ori gates (nothing here moves without these)

1. **Fourthwall publish:** Stripe Connect payout setup (identity/bank,
   Ori only) → set 7 products + store Live → give Muse the store URL →
   one config flip + live verification together.
2. **Israel store:** choose Shopify vs WooCommerce (+ Gelato/Printful);
   עוסק/invoices + accountant check; signups (identity/bank, Ori only);
   sample-order budget; then wiring + ₪ prices verified live.
3. **Affiracle:** stays closed until Ori explicitly opens it; income
   route needs עוסק/accountant before first shekel.
4. **Points/profit-share:** lawyer + accountant opinion before any
   public wording; Ori picks percentages, points name/expiry/redemption.
5. **Pilot outreach:** Ori approves each recipient + wording + timing;
   consent-form legal check per country. Draft in IMA_INSTITUTION_PILOT.md
   is NOT sent.
