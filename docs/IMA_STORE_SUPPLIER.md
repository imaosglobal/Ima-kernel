# IMA Store — supplier connection (Ori decision)

Status 2026-12-18: storefront live with priced IMA-branded products and
order-intent registration. **No supplier connected, no payment taken.**
Production/packaging/shipping become fully automatic (no human touch,
buyer only orders) once one path below is connected.

## Option A — Fourthwall (fastest, truly hands-off)
Hosted branded store; Fourthwall is Merchant of Record: collects payment,
handles tax/VAT and customer support, produces and ships. Free plan $0;
Pro $19/mo for custom domain. Payouts to Israel via Stripe (officially
supported; ID + bank verification). Limits: no ILS, no Hebrew/RTL store
UI, shipping to Israel 2–4 weeks, verify Israel is open at checkout.
Steps: free account → Stripe Connect verification → upload IMA logo
(high-res transparent PNG) → create 7 products at store prices → verify
IL checkout/shipping → set `STORE_PROVIDER` in
`ima-ui/src/services/storeAdapter.js` (provider fourthwall + storeUrl).

## Option B — Gelato API inside IMA site (Hebrew/ILS)
Gelato produces via 250+ partners, ILS billing supported, API orders
(draft → confirm → webhooks). Ori becomes seller of record: needs Israeli
payment provider, tax invoices, VAT handling, customer support. Wallet
buffer recommended $200–500 (supplier charges before payout clears).
Printful is the quality/packaging alternative (IL tee shipping $12.49);
Printify widest/cheapest catalog (auto-confirm default ON — caution).

## Indicative economics (USD, shipping charged separately)
Tee base ~$10.69–11.92 → retail $28 · Kids tee ~$9.47 → $22 ·
Mug ~$5.95–6.44 → $18 · Tote ~$9.67–11.36 → $24 ·
Poster ~$8.37–9.09 → $22 · Notebook ~$11.38 → $24 ·
Hoodie ~$19.86–22.63 → $45. Israel tee shipping ~$10.39–12.49;
no provider produces in Israel. Returns: defect/damage only, reprint or
refund within 30 days with photo; no change-of-mind returns (made to order).

## Ori decisions needed
1. Fourthwall hosted (fast, EN/USD) or Gelato in-site (Hebrew/ILS, seller duties)?
2. Sample order budget ~$35–50 (tee+mug to Israel) to verify quality/time?
3. Local rights-cleared IMA logo/character file (print-ready) — currently
   only the HeyGen CDN image exists.
4. Business/tax status for invoices if Option B.
