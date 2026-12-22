# IMA spending mandate — commerce & payments absorption (2026-12-22)

Status: IMPLEMENTED (`ima_spending_mandate.py`, tests 8/8 local),
not live-wired, not live-verified. No money moves through this code.
No superiority claim: nothing here is measured against a live rail yet.

## What exists in the world (scanned 2026-12-22)

- **ACP** (OpenAI + Stripe, Meta steering; Apache 2.0; latest stable
  2026-04-17, still beta): checkout sessions, cart, product feed,
  delegated payment. ChatGPT stepped back from in-chat Instant Checkout
  in March 2026 toward merchant apps / discovery; ChatGPT Wallet
  (2026-11-13, US Pro) pays on the merchant's own checkout.
- **UCP** (Google + Shopify/Etsy/Wayfair/Target/Walmart, 20+ endorsers;
  Apache 2.0; spec v2026-08-25, Google checkout on 2026-04-08, early
  access US + Canada): catalog → cart → checkout → orders, identity
  linking, loyalty, `/.well-known/ucp` discovery, over REST/MCP/A2A.
- **AP2** (Google, donated to FIDO Alliance 2026-04-28; v0.2): signed
  mandates proving what the shopper approved, including not-present
  purchases; optional extension inside UCP. No FIDO spec yet.
- **Visa Intelligent Commerce / TAP** and **Mastercard Agent Pay**:
  registered agent + network token bound to agent identity, never raw
  PAN (Visa rules effective 2026-04-18; Mastercard Know Your Agent +
  Agentic Tokens with consent/limits). First live TAP pilot
  2026-10-20 (BILL/Billtrust, B2B invoices); Mastercard live in a few
  markets, Agent Pay for Machines early access, not general.
- **x402** (Coinbase → x402 Foundation / Linux Foundation 2026-07-14;
  Apache 2.0): per-HTTP-request stablecoin payment, ~235M payments /
  ~$56M to Oct 2026, 99%+ USDC, but only ~0.6–7.5% screened as truly
  agentic (TRM Labs); facilitator ~$0.001/tx after 1,000 free/month.
  Real for machine micropayments, tiny for human shopping.

Sources: recommendedbyagents.com/insights/agentic-commerce-protocols
(2026-12-10), c9group.dev ACP/UCP/AP2 comparison (2026-11-21),
hraza.online comparison (2026-12-06), patronusec.com agentic-payments
compliance (2026-08-16), developer.mastercard.com agentic-commerce
guide, greyarealabs.co x402 analysis (2026-11-24, data to Oct 2026).

## What is missing in the world

Each layer solves one slice — discovery, checkout, authorisation proof,
agent identity, micropayment settlement. None gives the **person** one
portable, plain-language, revocable mandate that travels across
merchants and agents: nested caps judged on total cost (item +
shipping + tax + fees), category/merchant scope, a confirm-above
threshold, cooling-off for big purchases, hard never-autonomous
categories, minors never buying autonomously, mandatory disclosure
when the assistant itself earns mediation/affiliate money, no silent
FX, replay protection, and a hash-chained receipt a person can use in
a dispute. Mandates today live inside one wallet/platform and die there.

## IMA-native creation

`ima_spending_mandate.py`: provider-neutral contract —
`SpendingMandate` (validate/export/import, revoke, expiry),
`PurchaseIntent` (total-cost honesty), `evaluate()` →
allow / needs_confirmation / deny with named reasons, `receipt()`
hash chain that explicitly records `money_moved: false`.
Card-like numbers and secret fields are refused on import/evaluate:
IMA never holds PANs, matching Visa/Mastercard agent rules.

This extends, and does not duplicate, the existing mediation registry
and store order-intent work: those describe routes and intent; this is
the person's authorisation contract above any route. Duplicate check
2026-12-22: GitHub code search returned no spending-mandate module
(search flagged incomplete_results, so this is a lower bound, stated
honestly); local packages contain no equivalent.

## Gates before any live use (Ori / legal / money)

1. A regulated rail only: network token / wallet / bank under the
   person's authority; agent registration (Visa TAP / Mastercard KYA)
   is an enrolment decision for Ori, not a background task.
2. Israel: עוסק + invoices + accountant check before the first shekel
   of IMA mediation income (Ori, 2026-12-19); Affiracle stays closed
   until Ori opens it.
3. Counsel review of mandate wording, consumer-protection and
   chargeback liability before any not-present purchase.
4. Wire into site/app with plain-language mandate editor in the user's
   language/currency, then a recorded canary on a sandbox rail.

Deferred: AP2/UCP wire adapters, x402 micropayment client for API
purchases, FX conversion quotes, subscription/recurring mandates.
Next domain in rotation: privacy_and_safety.
