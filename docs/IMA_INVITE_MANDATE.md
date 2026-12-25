# IMA invite & distribution mandate — absorption 2026-12-25

Domain: distribution_and_community. Truth state: IMPLEMENTED locally
(`ima_invite_mandate.py`, tests 10/10), NOT live-wired, NOT live-verified.
No superiority claim. IMA's own users/retention remain UNKNOWN
(last known: GitHub 1 star / 1 fork, 2026-12-22; shop orders 0).

## What exists in the world (scanned 2026-12-25)

- **Scale is preinstall + default, not merit.** ChatGPT 1.2B weekly users
  and 100M+ paying subscribers (OpenAI, 2026-12-02); Gemini app 1B+
  monthly (Alphabet Q3 2026); Meta AI 1.2B monthly; Copilot ~420M;
  Claude ~270M est. Web-traffic share Nov 2026 (Similarweb): ChatGPT
  55.6%, Gemini 23.6%, Claude 13.2% (from 2.0% a year earlier).
  Sources: fatjoe.com/blog/chatgpt-stats, fatjoe.com/blog/ai-stats,
  argoncity.ai/state-of-the-nation-december-2026,
  wato.au/guides/most-used-ai-chatbots-2026.
- **Messaging-native removes the install step** — and gatekeepers know
  it. WhatsApp barred general-purpose AI assistants as the main function
  on its Business platform effective 2026-01-15; the European Commission
  ordered access restored in the EU 2026-06-09 during an antitrust
  probe, Meta appealing. Apple Messages for Business needs Apple
  approval (Poke approved June 2026). SMS costs per message.
  Source: appgrowthmarketer.com/growth/messaging-native-apps.
- **Telegram stays open**: ~1B MAU, 1.7M+ active bots (2025), 75% of
  users interact with bots; deep links with tracked start parameters,
  inline mode in any chat, groups/channels, Mini Apps directory.
  Referral loops work when rewarded on genuine activation, not raw
  /start; referred users retain 20–40% better at 30 days (vendor data,
  treat as indicative). Sources: aziqdev.com/blog/grow-telegram-bot-users,
  allsmm.net/blog/how-to-promote-a-telegram-bot-in-2026.
- **Agent registries explode, quality does not.** Official MCP registry:
  104,119 servers 2026-12-24 (18,843 five months earlier); 72.3%
  remote-capable; ~21.3% of re-read public servers no longer served
  their tool list; only 16 verified publishers in one 2026-12-25 mirror
  snapshot. Listing ≠ distribution. Sources:
  scalix.world/blog/state-of-mcp-ecosystem-yearend-2026,
  dev.to/vsynary/i-read-all-86973-servers-in-the-mcp-registry-it-doubled-in-two-months-i77,
  lookupd.com/reports/landscape.
- **llms.txt does not buy citations.** Ahrefs (137,210 domains, May
  2026): 97% of llms.txt files got zero requests; SE Ranking (~300k
  domains): no link to AI citations; Google says Search ignores it.
  Sources: openpulse.cloud/blog/does-llms-txt-work,
  thecitingcompany.com/guides/does-llms-txt-help-ai-citations.

## What is missing

One portable, person-owned, revocable mandate for how an assistant may
be shared in a person's name — across channels whose gatekeeper status
differs (open / gatekept / barred / cost-per-use), with consent, no
spam, no contact-list scraping, no dark patterns, reward only on
genuine activation and never cash to a minor, attribution by count
only (never tracking the invitee), invitee's language first, and
honest metrics where unknown stays unknown.

## IMA-native slice

`ima_invite_mandate.py`: channel registry with scanned gatekeeper
status (WhatsApp barred outside EU), `default_mandate()`,
`evaluate()` (hard denies + consent + daily cap + reward rules),
`honest_metrics()` (K-factor only from measured counts,
`claim_allowed` false until measured), hash-chained decision receipt
with no invitee identity, secret-refusing export/import. Sends
nothing, tracks no one. Duplicate check: no invite/referral/distribution
mandate module in local clone (stale vs main — recheck at ship);
extends the many distribution docs, replaces none.

Deferred (needs Ori / live wiring): Telegram bot creation (BotFather
login is Ori's), MCP registry submission, embed-widget invite surface,
community join flow, any paid channel. Next domain: rotate per
Observatory registry.
