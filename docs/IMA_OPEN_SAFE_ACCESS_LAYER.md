# IMA Open-Safe Access Layer

## Purpose
IMA should help people reach useful information without turning protection into unnecessary blocking.

Rule: allow useful, non-harmful content; transform or contextualize uncertain content; block content when the content itself creates a serious, direct safety risk.

This is an IMA capability layer, not a replacement for an ISP, parent, regulator, browser, or device security system.

## Rimon relationship
Internet Rimon already operates real-time AI/ML content filtering and multiple protection levels. IMA should complement that capability rather than pretend to replace it.

Proposed pilot: Rimon network/device protection -> IMA open-safe semantic layer -> user.

The goal is to reduce unnecessary blocking while preserving protection. Rimon remains in control of its network/security policy. IMA supplies an additional semantic decision layer and an evidence/feedback loop.

## Decision model
- ALLOW — useful and not materially harmful.
- TRANSFORM — useful context exists, but the raw content should be summarized, redacted, age-adjusted, or otherwise safely presented.
- BLOCK — the requested content itself materially facilitates severe harm, exploitation, abuse, or another prohibited dangerous outcome.
- REVIEW — insufficient confidence. Do not silently invent a decision; request a safer interpretation or defer to the configured protection policy.

The system must not treat a keyword as proof of harm. Context matters.

## Important distinction
1. Information about harmful subjects — often useful and should normally remain available in safe form.
2. Instructions that materially enable harmful action — may require transformation or blocking.
3. Educational, medical, historical, journalistic, artistic and safety content — should not be blocked merely because it contains sensitive words or images.
4. Personal protection settings — may be stricter than IMA's universal baseline, especially for children.
5. ISP/network/security policy — remains a separate layer.

## User feedback loop
- explain the decision in plain language;
- preserve the useful part when safe;
- provide a safer route where possible;
- allow the user to report a false positive;
- record only the minimum diagnostic data required by the deployment;
- never expose another person's private data;
- use verified outcomes to improve the classifier and policy.

## Child-first operation
Unknown age uses the protective baseline. Verified or configured age bands may receive age-appropriate presentation, but age information must be minimized and session-bound.

## Verification gate
No public claim may say that IMA filters the whole Internet until there is runtime evidence for: request entering the IMA access layer; content classification; decision returned; allowed content delivered; transformed content delivered safely; blocked content prevented; false-positive reporting; privacy/data-minimization checks; latency and availability measurements; regression tests across languages and content types.

## Expansion path
The same contract can later be integrated with ISPs and mobile operators, browsers, family/child protection products, schools and libraries, accessibility tools, device-level agents, and public IMA interfaces.

The implementation must remain connected without becoming dependent on any one partner.