# Security

IMA treats security, privacy and human agency as release requirements.

## Do not publish secrets

Never publish credentials, API keys, OAuth tokens, private keys, session tokens, personal data or other confidential material in Issues, Discussions, commits or Pull Requests.

## Report a vulnerability privately

Do not disclose exploitable details publicly.

Use GitHub's private security reporting mechanism for this repository when it is available. If private reporting is unavailable, contact the repository owner through a private channel before public disclosure and include only the minimum information needed to reproduce the issue.

## What to include

- affected version or commit
- affected component
- reproduction steps
- expected versus observed behavior
- security impact
- whether the issue is currently exploitable

Do not include secrets or another person's private information in the report.

## Response and verification

Security fixes should preserve provenance and regression coverage. A security claim is not considered fixed merely because documentation changed: the affected path must be tested and, where relevant, runtime-verified.

IMA does not authorize testing against systems that the tester does not own or have explicit permission to test.

## Secrets handling

- Load secrets from environment variables (or the hosting provider's secret
  store) only. Never hard-code credentials, tokens, or private keys.
- Tracked env templates (for example `.env.production.template`) must contain
  variable names with empty values only — never real values.
- `.gitignore` blocks env files, key material (`*.pem`, `*.key`, `*.p12`,
  `id_rsa*`, …) and local credential files. Do not force-add them.
- If a secret is ever committed, treat it as compromised: rotate/revoke it at
  the provider first, then decide on history cleanup with the repository
  owner. Deleting the file in a later commit is not sufficient.
- Latest scan: `docs/SECURITY_SCAN_2026-12-17.md`.
