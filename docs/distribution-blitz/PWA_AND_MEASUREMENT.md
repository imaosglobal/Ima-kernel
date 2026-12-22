# Installable + measurement — readiness (2026-12-22)

## Installable surfaces (reference, no duplicated code)
- PWA: LIVE (manifest+SW, #229). Polish checklist below.
- TWA (Android): distribution slice owns twa-manifest + assetlinks
  template. Readiness: needs Ori Play Console account + fee (money
  gate) + signing key custody decision. Until then PWA install is the
  Android route — say so honestly, no fake store listing.
- Chrome extension: scaffold exists in repo (ima-chrome-extension);
  distribution slice owns next step. Readiness: needs Ori Chrome Web
  Store dev account + fee (money) + privacy policy URL (exists:
  privacy.html). Sideload zip can be offered free meanwhile.
- Telegram: distribution slice adapter ready; needs Ori BotFather tap
  (create bot, token into secret store — never in repo/chat). Then
  webhook deploy = one Ori-present session.
- iOS: PWA Add-to-Home-Screen today; App Store = Ori Apple dev account
  + fee + review (money/legal). Not promised.

## PWA polish checklist (files, this slice + ship session)
- [x] Per-language landing pages carry manifest link + install CTA text
      (languages.js `talk`/`invite`); generator emits them.
- [ ] manifest.webmanifest: add `id`, `lang` stays he (origin), add
      `shortcuts` already present; icons: replace hotlinked HeyGen URL
      with self-hosted 192/512/maskable PNGs from canonical face
      (reliability: third-party image host can break install prompt).
      Owner: reliability-currency overlap — flag, don't fork.
- [ ] Install prompt card in chat (conversational, not a tab): after
      first answer, IMA offers "להתקין אותי על המסך שלך?" he/en + 25
      via languages.js; `beforeinstallprompt` where available, manual
      iOS steps otherwise. Spec only here; wiring in chat package.
- [ ] Offline shell + "אני כאן גם בלי רשת" honest scope (shell only,
      brain needs network — never claim offline conversation).
- [ ] Screenshots in manifest (wide+narrow) for richer install UI.

## Measurement (coordinate measurement-retention slice; spec only)
That slice owns consentMeasurement.js (aggregate events arrival/
first_answer/return/share/order_intent; MIN_CELL=5; no identifiers).
This slice needs, as a spec request to it (no duplicate code):
- source allowlist += CHANNELS from shareLoop.js (family-invite,
  first-answer, embed, partners, github, youtube, facebook-group,
  facebook-page, product-hunt, ai-directory, mcp-registry,
  a2a-directory, school, ngo, creator, campaign, pwa-install,
  telegram, extension, twa, qr-print) mapped from utm_source/ref.
- dimensions: language (25 + unknown), channel, day bucket only.
  Country: only if derivable without IP storage (e.g. self-declared
  locale region) — otherwise unknown, never IP-geolocate silently.
- dashboard (daily, docs/metrics): arrivals/first-answers/shares/
  installs by language×channel, cells <5 suppressed, unknowns = null.
- This-week proof points (targets to MEASURE, not claims): embeds
  installed (partner count, manual registry), arrivals by language,
  first-answer shares, family invites sent (aggregate), PWA installs,
  GitHub stars/forks (1/1 today), directory listings live (count of
  Ori taps done). Baseline today: users/installs/retention UNKNOWN.
