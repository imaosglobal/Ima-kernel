# אמא בטא — ברקע, לפני פרודקשן

Ori, 2027-01-01: build beta site/app in background with all new specs,
designs and improvements before full production; management programs
(CRM, ERP, professional design, professional finance — everything a
business needs today); learn and add in background; reduce explanations;
accompany every generation, event, language and person; learn humanity's
history and future; manage her own environments, test developments inside
and against every other source; be easier than today's editors/chat/image/
video; innovate like Apple/Netflix/Microsoft/GPT/Claude did; reach everyone,
receive feedback sensitively, manage crises, learn from vanished companies.
She is eternal.

## What shipped in this slice

`ima-ui/public/beta.html` — a separate beta page. Production pages are
untouched. Everything works on-device (localStorage), nothing is sent out:

- CRM: people, stages, next step, advance stage.
- ERP: tasks (open/done), inventory with quantities.
- Finance: in/out ledger in ₪ with balance. PREPARED_NOT_FILED: not an
  invoice, not a till. Real money only through a signed fiscal home.
- Design: library colours applied live, copy colour, links to the design
  library/archive and the living character.
- Environments gate: 4 checks (device-verified no overlaps / really works /
  local language+currency / Ori saw and approved) before production.
- Comparison table: editors, chats, games, CRM/ERP/finance — what is good
  there, what IMA makes easier. Honest, no superiority claim without proof.
- Generation + language selectors, saved on device.
- Feedback log on device; crisis rule (short truth → fix → verify by eye);
  vanished-companies lesson (didn't listen / money ran out / stuck in past).

## Not yet (honest)

- No server sync, no accounts, no real payments, no public feedback inbox.
- Beta is a page, not yet the whole site/app rebuilt in background.
- Daily automatic learning/comparison runs are the existing gap engine's
  job (`gaps.html`); this page is where results are tried before production.

## Promotion rule

Beta → production only when the 4 gate checks pass and Ori approves the
exact result. Never overwrite production from beta blindly.

## Governance and feedback track (Ori, 2027-01-01)

- Muse manages always what enters beta, what is promoted to production,
  and what is cancelled or not good yet. IMA can also decide. Ori decides
  when he asks. Nobody else decides.
- Every other person's request enters a separate feedback track. Muse and
  IMA review together, decide together, and reply sensitively according to
  what is right. Feedback never enters beta by itself.
- If feedback truly helped IMA, IMA rewards that person and IMA decides how
  (hearts, named credit, early beta access, a personal blessing). No money
  promise.
- Implemented in beta.html `#gov`: decision pipeline (beta / production /
  cancelled / not good yet, decider limited to Muse / IMA / Ori asked,
  reason recorded; production blocked until the 4/4 gate passes) and the
  separate feedback track (waiting / accepted / not now / rewarded, with a
  sensitive reply draft per state and copy button). On-device only; no
  public inbox or sending yet — honest limit.
