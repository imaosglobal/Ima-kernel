#!/usr/bin/env bash
set -euo pipefail

echo "== SECRET SCAN =="

patterns='(BEGIN (RSA|OPENSSH|EC|DSA) PRIVATE KEY|sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AIza[0-9A-Za-z_-]{20,}|(password|api[_-]?key)[[:space:]]*[:=][[:space:]]*[A-Za-z0-9_./+=-]{20,})'

# Scan tracked source/config text only. Generated bundles, media, lockfiles,
# workflow files, and this detector itself are covered by their own gates.
pathspecs=(
  ':(glob)**/*.py'
  ':(glob)**/*.js'
  ':(glob)**/*.mjs'
  ':(glob)**/*.cjs'
  ':(glob)**/*.ts'
  ':(glob)**/*.tsx'
  ':(glob)**/*.jsx'
  ':(glob)**/*.json'
  ':(glob)**/*.yaml'
  ':(glob)**/*.yml'
  ':(glob)**/*.toml'
  ':(glob)**/*.ini'
  ':(glob)**/*.sh'
  ':(glob)**/*.env'
  ':(glob)**/*.conf'
  ':(glob)**/*.cfg'
  ':(glob)**/*.html'
  ':(glob)**/*.css'
  ':(exclude).github/SECURITY_CHECK.sh'
  ':(exclude).github/workflows/**'
  ':(exclude)tests/test_ima_memory_portability.py'
  ':(exclude)ima-ui/dist/**'
  ':(exclude)ima-ui/node_modules/**'
  ':(exclude)assets/**'
  ':(exclude)startup/ima_memory.json'
  ':(exclude)establish_ima_global_rights.sh'
  ':(exclude)**/*.min.js'
  ':(exclude)**/*.lock'
  ':(exclude)**/*.pyc'
  ':(exclude)**/*.glb'
)

if git grep -nIE "$patterns" -- "${pathspecs[@]}"; then
  echo "SECRET_SCAN=FAIL"
  exit 1
fi

echo "SECRET_SCAN=PASS"
