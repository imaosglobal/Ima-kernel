# IMA distribution — code-ready, activation-gated

Four channels, all transport-only: IMA herself (ima-native brain) answers,
or the channel honestly says she is unavailable. Nothing here is live until
its activation gate below is opened by Ori. No placeholders are presented
as done.

| Channel | Files | Builds on (no duplication) |
|---|---|---|
| Telegram bot | `telegram/ima_telegram_adapter.py`, `telegram/.env.example` | `connectors/channels/telegram_agent.py` (normalize/send) + `docs/IMA_TELEGRAM_AGENT.md`; this adds webhook + consent/children gates + brain routing |
| Android TWA | `twa/twa-manifest.json`, `twa/assetlinks.json.template` | PWA #229 (`ima-ui/public/manifest.webmanifest`, `sw.js`); wraps it, does not replace the existing `android/` app |
| Browser extension side panel | `../ima-chrome-extension/sidepanel.html/.js`, `manifest.next.json` | Existing MV3 Browser Bridge extension; additive side-panel chat, popup bridge untouched |
| MCP registry | `mcp/server.json` (identical to repo), `mcp/validate_server_json.py`, `mcp/REGISTRY_SUBMISSION.md` | Agent discovery #213 (`llms.txt`), existing `distribution/mcp/server.json`, partners kit surfaces |

Embed widget (#219) is the web-embed channel and is not rebuilt here; the
side panel talks to the same `/ask` brain contract the embed uses.

## Activation gates — exact, all Ori's
1. **Telegram**: Ori creates the bot with @BotFather, puts
   `TELEGRAM_BOT_TOKEN` + `TELEGRAM_WEBHOOK_SECRET` + `IMA_CHANNEL_SALT`
   in the host secret store (never in git), deploys the WSGI webhook behind
   HTTPS, runs `setWebhook` with the secret, and does one live send/receive
   test. Until then: not a bot, only code.
2. **TWA / Google Play**: Ori's Play Console developer account (one-time
   US$25 fee), package id + signing keystore he owns, stable self-hosted
   512px canonical icon, and Digital Asset Links served at the domain root
   `https://imaosglobal.github.io/.well-known/assetlinks.json` (needs a
   `imaosglobal.github.io` user-site repo or a custom domain — the
   Ima-kernel project site cannot serve it). Then Bubblewrap build + Play
   review.
3. **Chrome Web Store**: Ori's Chrome developer account (one-time US$5
   fee), store listing/privacy review, rename `manifest.next.json` to
   `manifest.json` + update its manifest test in the ship session. Loading
   unpacked locally needs no account and no fee.
4. **MCP registry**: Ori runs `mcp-publisher login github` as
   `imaosglobal` and `mcp-publisher publish` (see
   `mcp/REGISTRY_SUBMISSION.md`). No registry fee. Third-party directories
   are separate Ori account decisions.

Money/legal/security stay Ori's: store fees, signing keys, bot token,
registry login. Code, tests and docs are ready without any of them.
