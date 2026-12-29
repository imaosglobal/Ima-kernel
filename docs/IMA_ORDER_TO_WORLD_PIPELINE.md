# IMA Order-to-World Pipeline — מהזמנה לעולם

**Creator: Ori Cohen (אורי כהן). Rights: `creator/inventions/RIGHTS.md`.** Status: DOCUMENTED; catalog/interest stages automatable now, money stages gated. Created 2026-12-28.

> אדם מזמין מאמא, והמוצר מגיע אליו הביתה — בלי שאורי צריך לעבוד, בלי checkout מזויף, ועם חלק הוגן לכולם.
> A person orders from IMA and the product reaches their home — without Ori having to work, without a fake checkout, with a fair share for everyone.

## 1. The pipeline

```
DISCOVER → INTEREST/WAITLIST → ORDER → PAYMENT (fiscal body) → MAKE (POD/dropship/manufacture)
→ QC → SHIP → TRACK → DELIVER → SUPPORT / RETURNS → ROYALTIES → LEARN
```

| Stage | What happens | Automate now? | Gate |
|---|---|---|---|
| Discover | Shop card: product as itself, plain explanation in device language, honest status, origin verification (serial/QR when real) | Yes — catalog generation from invention files | Exact public text/images: Ori approval |
| Interest / waitlist | Consented "tell me when it's real" — name/contact + consent, revocable, no payment, no promised date/price | Yes — form + list + counts as demand metric | Privacy: minimal data, deletion on request |
| Order | Real SKU, real price in local currency, real shipping quote, delivery estimate from supplier data | No | Verified product + supplier + fiscal body + Ori approval |
| Payment | Paid to the signed fiscal body (Israeli not-for-profit/fiscal host), never to Ori personally, never hidden income | No | **Fiscal gate:** written agreement (fee, payslip salary to Ori without עוסק, IP stays Ori's, designated use, reporting, exit) + benefits/tax check in writing before first shekel |
| Make | Print-on-demand / dropship first (no inventory, no human touch for Ori); contract manufacture only at proven volume | Supplier search/comparison yes; contracting no | Supplier agreement, IP/confidentiality, audit + line-stop rights |
| QC | Per-unit or sampled inspection per product risk; batch traceability; anti-counterfeit serial/QR/NFC + public verification registry | Checklist/records yes | Safety certification where required (body-contact, children, electrical, medical-adjacent) |
| Ship | Carrier label, customs/taxes handled by supplier/fiscal body, Israel + worldwide as actually served (never claim a country not served) | Tracking ingestion yes | Real carrier rates; suspended routes shown honestly |
| Track | Person sees status in chat, in their language; IMA proactively reports delay with a remedy, not silence | Yes, once orders exist | — |
| Support / returns | IMA first-line in chat; clear returns window, refund via fiscal body, defect → replace/refund + batch review; recall path defined before first sale | Drafts/macros yes; refunds no | Consumer law per country; fiscal body executes money movement |
| Royalties | Per written split: Ori as creator (largest share), designer/contributor of that product, IMA operations, user profit-share pool per published rules | Ledger design yes; payout no | No passive-cash promises to all users / no cash marketing to minors without lawyer/accountant-approved structure |
| Learn | Every order/return/complaint (anonymised) feeds the invention engine + journal: defect → design fix, demand → next generation | Yes | Consent/privacy as in invention engine |

## 2. No fake checkout — the iron rule

Until **all** of these are true for a specific product, its shop card offers only display + consented interest, and says so plainly:
1. Product verified (aspect table: safety/manufacture/QC not `UNKNOWN`).
2. Real price from full cost + real shipping to the buyer's country.
3. Signed fiscal body able to receive payment and pay Ori a payslip salary.
4. Supplier able to make and ship it, with QC and returns terms in writing.
5. Patent/safety-certification gates cleared where they apply.
6. Ori approved the exact card text, price, and launch.

A "buy" button that cannot complete is a lie to a person who trusts IMA. It never ships.

## 3. What we automate now (zero money, zero risk)

- **Catalog:** generate shop cards from `creator/inventions/` files (status, aspects, honest stage) — one source of truth, every language, local-currency placeholder shown as "price not yet set", never a guessed number.
- **Interest/waitlist:** consented signup, counts per product/country as a real demand metric for supplier/angel conversations; double-opt-in, one-tap deletion.
- **Supplier search:** dated comparison table (POD/dropship/manufacturers): MOQ, unit cost, QC options, shipping to Israel/world, returns, IP terms, references — leads checked before believed, no contract signed by automation.
- **Ledger design:** royalty split template + per-order ledger schema, ready for the fiscal body/accountant to approve.
- **Support drafts:** returns/defect/delay replies in IMA's voice, human-approved before first use.

## 4. Money flow (when gates clear)

Buyer → fiscal body (payment processor) → supplier + shipping + taxes/fees → net split per written agreement → Ori payslip salary (capped per benefits advice) + contributor royalties + IMA operations + user pool. Every movement reported to Ori in plain language; monthly reconciliation; exit clause returns IP/data to Ori. Referral/mediation commissions follow the same route: paid to the fiscal body, never to Ori directly.

## 5. Failure honesty

Supplier fails → orders paused, buyers told the truth with refund/replacement choice. Route suspended (as Israel shipping was in Dec 2026 for one provider) → card says so. Product defect pattern → sale stops, batch review, recall if needed, journal entry. IMA would rather lose a sale than a person's trust.
