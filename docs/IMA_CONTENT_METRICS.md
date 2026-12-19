# IMA Content Metrics — real content in every metric, improved always

Ori's directive (2026-12-19): leadership metrics must fill with real
content, not stay empty; track the content and how to improve it, and
improve it always.

## How content gets in (no fabrication)
- `tools/ima-content-metrics.py` measures only public live surfaces:
  site pages, partners page, embed script, llms.txt, sitemap, PWA
  manifest, health endpoints, and native-brain answer-language samples
  (Hebrew, English, Arabic, Spanish). No tracking, no personal data,
  no secrets. Unknown stays `null`, never zero, never invented.
- `tools/ima-metrics.py` measures public GitHub counts. HTTP 429/403
  rate limit = hard stop for that provider in that run; record the
  stop, do not retry or bypass.
- Dated snapshots live in `docs/metrics/` (e.g.
  `2026-12-19-content.json`). A metric without a dated snapshot and a
  named source does not exist yet — it is a gap to close, not a number.

## First real snapshot — 2026-12-19
Measured live (see `docs/metrics/2026-12-19-content.json`):
- Pages live: 6/6 checked return 200 (home, partners, embed, llms.txt,
  sitemap, manifest), each under ~1.3s.
- Health: ima-915m, universal-action-core, browserglass all 200.
- Brain language match: 4/4 samples answered by `ima-native` in the
  person's language (he/en/ar/es), 0.28–0.71s.
- GitHub baseline (connector, same day): stars 1, forks 1, open
  issues+PRs 59, UI languages 25. Public-API snapshot was rate-limited
  (403) and stopped, per rule.
- Still unknown, honestly: users, installs, active embeds, retention,
  institutions, community members. Store orders verified: 0 (store not
  published). These fill only from real sources: aggregate-only
  analytics with consent, store publication, partner pilots.

## Improvement loop (daily, always)
1. Run both tools; save dated snapshots under `docs/metrics/`.
2. Diff against the previous snapshot and the registry in
   `docs/IMA_LEADERSHIP_METRICS.md`.
3. Pick the largest honest gap: a dead/slow page, a language mismatch,
   an empty metric that now has a real source, content that exists but
   no one can find (SEO/GEO/embed/partner kit).
4. Ship one verified slice closing it; re-measure the same day; record
   before/after in the snapshot note.
5. Content quality counts too: answer-language match, honest
   abstention, latency, cost per conversation (free-first target ₪0
   native), approval friction per completed task.
6. Never buy or fake engagement. A small true number beats a large
   false one; truth before announcement.

## Daily cron addition (ready text)
Append to the daily improvement job body:
"Metrics content loop: run `python3 tools/ima-metrics.py` and
`python3 tools/ima-content-metrics.py`, save dated snapshots under
`docs/metrics/`, diff with the previous day, close the largest honest
gap with one verified slice, re-measure, and report only measured
change. Unknown stays unknown; HTTP 429 = hard stop for that provider;
never buy or fake engagement."
