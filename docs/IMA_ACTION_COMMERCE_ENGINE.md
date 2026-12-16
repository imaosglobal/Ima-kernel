# IMA Action Commerce Engine

Status: canonical product extension proposal
Date: 2026-12-16

## Purpose

Turn IMA's real-world action capability into useful, verifiable products without creating a second revenue system.

The product is not "AI clicks for you". The product is:

**IMA understands a goal, connects to an authorized environment, acts with the person, verifies the result and leaves evidence.**

## Capability expansion

IMA combines the lessons of modern computer-use systems with its existing Universal Action Core and LIVE-001 architecture.

### 1. Continuous multimodal workspace

When the host permits it, IMA can consume live screen/video and voice rather than relying only on turn-by-turn screenshots.

### 2. Real-time collaboration

The user can interrupt, redirect, teach or take over during execution.

### 3. Teach mode

IMA can point to UI elements, annotate the screen, explain what it is doing and let the user learn instead of merely automating.

### 4. Universal action hierarchy

Prefer structured interfaces before visual control:

API → WebMCP → CLI → accessibility → deterministic UI → visual fallback → human takeover.

### 5. Verify-before-done

An action is not considered complete because the model says it is complete. IMA observes the result, checks the expected state and reports evidence.

### 6. Device continuity

Use the existing IMA Universal Device Bridge and LIVE-001 contract to support browser, Android and desktop surfaces. The current runtime remains evidence-gated; documentation alone never upgrades capability state.

### 7. Action memory without private-memory leakage

IMA can learn reusable workflow patterns without copying private user content into global learning. Personal data stays within the user's authorized scope.

### 8. Action marketplace

The same capability layer can distribute verified workflows, adapters, accessibility packs, developer integrations and organization-specific recipes through the existing IMA Store.

## Commercial products

### A. IMA Action Pilot

A bounded organizational pilot:
- define one workflow;
- connect one approved environment;
- execute with human approval;
- verify outcomes;
- deliver an evidence report.

Pricing is quote-based until demand and delivery cost are measured.

### B. IMA Action Audit

A fixed-scope assessment of an organization's browser/desktop workflow:
- where humans lose time;
- which steps can be structured;
- where computer use is appropriate;
- risk/authorization map;
- verification plan.

This is intentionally sellable before full autonomous execution is available.

### C. IMA Accessibility Action Pack

A workflow package that helps a person operate selected software by voice, keyboard, accessibility APIs and visual guidance.

It is sold as a verified capability package, not as a claim of universal accessibility.

### D. IMA Device Setup

Guided installation and verification of the IMA Device Bridge on an approved Android/desktop environment.

The setup service includes capability discovery, permission review, connection verification and a rollback/revoke path.

### E. IMA Verified Workflow Packs

Reusable recipes such as:
- website QA;
- analytics checks;
- content publishing preparation;
- file organization;
- multilingual review;
- accessibility testing;
- evidence collection.

Each pack declares required capabilities, supported hosts, risks and verification criteria.

### F. IMA Integration / Enterprise

Provider-neutral MCP/API integration for organizations that want IMA's authorization, verification and provenance layer around their existing agents and tools.

## Revenue funnel

FREE DEMO
→ useful first action
→ capability discovery
→ workflow assessment
→ paid pilot
→ verified outcome
→ reusable workflow pack
→ recurring integration/support

The first conversion is useful work. Payment follows demonstrated value.

## Revenue-before-spend

This engine uses the existing IMA revenue gate. It does not authorize new paid AI/API spending.

No payment is considered revenue until an external provider confirms the economic event and the canonical ledger records evidence.

## Differentiation

The market already contains computer-use agents. IMA should not claim invention of that primitive.

IMA's defensible product combination is:
- human-authorized action;
- adaptive capability discovery;
- structured tools before visual control;
- real-world verification;
- user interruption and takeover;
- evidence/provenance;
- provider-neutral interoperability;
- accessibility-first workflows;
- reusable action knowledge without exposing private memory.

## Safety

Screen text, documents and websites are untrusted inputs. They cannot grant IMA additional permission.

Consequential actions require confirmation unless a narrowly scoped policy explicitly permits them. Purchase, deletion, external data transmission and other irreversible operations remain confirmation-gated.

## Implementation gates

A capability becomes public only when its actual runtime state is verified.

For LIVE-001:
HOST_VIEW_AVAILABLE
→ HOST_WIDGET_AVAILABLE
→ IMA_RENDER_AVAILABLE
→ DEVICE_VIEW_AVAILABLE
→ DEVICE_CONTROL_AVAILABLE
→ END_TO_END_VERIFIED

Until then, IMA may expose the design and diagnostic surface but must not claim the live capability exists.

## Success metrics

Track:
- successful action rate;
- verified completion rate;
- human takeover rate;
- time saved;
- repeat workflow rate;
- pilot-to-paid conversion;
- gross revenue;
- net revenue after direct delivery/payment costs;
- revenue per active organization;
- support burden;
- safety/authorization incidents.

These metrics become the evidence base for pricing and expansion.
