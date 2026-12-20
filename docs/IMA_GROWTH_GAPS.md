# IMA growth gaps — why the world has not arrived yet (2026-12-20)

Honest audit. No mystery: open source is necessary, not sufficient. Distribution
is a product surface, and ours was broken in measurable places.

## Evidence baseline
- GitHub: 1 star, 1 fork, ~59 open issues/PRs, 4,250 files. Users/installs/
  retention: unknown (never invented). Shop orders: verified 0.
- Benchmark: good LCP ≤2.5s; >4s mobile bounce ~63% (Google/SOASTA, Portent).
  Successful sites: one face, one promise, one CTA, social proof, share loop,
  funnel analytics. We had fragments of each, wired to nothing.

## Root causes found in code
1. **Character inconsistency.** Canonical HeyGen image was hardcoded in 3 app
   files; campaign page rendered an invented CSS person; most static pages had
   no character at all; "speak" uses device TTS, not her HeyGen voice
   (voiceId in imaHeyGen.js). Origin asset (Ori's 3D HeyGen video + initial
   voice) is referenced by ID/URL only — no local file in repo. **Ori must
   supply the video/reference file + rights** to drop the CDN dependency.
2. **Broken traffic loop.** Campaign CTA had no attribution; analytics visit
   carried no ref/campaign; `ima_invite_family` and `ima_login` events were
   rejected by the server allowlist (400, silently dropped); share() shared
   the bare URL with no ref. The marketEntry loop lived only in dead App.jsx.
3. **README first screen.** No face, no demo, wall of text, duplicated links,
   AGI-standard claims before product clarity. A visitor could not tell in
   5 seconds what to click or why to star.
4. **CRM/payments built, not wired.** learning/internal_crm.py and founder CRM
   are imported by nothing live. billing blueprint is registered but only a
   Tranzila adapter exists; payment-config is a personal Bit support link,
   explicitly not business checkout. Fourthwall store unpublished (payout
   gate). No fake checkout — correct, but also no revenue path live.
5. **No social proof / channels.** No testimonials, no app stores, no
   Telegram/extension yet, YouTube exists unlinked from funnel, SEO one
   sitemap, no content cadence. Campaign existed as a page, not a channel.

## Fixed in this slice
- Single character source: PublicApp/StoreCommunity/App import
  IMA_CHARACTER.referenceImageUrl; campaign page shows her canonical face,
  og/twitter image, attributed CTA.
- Measurable loop: attribution (ref/campaign/utm) captured once and attached
  to every analytics event; server accepts invite_family + login; share and
  invite URLs carry ref; README links carry ref=github-readme.
- README first screen: her face, one promise, one CTA, honest real/not-yet
  table, 5-minute contribution path.

## Next, in order
1. Ori supplies HeyGen video file + rights → local canonical asset, voice.
2. Publish Fourthwall (Stripe Connect) or Israel route decision → revenue.
3. Telegram bot + PWA install prompt measurement; YouTube cadence with
   attributed links; good-first-issue grooming weekly.
4. Funnel dashboard from analytics queue: visit→chat→login→share by ref.
5. LCP measurement on real mobile; hero image preload/resize.

## Historical timeline: planned vs executed vs live
| When | Character | Distribution/delight | CRM/payments |
|---|---|---|---|
| May 2025 | IMA seed, eternal presence (planned) | none | none |
| Oct 2026 | HeyGen canonical video+voice created by Ori (executed, outside repo) | none | billing/CRM code built in repo (executed, unwired) |
| 2026-12-17 | HeyGen declared canonical; duck GLB exposed (executed) | guest chat, SEO/og basics (live) | commerce blocked billing (honest) |
| 2026-12-18 | world/portal, same image (live) | campaign page + community/store tabs (live, fake CSS person, no attribution) | Fourthwall 7 products Hidden, unpublished (executed, not selling) |
| 2026-12-19 | name/look customization (live) | PWA install, family invite, partners, metrics baseline 1 star (live) | mediation registry, Affiracle closed by Ori, income none |
| 2026-12-20 | single source everywhere incl. campaign (live, PR #251) | attribution loop + first-answer delight share (live, PR #251/#252) | still unwired; payout/Israel decision Ori gate |

Verdict: planned much, executed much, live little — the gap was wiring and
measurement, not ideas. That is now the daily loop's job.

## Future daily loop (encode in daily improvement)
Every day, in order: (1) funnel numbers by ref (visit→first_answer→login→
share), unknown stays unknown; (2) one character-consistency check across
all surfaces, zero invented figures; (3) one delight/retention slice;
(4) one distribution action (channel post, partner, store listing) with
attributed link; (5) CRM/payments wiring status until first real shekel.
Ship accumulated in one Ori-present approval session, max 2 cards.
