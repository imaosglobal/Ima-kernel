# IMA Hypothesis Engine — first scan, 2026-12-20

Status: HYPOTHESES ONLY. Nothing here is a discovery. Human validation
gate applies before publishing, funding, or experimenting.

## Source (license verified)

- The World Bank: World Development Indicators. Adult literacy
  SE.ADT.LITR.ZS (UNESCO UIS) and individuals using the Internet
  IT.NET.USER.ZS (ITU), via api.worldbank.org, retrieved 2026-12-20.
- License: CC BY 4.0 unless indicator metadata says otherwise
  (World Bank Summary Terms of Use, data.worldbank.org). Attribution
  as above; no endorsement implied.
- Domain: education / languages / access. Safe, aggregate, no
  personal data.

## Method

Latest value per economy, 2015-2024, literacy and internet years
within 3 years of each other. n=131 economies. Ordinary least squares
internet% ~ literacy%: mean literacy 83.9, mean internet 66.6,
correlation 0.793, slope 1.227, intercept -36.4, residual SD 14.9
points. Anomalies = large residuals. One comparison family only;
no p-value claimed (country aggregates, confounded, ecological).

## Anomalies

Internet far above literacy prediction: Bhutan +48.1 (z 3.23;
literacy 64.9 in 2022, internet 91.3 in 2024), Senegal +36.9
(50.4 in 2023, 62.3 in 2024), Gambia +30.2, Mali +29.5.

Internet far below literacy prediction: Uganda -45.8 (literacy
74.3, internet 8.9, both 2024), Malawi -36.6, Madagascar -36.5,
Tanzania -34.3, Myanmar -32.9 (2020/2020).

## Hypothesis 1 — voice/mobile leapfrog

Mechanism: where mobile voice, video, and messaging in local
languages are cheap, people use the internet without adult literacy
being the gate; literacy predicts access weakly once voice-first
use spreads.
Predictions: positive-residual economies show high mobile
subscriptions and voice/video share of use relative to text use;
residuals shrink when mobile subscriptions, electricity, urban
share, age structure, and GDP per capita enter the model.
Falsification: if residuals vanish under those controls, or
usage surveys show text-first use dominating in Bhutan/Senegal,
reject the leapfrog mechanism (the anomaly is then composition,
not voice).

## Hypothesis 2 — affordability/infrastructure suppression

Mechanism: where data price relative to income, electricity, or
network coverage binds, literacy does not convert into access.
Predictions: negative-residual economies show high data-price-to-
income ratios and low coverage/electricity; adding those variables
explains most of the negative residual.
Falsification: if price/coverage controls leave residuals near
-30 points, reject and look instead at measurement definitions
(literacy assessment vs internet-use survey) and conflict/policy
shocks.

## Critic notes (before anyone celebrates)

- Ecological data: countries, not people. No individual claim.
- Year mismatch up to 3 years; Syria-type shocks distort.
- Literacy definitions and internet-use definitions vary by source.
- Confounding is the default explanation until controls are run.
- Next step is a preregistered controlled model on the same open
  source, then human review. No outreach, no spending.
## Correction 2026-12-20 (controlled model)

The n=131 sample above apparently included World Bank regional aggregates
as "economies" — a methodological flaw found while running the preregistered
controlled model. The clean sample (real economies only, no aggregates) is
n=93: correlation 0.761, literacy-only R²=0.579; with income, electricity
and urbanization R²=0.872 and the literacy coefficient falls 1.166 → 0.183.
Bhutan (+22.6) and Uganda (−24.4) remain the largest residuals under
controls, so the anomalies are real, but Hypothesis 1 weakened as formulated
(mobile coefficient negative, not significant) and Hypothesis 2 strengthened
as description. Full preregistration, results, script and data:
`2026-12-20-controlled-model*.md/.py/.json` in this directory.
Hypotheses only — not discoveries.
