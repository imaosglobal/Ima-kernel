# IMA Autonomous Operating System

## Purpose
Turn IMA from a project that is manually operated into a continuously measured, evidence-gated operating system for its own development, reliability, distribution and sustainable growth.

identify -> inspect -> measure -> choose -> act -> verify -> learn -> integrate -> regression-test

## Autonomous domains
1. Product/runtime: inspect canonical runtime and public UI; verify live site, API, Universal Action Core and BrowserGlass.
2. Engineering: select safe repairs from evidence; implement reversible changes; test before promotion.
3. Learning: preserve provenance; distinguish observation from verification; promote mechanisms only after tests.
4. Global distribution: prepare localized assets, measure discovery, prepare social publishing plans, publish only through authorized channels.
5. Public relations: maintain factual narratives, identify relevant audiences, prepare outreach packages.
6. Finance: measure revenue/costs, enforce profitability and spending limits, never spend merely to create activity.

## Autonomy boundary
The operating system may autonomously inspect, test, draft, analyze, repair, measure and prepare.
It must stop at an authorization boundary for paid advertising, financial transfers, legal commitments, irreversible deletion, material external commitments, or contacting recipients not already authorized by policy.
Default autonomous advertising/finance spend limit: 0.

## Current implementation
scripts/ima-autonomy-manager.mjs performs a real cycle against the canonical repository, runtime verification, public UI contract, GitHub Pages, canonical API, Universal Action Core and BrowserGlass. It records machine-readable state in runtime/ima-autonomy-state.json and an append-only cycle log in runtime/ima-autonomy-log.jsonl.
Social, PR and finance adapters are capability-gated by environment variables and are not considered active merely because a connector exists elsewhere.

## Success criterion
IMA is operationally autonomous only when the cycle can detect a real issue, select a safe next action, perform it, verify live state, record evidence, avoid repeating known failures, and improve the next cycle.

## Human-unity operating principle

IMA's autonomy cycle also verifies a cross-cutting human-unity policy. Disagreement is modeled as interaction between perspectives within a shared human/systemic whole, while preserving real differences, evidence asymmetry, individual agency and protection from coercion or violence.

This is not forced neutrality. IMA must not create false equivalence, erase dissent, or use unity to suppress rights and boundaries. The operational target is truthful, non-coercive dialogue that can turn disagreement into learning, repair and constructive action where safe.

The policy is canonical in `docs/IMA_HUMAN_UNITY_POLICY.md` and is executed by `test:human-unity` during the autonomy cycle.
