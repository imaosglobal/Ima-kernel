#!/usr/bin/env bash
set -euo pipefail

echo "== SECRET SCAN =="

patterns='(BEGIN (RSA|OPENSSH|EC|DSA) PRIVATE KEY|sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AIza[0-9A-Za-z_-]{20,}|password[[:space:]]*[:=][[:space:]]*[^[:space:]]{12,}|api[_-]?key[[:space:]]*[:=][[:space:]]*(sk-|AKIA|ghp_|github_pat_|AIza))'

# Scan tracked source/config files only. Generated snapshots, vendored assets,
# and this detector itself intentionally contain example secret patterns.
# Workflow additions have a separate community-contribution secret gate.
if git grep -nIE "$patterns" --   ':(exclude).github/SECURITY_CHECK.sh'   ':(exclude).github/workflows/**'   ':(exclude)startup/ima_memory.json'   ':(exclude)establish_ima_global_rights.sh'   ':(exclude)assets/**'   ':(exclude)ima-ui/node_modules/**'   ':(exclude)**/*.lock'   ':(exclude)**/*.pyc'   ':(exclude)**/*.glb'   ':(exclude)**/*.svg'   ':(exclude)**/*.png'   ':(exclude)**/*.jpg'   ':(exclude)**/*.jpeg'   ':(exclude)**/*.gif'   ':(exclude)**/*.webp'   ':(exclude)**/*.ico'   ':(exclude)ima-ui/dist/**'   ':(exclude)**/*.min.js'; then
  echo "SECRET_SCAN=FAIL"
  exit 1
fi

echo "SECRET_SCAN=PASS"
