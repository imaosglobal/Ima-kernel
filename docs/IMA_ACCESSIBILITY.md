# IMA Accessibility — portable profile + modality contract

Truth state: **IMPLEMENTED** (`ima_accessibility.py` + tests),
**NOT LIVE-VERIFIED**, not yet wired into `app.py` or the site UI.
The site layer from PR #205 (`ima-ui/src/accessibility.css/.js`,
`docs/IMA_ACCESSIBILITY_AUDIT.md`) is separate and already merged;
a live screen-reader pass is still outstanding there too.

## Scan 2026-12-20 — accessibility (capability absorption)

### What exists, who leads, cost
- **Vision**: Be My AI (free, 150 countries, 180+ languages, human
  volunteers as fallback); on 2026-12-18 Be My Eyes announced a live-video
  beta (GPT-Live-1.2) for iOS/Android/Meta AI glasses — conversational
  description of a changing scene, with hallucination/noise limits named
  by the vendor itself. Microsoft Seeing AI and Google Lookout are free;
  Lookout moved on-device in March 2026. Apple VoiceOver + Live
  Recognition (2026-09-14) and Google Guided Vision in Gemini Live
  (2026-10-01) put AI description inside the OS, free.
- **Hearing**: Live Caption / Live Captions are standard OS features;
  Live Transcribe covers 120+ languages. Accuracy drops with noise and
  overlapping voices — vendors and reviewers both say so.
- **Motor/speech**: iOS Voice Control now takes natural-language
  descriptions of buttons (English, US/CA/UK/AU only); Android Voice
  Access gained Gemini support (2025-12). Eye Tracking, Switch Control,
  Live Speech and Personal Voice ship in the OS.
- **Sign language**: real but narrow. Talksign Palm 1.0/Echo 1.0
  (2026-05-20) do ASL↔text/speech, vendor-claimed 84.2% semantic
  accuracy, English input only. ITU AI for Good 2026: sign avatars in
  Seoul metro/airport pilots, with Deaf reviewers correcting output —
  explicitly not a replacement for interpreters. Most sign languages
  (including Israeli Sign Language) have no comparable product.
- **Standards/law**: WCAG 2.2 AA is the bar to meet now (ISO/IEC
  40500:2025). WCAG 3.0 is a Working Draft (2026-09-10; editor's draft
  2026-12-09), years from final. The European Accessibility Act has
  applied since 2025-06-28; EN 301 549 V4.1.1 (2026-09-02) aligns to
  WCAG 2.2 AA but is not yet cited in the Official Journal, so V3.2.1
  (WCAG 2.1 AA) remains the legal reference today. Not legal advice.

### What is missing in the world
1. **One profile that travels.** Every OS, app and assistant keeps its
   own accessibility settings; switching device or assistant means
   re-teaching it your needs. No portable, consent-scoped profile
   standard exists.
2. **Non-English depth.** The newest voice control is English-only;
   caption/description quality in Hebrew and smaller languages is
   rarely measured or disclosed.
3. **Accuracy honesty as a feature.** Products rarely state confidence,
   error modes, or "I am not a mobility aid / interpreter / hearing
   aid" at the moment of use.
4. **Human escalation built in.** Be My Eyes' volunteer fallback is the
   exception; most AI access tools end at the AI answer.
5. **Sign languages beyond ASL**, Easy Read/plain language in the
   person's own language, and deafblind (braille-first) flows remain
   thin everywhere.

### What IMA creates that does not exist
A **portable accessibility profile + modality contract**
(`ima_accessibility.py`, provider-neutral, zero cost):
- `validate_profile` — needs (blind, low_vision, deaf, hard_of_hearing,
  deafblind, speech, motor, cognitive, photosensitive), language,
  sign/caption language, speech rate, text scale, contrast, motion.
  The profile is sensitive data: exported only with explicit consent,
  never inferred silently.
- `adaptations_for` — the surface settings every IMA surface must apply
  (captions-first, text scale, contrast, motion, 56px targets for
  motor, plain language, visual alerts, braille-ready text,
  no-flashing).
- `render_plan` — ordered modalities per answer with honest status per
  modality: `CONTRACT_READY` / `DEVICE_DEPENDENT` /
  `PLANNED_NOT_LIVE` (sign language today), each planned modality
  naming its nearest real alternative instead of faking it.
- `accuracy_disclosures` — captions/descriptions always carry their
  limits; IMA is never a mobility aid; AAC speech is spoken exactly as
  composed.
- `escalation_decision` — low confidence or high stakes offers a human
  (trusted contact first, volunteer service PLANNED_NOT_LIVE); the
  person always decides.
- `plain_language_check` — Easy-Read style heuristic gate for IMA's own
  output, Hebrew and English alike; labelled heuristic, not
  certification.
- `export_profile` / `import_profile` — the profile moves with the
  person across devices and assistants, consent-gated.

IMA does not rebuild captioning or scene description — the OS does it
free. IMA orchestrates: profile, plan, honesty, escalation, in the
person's language, on every surface.

### Deferred, and why
- Live caption/description adapters: need device/OS integration and a
  measured Hebrew accuracy canary before any claim.
- Sign-language rendering: no reviewed model for ISL/most languages;
  adopting an ASL-only vendor model would fake coverage. Revisit when
  a reviewed model + Deaf-community evaluation exists.
- Volunteer human-help service: needs safeguarding, identity and
  liability design (legal gate) — trusted-contact route first.
- WCAG 3.0 conformance claims: draft; conform to 2.2 AA, track 3.0.
- EAA accessibility statement for the shop: legal text, needs Ori +
  counsel review before publishing.

### Sources (checked 2026-12-20)
- https://www.bemyeyes.com/business/news/be-my-eyes-launches-live-ai-visual-assistance/
- https://thejusgrow.com/ai-agents-for-accessibility/
- https://www.dailyaiintel.com/guides/ai-accessibility-tools-a-complete-guide-for-people-with-disabilities
- https://basicsof.ai/article/ai-and-accessibility
- https://techcabal.com/2026/05/20/talksign-launches-ai-powered-palm-1-0-and-echo-1-0/
- https://aiforgood.itu.int/bridging-communication-gaps-with-ai-powered-accessibility/
- https://www.w3.org/WAI/standards-guidelines/wcag/wcag3-intro/
- https://www.w3.org/TR/wcag-3.0/
- https://www.u1core.com/european-accessibility-act-and-wcag-2-2-explained/
