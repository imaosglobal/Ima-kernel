#!/usr/bin/env node
/**
 * IMA Next Action Tool
 * Read-only, deterministic capability audit.
 *
 * Important: this tool treats every non-LIVE capability state as unfinished work.
 * It does not create a new scheduler or execute external actions.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const registryPath = path.join(root, 'docs/IMA_CAPABILITY_REGISTRY.json');
const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));

const rank = {
  FAILED: -1,
  NOT_VERIFIED: 0,
  PLANNED: 1,
  DESIGNED: 1,
  IMPLEMENTED: 2,
  'IMPLEMENTED_IN_CODE': 2,
  'IMPLEMENTED_IN_CODE / TESTED_PENDING_CI': 2,
  'IMPLEMENTED_IN_CODE / TESTED_PENDING_DEPLOYMENT': 2,
  'IMPLEMENTED_IN_CODE / NOT_VERIFIED_LIVE': 2,
  'IMPLEMENTED_IN_CODE / TESTED_PENDING_LIVE': 2,
  TESTED: 3,
  VERIFIED: 4,
  LIVE: 5,
  DISABLED: 6,
};

const priorityOrder = new Map((registry.priority_order || []).map(x => [x.id, x.priority]));
const capabilityPriority = id => priorityOrder.get(id) ?? 99;

function normalizedState(status) {
  if (status === 'LIVE' || status === 'DISABLED') return status;
  if (status.includes('PENDING_LIVE') || status.includes('NOT_VERIFIED_LIVE')) return 'NOT_VERIFIED_LIVE';
  if (status.includes('PENDING_DEPLOYMENT')) return 'TESTED_PENDING_DEPLOYMENT';
  if (status.includes('PENDING_CI')) return 'TESTED_PENDING_CI';
  if (status.includes('IMPLEMENTED_IN_CODE')) return 'IMPLEMENTED';
  return status;
}

function nextStep(capability) {
  const state = normalizedState(capability.status);
  if (state === 'NOT_VERIFIED' || state === 'DESIGNED' || state === 'PLANNED') {
    return 'Inspect the existing implementation and dependencies; implement the smallest safe slice; add/reuse a reproducible test; then verify the deployment surface.';
  }
  if (state === 'IMPLEMENTED') {
    return 'Run/reuse the reproducible test, inspect boundaries and verify the deployed surface before claiming availability.';
  }
  if (state === 'TESTED_PENDING_CI') {
    return 'Run the existing CI/reproducible test and record the result before promotion.';
  }
  if (state === 'TESTED_PENDING_DEPLOYMENT') {
    return 'Verify the deployed surface and runtime behavior; do not promote from code/test evidence alone.';
  }
  if (state === 'NOT_VERIFIED_LIVE') {
    return 'Run an authorized bounded live verification; record success, failure or blocker and keep the status honest.';
  }
  if (state === 'VERIFIED') {
    return 'Monitor for regression and re-verify after relevant changes.';
  }
  return 'Inspect the capability boundary and evidence state.';
}

const unfinished = registry.capabilities
  .filter(x => !['LIVE', 'DISABLED'].includes(normalizedState(x.status)))
  .sort((a, b) =>
    capabilityPriority(a.id) - capabilityPriority(b.id) ||
    (rank[normalizedState(a.status)] ?? 99) - (rank[normalizedState(b.status)] ?? 99) ||
    a.id.localeCompare(b.id)
  );

const rows = unfinished.map((x, i) => ({
  priority: i + 1,
  id: x.id,
  status: x.status,
  normalized_state: normalizedState(x.status),
  next_step: nextStep(x),
  boundary: x.boundary,
  evidence: x.evidence || [],
  verification: {
    test_verified: x.test_verified ?? false,
    deployment_verified: x.deployment_verified ?? false,
    live_verification_required: !['LIVE', 'DISABLED'].includes(normalizedState(x.status)),
  }
}));

const report = {
  tool: 'IMA Next Action',
  mode: 'read-only; no purchases, messages, account changes, or deployments',
  generated_at: new Date().toISOString(),
  registry_version: registry.schema_version,
  unfinished_count: rows.length,
  // Backward-compatible field used by the canonical capability regression test.
  unresolved_count: rows.length,
  live_or_disabled_count: registry.capabilities.length - rows.length,
  priority_source: 'IMA_SYSTEM_UNIFIED_CONTRACT.json priority_order when available; otherwise registry order',
  rule: 'Every non-LIVE capability remains unfinished until implementation, reproducible test, deployment-surface verification and boundary evidence are satisfied.',
  next_actions: rows,
};

console.log(JSON.stringify(report, null, 2));
if (process.argv.includes('--strict') && unfinished.length) process.exitCode = 2;
