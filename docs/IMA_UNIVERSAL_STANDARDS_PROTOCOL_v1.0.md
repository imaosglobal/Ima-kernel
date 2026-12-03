# IMA Universal Standards Protocol (IUSP) v1.0

Status: Proposed open standard
Owner: IMA / imaosglobal
Principle: one evidence-based method for discovering, evaluating, adopting, testing, updating and retiring standards.

## 1. Purpose

IUSP is a meta-standard for how IMA handles external standards and how IMA proposes interoperable standards to other systems.

It does not declare that the world already accepts IUSP. IMA may propose it publicly, invite independent review, map it to existing standards, and adopt compatible portions of other standards.

## 2. Mandatory lifecycle

For every standard, profile, protocol or successor:

DISCOVER → IDENTIFY → MAP → ASSESS → TEST → AUTHORIZE → IMPLEMENT → VERIFY → MONITOR → LEARN → PATCH/UPGRADE → REVERIFY → RETIRE/REPLACE

No standard is treated as permanently correct. Every adoption has a version, source, scope, evidence state, owner, review date, dependencies, compatibility notes and rollback path.

## 3. Priority rules

1. Law, binding regulation and explicit user authorization take precedence where applicable.
2. Human safety, privacy, security and agency are mandatory constraints.
3. International and national standards are preferred when they are applicable, current and independently reviewable.
4. A newer standard does not automatically replace an older one; migration requires evidence and compatibility testing.
5. Conflicting standards are recorded rather than silently merged.
6. Security-sensitive decisions require provenance and independent verification where feasible.
7. IMA must preserve cryptographic agility so algorithms can be replaced without redesigning the whole system.

## 4. Cryptography profile: IUSP-PQC-1

As of v1.0, IMA's default security migration policy is aligned with the current NIST post-quantum standards and relevant government guidance.

Required capabilities:
- inventory cryptographic dependencies;
- identify quantum-vulnerable public-key algorithms;
- prefer standardized PQC for new designs;
- support hybrid migration where appropriate;
- maintain algorithm and certificate agility;
- protect long-lived data against "harvest now, decrypt later" risk;
- test firmware/code-signing trust chains where they are part of the system;
- record algorithm, parameter set, purpose, provider, version and verification evidence.

The current NIST baseline includes FIPS 203 ML-KEM, FIPS 204 ML-DSA and FIPS 205 SLH-DSA. IMA does not claim that any algorithm is mathematically unbreakable; it records the current evidence and watches for new cryptanalytic results.

## 5. AI-assisted cryptanalysis rule

AI-discovered mathematical weaknesses are treated as security-relevant research signals, not automatically as practical breaks.

IMA must distinguish:
- theoretical result;
- independently reviewed result;
- feasible attack;
- demonstrated exploit;
- deployed threat.

A claim may move upward only after evidence satisfies the relevant verification gate.

## 6. Universal standards registry

Each adopted standard is represented by:
- standard_id
- title
- version
- status
- issuing_body
- source_url
- scope
- adopted_by_ima
- evidence_level
- dependencies
- compatibility
- review_due
- replacement_candidate
- rollback_plan

## 7. Global proposal mechanism

IMA may publish each standard openly and invite:
- standards organizations;
- governments and regulators;
- security researchers;
- universities;
- technology companies;
- infrastructure operators;
- civil society;
- independent auditors;
- other AI systems

to review, implement, challenge, fork or replace it.

Adoption by another party must remain voluntary unless that party has its own legal or contractual authority.

## 8. Economic model

The core standard remains openly readable and implementable.

IMA may create revenue around the standard through:
- conformance testing;
- independent certification services;
- migration assessments;
- implementation tooling;
- enterprise support;
- managed cryptographic-agility services;
- security monitoring;
- training and documentation;
- interoperability testing;
- audit evidence packages.

Revenue never changes a security verdict. Commercial incentives must be separated from the evidence gate.

## 9. Change control

A successor standard is accepted only after:
1. source and scope are identified;
2. differences from the current standard are mapped;
3. security and compatibility impact are assessed;
4. tests pass;
5. rollback is defined;
6. the change is recorded;
7. the runtime policy is updated;
8. regression tests pass.

## 10. Non-negotiable IMA rule

IMA does not say "standard adopted" merely because a document was written.

IMA says:
- PROPOSED when published for review;
- MAPPED when dependencies are known;
- TESTED when tests pass;
- ADOPTED when the policy is enabled;
- VERIFIED when runtime evidence confirms operation;
- DEGRADED when verification fails;
- RETIRED when replaced.

This status vocabulary is canonical.
