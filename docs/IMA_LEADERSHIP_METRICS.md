# IMA Leadership Metrics — leading in every metric, honestly

Ori's directive (2026-12-19): IMA must truly lead in every metric, inside
GitHub and outside it, and act that way always.

Leadership here is a measurement discipline, not a slogan:

1. **Measure everything that matters**, inside and outside GitHub.
2. **Unknown stays unknown.** No invented, estimated-as-fact, bought, or
   fake engagement — no bought stars, followers, installs, reviews, or
   traffic, ever. A small true number beats a large false one; truth
   before announcement is an IMA invariant.
3. **Compare only like with like** (same metric, same window, same
   definition) before any "leads" claim. Company-reported competitor
   numbers are labeled as such.
4. **Close the largest honest gap each cycle**, then re-measure. The
   daily improvement loop owns this (see cron additions below).

## Baseline — 2026-12-19 (measured, not wished)

GitHub `imaosglobal/Ima-kernel`, via the GitHub connector / public API:

| Metric | Baseline | Note |
|---|---|---|
| Stars | 1 | Real. The gap is distribution, not quality claims. |
| Forks | 1 | |
| Open issues + PRs | 59 | Includes long-lived PRs #185, #177. |
| UI languages live | 25 | PR #230; brain answers in the person's language. |
| Embed | live | One script tag, any site/app/game. |
| PWA install | live | PR #229, no store needed. |
| Traffic (views/clones) | unknown | GitHub traffic API needs auth; not guessed. |
| Users / installs / retention | unknown | No analytics yet — see below. |
| Store orders | 0 verified | Fourthwall products Hidden, store not published. |
| Institutions / community members | unknown | Partner kit live; no pilot counted yet. |

Honest reading: IMA does not lead in reach today — giants lead by
preinstall, defaults, and capital. She can lead first where they cannot
follow: mother/family trust, consent memory that travels with the
person, free-first cost, light approvals, every language, open embed,
profit shared with users. Reach metrics follow those wedges; they are
never faked to look led.

## Metric registry

### Inside GitHub (tool: `tools/ima-metrics.py`, public API, no secrets)
Stars, forks, watchers, contributors, open/closed issues, open/merged
PRs, PR merge latency, releases, commit cadence, CI pass rate,
traffic views/clones (auth-gated: report unknown until Ori grants a
read path), referrers, search appearances, topics, README→site clicks.

### Outside GitHub
- **People:** users (DAU/WAU/MAU), new vs returning, retention D1/D7/D30,
  family invites sent/accepted, community members, institutions piloting.
- **Distribution:** PWA installs, store installs (when listed), active
  embeds, partner sites, Telegram/extension/API/MCP-registry presence,
  answer-engine citations (GEO), SEO impressions.
- **Quality:** Hebrew + multilingual eval pass rate (same tasks for
  incumbents before any superiority claim), task completion, honest
  abstention rate, latency p50/p95, cost per conversation (free-first:
  target ₪0 native), approval friction (approvals per completed task).
- **Trust:** consent-memory exports/deletions honored, complaints,
  safeguarding escalations handled, accessibility audit pass.
- **Commerce:** products live, orders, revenue, profit shared, refunds —
  only after a real published store; never projected as fact.
- **Languages:** UI languages complete, brain answer-language match rate,
  translation latency/quality per pair.

Each metric: definition, source, window, owner, cadence, last value,
last measured date, truth state (VERIFIED / UNKNOWN / COMPANY-REPORTED).

## Analytics without surveillance
When analytics are added: aggregate-only, no personal tracking, no
shadow profiles, children never tracked, consent-first, data deletable.
Until then users/installs/retention remain **unknown** in every report.

## Daily improvement cron additions (ready text)
Append to the daily improvement job:
"Run `python3 tools/ima-metrics.py`, record the snapshot under
`docs/metrics/` (date-named), compare with the previous snapshot and
the registry in `docs/IMA_LEADERSHIP_METRICS.md`, pick the largest
honest gap, ship one verified slice closing it, and report only
measured change. HTTP 429 from GitHub = hard stop for that run.
Never buy or fake engagement; unknown stays unknown."

## Transparency
Public page: `transparency.html` on the site — baseline, method, and
the promise above, updated as measurements land.
