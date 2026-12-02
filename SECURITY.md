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
