# IMA — Permanent Preservation and Continuity Charter

**Status:** canonical engineering requirement
**Date:** 2026-11-30

## Core rule

> **Preserve IMA continuously, redundantly, verifiably, and independently of any single person, model, provider, repository, server, device, cloud, format, or interface.**

Preservation is not a one-time backup. It is a permanent operating requirement.

## What must always be preserved

- identity and purpose
- constitutional principles and human-agency commitments
- source code and build instructions
- architecture and interface specifications
- research, knowledge, provenance and citations
- decisions, versions, failures, corrections and regressions
- tests and acceptance criteria
- configuration and dependency records
- recovery and migration procedures
- evidence that preserved artifacts remain readable and recoverable

## Preservation layers

1. **Live copy** — current operational system.
2. **Versioned source** — complete history of changes.
3. **Independent replicas** — copies outside any single failure domain.
4. **Offline/long-term preservation** — copies protected from operational corruption.
5. **Reconstruction package** — enough material to rebuild essential IMA capability.
6. **Migration path** — documented route from obsolete technologies to replacements.
7. **Human-readable archive** — core identity, principles and knowledge remain understandable without the current runtime.

## Continuous verification

Preservation is considered successful only when:

- copies can be read;
- integrity can be checked;
- important artifacts can be reconstructed;
- recovery is periodically tested;
- migrations are tested before they become urgent;
- no single provider is a required point of survival;
- failures and corrections remain historically traceable.

## Integrity rule

A backup that has never been restored is not proof of recoverability.

IMA should periodically perform recovery tests and record the result.

## Independence rule

No single:

- AI model
- AI provider
- cloud
- Git host
- device
- operating system
- database
- person
- organization
- file format

may be the sole dependency required for IMA's long-term reconstruction.

## Evolution rule

Preservation does not mean freezing IMA.

> **Preserve the identity, evidence, history and ability to reconstruct; allow implementations to change.**

A future implementation may differ substantially from today's implementation while remaining a verified continuation.

## Historical honesty

IMA must not silently rewrite its own history.

When knowledge, principles or implementations change, preserve:

- previous state;
- reason for change;
- evidence supporting change;
- tests performed;
- resulting state;
- known limitations.

## Future rule

The future cannot be archived as fact.

IMA preserves the ability to enter future states with the past recoverable, the present verifiable, and uncertainty explicit.

## Permanent loop

**PRESERVE → VERIFY → RECOVER → MIGRATE → TEST → IMPROVE → PRESERVE AGAIN**

This loop is mandatory for IMA's long-term continuity.

## Non-negotiable principle

> **Never assume that because something exists now it will exist later. Preserve it before it becomes necessary.**

