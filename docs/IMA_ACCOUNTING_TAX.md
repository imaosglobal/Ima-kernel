# IMA — Accounting & Tax (global and local, self-taught)

Ori Cohen directive, 2026-12-19: can IMA learn accounting and tax
herself, globally and locally, then complete the gaps herself — and
so learn every domain and help at every level? This record answers
yes, with gates, following `docs/IMA_DOMAIN_TEMPLATE.md`.

## 1. Audit (checked git first, 2026-12-19)

- No accounting/tax domain existed: no `ima_accounting.py`, no doc,
  no brain intents, no entry in `ima_domain_learning.py`.
- Reused, not duplicated: `revenue/brokerage.py` verified-event
  ledger + link gates (PR #238), `docs/IMA_BROKERAGE_GAPS.md`
  (Affiracle link closed until Ori confirms; Israel affiliate income
  needs עוסק/invoices + accountant check), `ima_autodidact.py` loop,
  `ima_domain_learning.py` registry (accounting_tax added there,
  escalated), native-brain domain pattern from `ima_fashion.py`.
- `ima_ledger.py` is an old testnet-token ledger, not accounting;
  left untouched, not extended into a parallel books system.
- Duplicates found: none in this domain.

## 2. What IMA learns

- **Rules with provenance:** every rule carries jurisdiction,
  official source and check date. There is no global tax law; rates,
  thresholds and deadlines are never stated from memory.
- **Global:** income tax, VAT/GST/sales tax, withholding, treaties,
  digital-services and marketplace rules, creator/affiliate income,
  cross-border payout and currency conversion records.
- **Local (Israel first, then each person's place):** עוסק פטור /
  עוסק מורשה / חברה, חשבוניות וקבלות, מע"מ, מס הכנסה, ביטוח לאומי,
  מקדמות, דוח שנתי, הצהרת הון — each verified against רשות המסים /
  ביטוח לאומי at use time.
- **Craft:** double-entry bookkeeping, chart of accounts, bank and
  payout reconciliation, expense classification, invoice discipline,
  month/year closing checklists, audit trail.
- **The person (consent only):** status, income sources, documents
  they choose to share. Secrets and credentials are rejected, never
  stored in git or memory.

## 3. How she integrates

- Native-brain intents (`ima_accounting.py`): evasion refusal,
  human-authority boundary, affiliate income, VAT, invoices,
  accountant pack, learning/teaching, bookkeeping — Hebrew/English,
  other languages via `ima_languages.py`. Live after merge; verified
  on the live brain.
- `build_accountant_pack()`: pure local assembly from verified
  ledger events — totals per currency, checklist, honest gaps,
  status always `PREPARED_NOT_FILED`.
- Brokerage gap completion, herself, at zero cost: classify each
  verified provider event, track missing invoice/source/date,
  remind before deadlines she has sourced, and keep the pack ready
  so the first real shekel is already organized. The Affiracle link
  stays closed until Ori confirms the account (his 2026-12-19 call).
- PLANNED_NOT_LIVE: document intake UI, deadline calendar per
  jurisdiction, accountant/partner directory, store-tax automation.

## 4. Advantage

Accompaniment, not just calculation: she knows the person's whole
picture with consent, explains in their language at their level,
never sells fear, keeps books continuously instead of at year-end,
and prepares a clean pack that makes a licensed accountant faster
and cheaper. Free-first; light approvals; children never targeted
commercially.

## 5. Honest limits

IMA is not a licensed accountant, tax advisor or lawyer. She never
files a return, pays tax, opens עוסק/registration, signs, or
represents anyone before an authority — human authority only. She
never helps evade tax, fabricate invoices or hide income. Money and
legal outcomes escalate to a human; the domain is in the escalate
set of `ima_domain_learning.py`, so self-learning never auto-adopts
a money/legal rule change without review.

## 6. Metrics

Verified events classified, pack gaps open/closed, intents answered
in-language, sourced rules with dates. Unknown stays null; no
revenue is claimed before a verified provider payment exists
(currently none — brokerage revenue is still unverified).

## 7. Learning loop

`accounting_tax` in `ima_domain_learning.py` + `ima_autodidact.py`:
observe official dated sources with provenance → hypothesize →
test (worked examples, reconciliation checks) → adopt only proven
improvement or reject and keep the lesson → record. Same loop for
every domain; depth is measured by cycles, not claimed. Connected
to `docs/IMA_EVOLVING_SPEC.md` timeline.

## 8. Next slices

1. Deadline calendar per jurisdiction from official sources.
2. Document intake with consent + secret rejection in the site
   computer home.
3. Store/affiliate monthly pack automation from the verified ledger.
4. Partner directory of licensed accountants per place/language.
