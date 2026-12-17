# Security scan — 2026-12-17

Scope (read-only, no repository code executed, no secret values printed —
existence / location / type only):

- Tree filenames at `main` (`06eaec56`, 4,075 files) for secret-like files.
- `.gitignore` coverage (root + `ima-ui/`, `kernel/`, `android/`).
- Dependency manifests: `package.json` files, `requirements.txt`,
  `Dockerfile`, `tools/ima-browserglass/Dockerfile`, `docker-compose.yml`.
- Diffs of the last 50 commits (2026-12-14 → 2026-12-17, 1,997 added lines)
  scanned for credential patterns (private-key headers, GitHub/OpenAI/Google/
  Slack/AWS token formats, JWTs, bearer literals, hardcoded credential
  assignments, URLs with passwords).

Not covered: full-tree file contents (blobless clone; blobs were not bulk
fetched) and history older than the last 50 commits. This scan does not prove
the repository is free of secrets.

## Summary

| Severity | Count | Headline |
|---|---|---|
| High | 0 | No verified secret exposure in the scanned scope |
| Medium | 4 | Outdated runtime deps, Docker secret-baking risk, unpinned third-party clone, stale Dependabot |
| Low | 4 | `.gitignore` gaps, tracked `local.properties`, lockfile-less caret deps, old dev tooling |
| Info | — | Clean template, clean recent diffs, no install scripts |

## Findings

### Medium

1. **Outdated Python runtime dependencies** — `requirements.txt` pins
   `Flask==2.3.3` and `gunicorn==21.2.0` (2023-era; gunicorn 21.x predates
   the 22.0.0 request-smuggling fixes). `requests==2.32.5` and
   `boto3==1.42.13` are current. Upgrade Flask/gunicorn and re-test; do not
   auto-upgrade blindly.
2. **Docker image can bake in local secrets** — `Dockerfile` does `COPY . .`
   and `.dockerignore` does not exclude `.env*`, `*.pem`, `*.key` or similar,
   so a local env/key file present at build time would enter the image.
   Also: base `python:3.10-slim` (3.10 is end-of-life; no digest pin) and no
   `USER` (runs as root). Fix in a follow-up PR (`.dockerignore` + base bump
   + non-root user) with a build test.
3. **Unpinned third-party code in BrowserGlass image** —
   `tools/ima-browserglass/Dockerfile` runs
   `git clone --depth 1 https://github.com/psmux/browserglass.git` (moving
   HEAD, no commit pin) and `npm install` without a lockfile. Pin a commit
   SHA and use `npm ci` with a committed lockfile.
4. **Dependabot does not cover this repo's manifests** —
   `.github/dependabot.yml` points at `autogpt_platform/*` directories that
   do not exist in this tree; only `github-actions` (and `docs/` pip) match
   reality. Root `requirements.txt`, root/`ima-ui`/`kernel` npm and Docker
   get no update PRs. Repoint Dependabot at the real directories.

### Low

5. **`.gitignore` gaps** (fixed in this PR) — root ignore covered `.env`,
   `.env.*` and broad `**/*secret*|*credential*|*password*|*token*` patterns,
   but not `*.pem`, `*.key`, `*.p12`, `*.pfx`, `*.keystore`, `id_rsa*`,
   `.npmrc`, `.pypirc`, service-account JSON, or `**/local.properties`; and
   `.env.*` had no exception for the tracked template. This PR adds those
   patterns plus `!.env.example` / `!.env.production.template`.
6. **Tracked `android/local.properties`** — contains only an `sdk.dir` entry
   (local path disclosure, no credential). Now ignored for the future;
   untracking it (`git rm --cached`) needs owner approval, so it is not done
   here.
7. **Caret-range deps without lockfiles** — `apps/ima-opportunity-mcp`,
   `services/ima-action-mcp`, `tools/ima-browserglass` use `^` ranges and
   have no `package-lock.json`. `ima-ui` (11 caret deps) and `kernel` do
   have lockfiles. Commit lockfiles or pin exact versions.
8. **Old dev tooling** — root `package.json` devDependencies: `hardhat`
   2.19.5, `ethers` 5.7.2 (v5 line), `solc` 0.8.19, `@thirdweb-dev/sdk`
   4.0.99. Dev-only, but stale; review before any contract work.

### Info / clean results

- Secret-like filenames: only `.env.production.template` in the whole tree.
  Verified: all secret variables have empty values (only non-secret
  `OPENAI_MODEL` / `IMA_OPENAI_PERSISTENT_MODE` are set).
- Last 50 commit diffs: **0 credential-pattern hits** in 1,997 added lines.
  Note the window is narrow (3 days, many timeline-reconcile commits).
- No `preinstall`/`install`/`postinstall`/`prepare` scripts in any scanned
  `package.json`; no git/URL/file dependencies; no `*`/`latest` ranges.
- `docker-compose.yml` is minimal: no privileged mode, no inline secrets.
- `SECURITY.md` already existed (private reporting guidance); this PR adds
  secrets-handling rules and links this scan.
- `.gitignore` already excludes legacy launchers (`run_ima*.sh`, noted as
  containing historical credentials); those files are not tracked. If they
  were ever committed in older history, rotation + history cleanup is an
  owner decision — not verified here (older history out of scope).

## This PR (safe fixes only)

- `.gitignore` hardening (finding 5).
- `SECURITY.md`: secrets-handling section.
- This report.

## Report-only — needs owner (Ori) approval, not done here

- Any credential rotation/revocation or git-history rewrite, if a deeper
  full-history scan ever finds a real secret.
- Untracking `android/local.properties`.
- Dependency upgrades with compatibility risk (Flask/gunicorn, Python base
  image, Hardhat/ethers) and the `.dockerignore`/Dependabot/BrowserGlass
  fixes above — each as its own tested PR.
- GitHub settings: secret scanning / push protection / branch protection.
