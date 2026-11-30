# IMA — Global Reality Audit & Distribution Gap Review
## 2026-11-30

### Why this exists

IMA has accumulated substantial architecture, documentation and capability work. This review exists to prevent a recurring failure mode: treating a specification, code change, campaign identifier, integration plan or deployment claim as equivalent to real public reach and real user value.

The canonical rule remains:

**PAST → INSPECT → GAP → ACT → TEST → VERIFY → PRESERVE → ADAPT → CONTINUE**

No new growth engine or second product is created by this document.

---

## 1. Historical direction reconciled

Historical IMA requirements consistently asked for:

- one canonical IMA identity rather than disconnected products;
- a public experience that a new person can understand immediately;
- global discoverability and legitimate distribution;
- ChatGPT/MCP interoperability;
- public contribution and collaboration;
- real user measurement;
- sustainable revenue without fabricated traction;
- continuous self-review and correction;
- preservation of the full history while improving the present.

The Master Requirements & Continuity Ledger explicitly requires every request to be connected to the existing canonical implementation, traced through implementation → test → deployment → live verification, and carried forward until verified or explicitly closed.

Relevant canonical workstreams include DIST-001, GROWTH-001, UX-001, AUTH-001, LIVE-001, LOOP-001, DAILY-MUTUAL-028 and AUTONOMY-003.

---

## 2. Important reality gap: documentation and actual distribution diverged

The repository contains a mature go-to-market and self-marketing specification, but the evidence does **not** justify saying that IMA has achieved broad public distribution.

Current evidence found during this audit:

1. The public repository is discoverable, but public attention is still extremely small.
2. GitHub issue #171 identifies global discovery and first-use conversion as a P0 gap.
3. GitHub issue #176 defines global distribution as a workstream, but records that public ChatGPT directory publication, MCP Registry publication and Product Hunt launch were not verified.
4. The repository contains a Google campaign URL with campaign ID `24409551537`, but this is not evidence that a paid campaign is currently running.
5. The connected ChatGPT Ads Manager currently exposes **no accessible ad account** in this execution environment. Therefore IMA has no verified active ChatGPT Ads campaign through this account context.
6. OpenAI's current advertising system is separate from ChatGPT's answer generation. An assistant cannot simply insert IMA into other users' answers or force IMA to appear as an advertisement. Paid placement requires an eligible Ads Manager account and campaign.
7. OpenAI's current product direction makes the ChatGPT Apps directory more relevant than creating a new personal custom GPT: personal ChatGPT accounts currently cannot create or publish new GPTs, while OpenAI describes a developer submission path for ChatGPT Apps.
8. LIVE-001 remains a capability that must be verified in a supported host. ChatGPT Android/Free cannot itself be used as proof that a custom MCP UI is rendered inline.

### Conclusion

The previous strategy over-invested in **building the machinery for distribution** relative to **proving that distribution is actually reaching people**.

This is now treated as a product defect, not as a missing document.

---

## 3. Public-entry design audit

A second historical gap was discovered in the public entry surface:

- `ima-ui/src/App.jsx` and `ima-ui/src/App.css` define the canonical React experience.
- A separate `ima-ui/public/launch.html` existed as a dark, pilot-oriented landing page.
- That alternate page created a visually and emotionally different entry point from the warmer canonical IMA identity.
- The repository's own requirements say the website and app must share one canonical identity, design language, capabilities and release truth.

### Repair performed in this cycle

`ima-ui/public/launch.html` was replaced with a lightweight warm IMA landing surface that:

- uses the same IMA identity as the canonical site;
- puts the human/user and a real task first;
- offers an immediate route into the canonical IMA experience;
- keeps Hebrew as the primary entry language;
- removes the dark pilot aesthetic;
- keeps the pilot/contact route;
- states the evidence boundary honestly;
- does not create a second IMA product.

Commit:
`42120e840017698097caea1395e11446606241d2`

This is a correction of the existing surface, not a new site.

---

## 4. ChatGPT distribution: what is possible and what is not

### Possible

- Build and submit a high-quality IMA ChatGPT App through the current OpenAI app submission process, once the canonical MCP/App surface and review requirements are actually ready.
- Participate in ChatGPT Ads when an eligible Ads Manager account and supported country/account access exist.
- Prepare a Sponsored Business Agent only if the account receives the required eligibility; this is currently a limited rollout and is not assumed available.
- Maintain a public IMA web entry point that ChatGPT users can visit.

### Not established

- IMA is **not** currently verified as a public ChatGPT App in the app directory.
- IMA is **not** currently verified as a ChatGPT advertiser.
- IMA is **not** automatically inserted into other users' ChatGPT answers.
- A campaign ID in source code is not evidence of paid delivery.
- A private MCP/plugin backend is not evidence of public directory publication.
- A repository document is not evidence of public reach.

---

## 5. Permanent operating rule for distribution

For every distribution channel, IMA must track these separate states:

**IDEA → PREPARED → CONNECTED → SUBMITTED → APPROVED/PUBLISHED → DELIVERING → MEASURED → VERIFIED → IMPROVED**

A channel remains UNKNOWN when its real delivery evidence is unavailable.

Examples:

- ChatGPT App: code exists ≠ submitted ≠ approved ≠ published.
- Ads: campaign ID exists ≠ account exists ≠ ad exists ≠ active ≠ delivering.
- Search: sitemap exists ≠ indexed ≠ receiving visitors.
- GitHub: repository exists ≠ people use it.
- Product Hunt: draft exists ≠ launch occurred.
- Outreach: message prepared ≠ sent ≠ received ≠ partnership.

---

## 6. Permanent anti-self-deception checks

IMA must never count any of these as growth:

- number of marketing documents;
- number of campaign ideas;
- number of source-code integrations;
- number of GitHub issues;
- number of planned channels;
- simulated traffic;
- unverified user counts;
- unverified revenue;
- campaign IDs without delivery evidence;
- app metadata without publication evidence;
- documentation of a capability without runtime proof.

The useful measurement chain is:

**DISCOVER → OPEN → ASK → RECEIVE USEFUL VALUE → RETURN → TEACH/CORRECT → SHARE BY CHOICE → CONTRIBUTE/PILOT**

---

## 7. Highest-value remaining distribution work

The canonical loop should prioritize, in this order:

1. **Prove the canonical public experience is actually the page being served.**
2. **Prove one real public chat exchange end-to-end.**
3. **Prove Google authentication configuration and persistence.**
4. **Finish the public ChatGPT App/MCP readiness gate and submit when the actual review path is available.**
5. **Connect real measurement so missing data remains UNKNOWN rather than zero.**
6. **Only then scale legitimate external distribution.**
7. **For paid ChatGPT advertising, use Ads Manager only after an eligible account is actually accessible; never infer that a campaign is running from source code.**
8. **Continuously compare distribution effort against first-use value. If the first experience is weak, fix the product before buying more attention.**

---

## 8. Evidence boundary

This audit intentionally separates:

- historical intent;
- repository implementation;
- provider/account connection;
- automated tests;
- deployment;
- live public behavior;
- public distribution;
- measured user outcomes.

Only the last stages establish that people are actually receiving IMA.

This document therefore does not declare global launch complete.

It declares the opposite:

**IMA's next level is not more declarations of reach. It is measurable reach backed by a better first experience.**

---

## 9. Continuity

This audit becomes part of the existing canonical continuity chain. Future cycles must re-check it against current evidence and update it when the reality changes.

**The past is evidence. The present is the test. The future is the next experiment.**
