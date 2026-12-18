# IMA localization — every language, correct currency

Mandate (Ori, 2026-12-18): IMA fully supports every language. All pages
translate to the correct language and currency for each user, by device
language, after Google sign-in and before it. The site itself detects the
device language and translates all components.

## What shipped

- One localization layer: `ima-ui/src/localization.js` + message packs in
  `ima-ui/src/locales/<code>.js`. 13 languages, 141 keys each:
  he, en, ar, ru, es, fr, de, pt, it, zh, ja, ko, hi.
  Covered: entry screen, tabs (chat/store/community), hero/experience/why/
  return sections, campaign strip + `campaign.html`, feedback, footer,
  errors, aria labels (accessibility bridge), product names/descriptions,
  variant labels, document title/meta description, static footer links.
- Detection precedence: `?lang=` > stored user choice
  (`ima-site-language`) > signed-in profile language (sent to
  `/ima-api/auth/google`, applied if the backend returns `user.language`)
  > `navigator.languages` in order > English. Auto-detected language is
  not frozen as a choice; only picker/`?lang=` choices persist.
- Language picker lists all 13 languages (endonyms), visible before
  sign-in. `?lang=` syncs on switch. Pre-paint script in `index.html`
  sets `<html lang/dir>` from storage/device before first paint (no RTL
  flash). RTL for he/ar. Google button renders with `locale` and
  re-renders on language change. Speech uses per-language voice locale.
- Currency: display conversion over USD base prices (`priceUsd` stays the
  single source of truth). Resolution: explicit currency selector
  (persisted `ima-currency`) > region in device languages > timezone
  region (Asia/Jerusalem -> IL) > dominant-language currency
  (he->ILS, hi->INR, zh->CNY, ru->RUB, ja->JPY, de/fr/it->EUR, ko->KRW)
  > USD. Ambiguous bare languages (ar/es/pt/en without region) show USD
  rather than guessing a country; explicit regions win (ar-IL->ILS,
  pt-PT->EUR, pt-BR->BRL, en-GB->GBP).
- Formatting via `Intl.NumberFormat` (narrowSymbol), prices wrapped in
  `<bdi>`. he-IL tee: `≈ ‏94 ‏₪ ($28)`. Rounding: ILS whole shekels;
  EGP/INR/RUB/JPY/TRY/MXN/ZAR whole units (>=1000 nearest 10); KRW
  nearest 100; others 2 decimals. No charm rounding-down: estimates must
  not understate what checkout will charge.

## Honest checkout note

Converted prices are estimates. Final checkout is charged in USD by the
store: Fourthwall base currency is fixed USD, and ILS/EGP/AED/SAR/RUB/CNY
are not Fourthwall checkout currencies (17 local currencies are
supported there, converted +2%). The store price note says this in every
language, with the FX rate date. Until a supplier is connected, ordering
is order-intent only and no payment is taken.

## FX table maintenance

`FX_RATES_USD` in `localization.js`, as of 2026-12-17: ECB euro reference
rates, USD cross rates (EUR/X / 1.0711); USD/ILS 3.3641 cross-checked
against Bank of Israel representative rate ₪3.3630 (2026-12-17).
EGP/AED/SAR/RUB from 2026-12-18 references (AED/SAR are USD pegs).
Refresh at least weekly (ILS moved ~12% Sep->Dec 2026); daily automation
via Frankfurter API is the intended mechanism. If the table is older
than 14 days, converted display drops automatically and USD shows
instead of a stale estimate.

## Adding a language

1. Copy `ima-ui/src/locales/en.js` to `<code>.js`, translate every value
   (keep `{date}` in `priceNote`).
2. Register in `LOCALES` + `MESSAGES` in `localization.js`.
3. `npm run test:localization` fails until the key set matches English.
4. Campaign/static pages have their own small dictionaries — extend
   `public/campaign.html` and the `index.html` footer dict too.

## Known limits (not yet verified / planned)

- Static legal pages (privacy/terms) are still Hebrew-first; discover/
  research are English-first. They are linked, not yet localized.
- Backend reply language: UI sends `language` + `device_locale`; reply
  language itself is backend behavior, not guaranteed by this layer.
- Profile language persistence depends on backend storing/returning
  `user.language`; the client sends it and applies it when present.
- FX refresh is manual until the daily job lands.

- Shipped in PR #220 (merge 488c58e). Pages deploy gate aligned to
  entry-google-login in 391734c; verify live bundle after deploy.
