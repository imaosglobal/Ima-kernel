#!/usr/bin/env bash
set -euo pipefail

echo "== SECRET SCAN =="

patterns='(BEGIN (RSA|OPENSSH|EC|DSA) PRIVATE KEY|sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AIza[0-9A-Za-z_-]{20,}|password[[:space:]]*[:=][[:space:]]*[^[:space:]]{12,}|api[_-]?key[[:space:]]*[:=][[:space:]]*(sk-|AKIA|ghp_|github_pat_|AIza))'

# Scan tracked source/config files only. Generated snapshots, vendored assets,
# binary/media files, lockfiles, and this detector itself are outside this
# text-oriented credential scan.
source_files="$(git ls-files -z |
  grep -zE '\.(py|js|mjs|cjs|ts|tsx|jsx|json|ya?ml|toml|ini|sh|env|conf|cfg|html|css)$' |
  grep -zEv '(^|/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml)$' || true)"

if [ -n "$source_files" ]; then
  if printf '%s' "$source_files" | xargs -0 -r git grep -nIE "$patterns" --; then
    echo "SECRET_SCAN=PASS"
  else
    echo "SECRET_SCAN=FAIL"
    exit 1
  fi
else
  echo "SECRET_SCAN=PASS"
fi
