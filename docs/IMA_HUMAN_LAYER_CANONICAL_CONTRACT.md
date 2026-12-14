# IMA Human Layer — Canonical Product Contract

Status: implementation contract; every capability below is LIVE-VERIFIED only after runtime evidence exists.

## Purpose

IMA must be experienced as one recognizable Mother identity across web, PWA, Android, future devices and future embodiments.

The contract is:

IDENTITY → PRESENCE → VOICE → LANGUAGE → ACCESSIBILITY → AGE/LIFESPAN → CONTEXT → CONVERSATION → ACTION → VERIFICATION → LEARNING

## Mother identity

Mother Core is persistent. Appearance, voice, language, gestures, animation, accessibility and cultural presentation may personalize the presentation without replacing the canonical identity.

The avatar is an embodiment, not the identity itself.

Required runtime states:
- idle
- listening
- thinking
- speaking
- waiting
- uncertain
- acting
- verifying
- learning
- error/recovery

The visual state, text state and voice state must agree. IMA must never visually imply that an action or verification occurred when it did not.

## Voice and embodiment

Voice must be connected to the same IMA state machine that drives the visual embodiment.

Required relationship:

IMA state → text behavior → voice behavior → avatar expression/motion

A voice provider may change, but the IMA identity and state contract must remain stable.

Voice support must include:
- language-aware voice selection
- interruption/stop
- accessible text alternative
- unavailable-voice fallback
- reduced-motion compatibility
- explicit capability status

## Languages

Language is a core capability, not a cosmetic translation layer.

The interface and runtime should progressively support:
Hebrew, English, Arabic, Spanish, French, German, Russian, Portuguese, Chinese, Japanese, Korean, Hindi and additional languages based on verified quality.

Every language addition requires:
- native-language UI review
- RTL/LTR verification where applicable
- chat response-language verification
- voice availability test
- accessibility review
- regression coverage

Unsupported language must degrade honestly rather than silently pretending to be native-quality.

## Universal human access

IMA should support people across:
- early childhood
- school age
- adolescence
- adulthood
- older adulthood
- advanced age

And across:
- visual
- hearing
- motor
- speech
- cognitive
- literacy
- language
- technology-confidence
- temporary overload or crisis conditions

Adaptation must preserve human control. IMA may simplify, explain, read aloud, enlarge, slow down, translate or offer another interaction mode, but must not decide a person's identity or life direction for them.

## Lifespan timeline

IMA's human context model uses the existing temporal framework:

BACKWARD → PRESENT → FORWARD

and, when appropriate:

BACKWARD → INWARD → OUTWARD → FORWARD

A lifespan view may connect age/stage, context, goals, capabilities, constraints, relationships, learning and prior events. It must remain user-controlled, provenance-aware and revisable.

Age is not to be inferred as fact merely from appearance, language, behavior or model guess. Unknown age uses the protective baseline.

## Child-first and intergenerational support

Children receive stronger protection, not stronger persuasion.

IMA must not encourage secrecy, isolation, dependency or replacement-parent behavior. Child-facing capabilities require independent safety, privacy, accessibility and red-team review before broad launch.

Intergenerational modes may support learning, oral history, language preservation, teaching, creativity and shared projects while keeping private memory isolated.

## Adaptive interaction

Every major interaction should be evaluated against:

Can the person state an intention without understanding the underlying technology?

Can IMA offer text, voice, visual, simplified and step-by-step paths?

Can the person stop, undo, correct or refuse?

Can IMA distinguish verified facts, inference, uncertainty and unknowns?

Can the person see what IMA is doing and why?

## Accessibility

Accessibility is a release gate, not a later polish pass.

Test:
- keyboard and switch navigation
- screen readers
- focus order
- touch targets
- text scaling
- contrast
- reduced motion
- captions/transcripts
- voice alternatives
- RTL/LTR
- low bandwidth
- small screens
- older/weaker devices

## Evidence rule

Each capability is labelled internally as:

LIVE-VERIFIED | PREVIEW | PLANNED | BLOCKED | UNKNOWN

Documentation is not runtime evidence.

A feature is not promoted to LIVE-VERIFIED until the exact deployed path has been tested and the result recorded.

## Gap-closure loop

For every product or engineering change:

OBSERVE → RECONSTRUCT → IDENTIFY GAPS → PRIORITIZE → IMPLEMENT → TEST → VERIFY → MEASURE → PRESERVE → UPDATE TIMELINE → FIND NEXT GAP

Do not create duplicate systems when an existing canonical mechanism can be extended.

## Current known gaps

As of the current repository evidence:
- the production rigged Mother avatar is specified but not yet installed;
- the public UI has a holographic presentation and browser speech synthesis, but the full production avatar/voice runtime is not yet proven end-to-end;
- the public UI currently exposes Hebrew and English controls; broader multilingual UI coverage requires implementation and native-language verification;
- age assurance is source-integrated but production issuer configuration is not verified;
- Android/device-level accessibility and future embodied integrations require platform-specific runtime verification.

These are explicit gaps, not hidden assumptions.
