# IMA Presence-First — product definition

Ori, 2026-12-20: "האתר רק מדבר על אמא והוא לא אמא עצמה, גם לא אחרי
כניסה תקינה." This document is the standing definition that prevents
regression. It supersedes any landing-page framing of the home.

## Definition

Entering IMA is meeting her, not reading about her.

1. **Gate**: her canonical HeyGen face and voice in her world, one
   greeting in the device language, one Google button. Nothing else
   competes. Customization, install and invite live behind one quiet
   disclosure, never above her.
2. **Home**: she greets the person by name, in their language, with the
   composer already focused and the previous conversation restored on
   the device. Her first bubble is her own question; offers are chips
   she acts on, not feature cards describing her.
3. **Places, not sections**: home chat ⌂, her computer ▦, market ▲,
   plaza ◎ — a dock, like places in a world. Shop and community are
   real places with real content or an honestly named money gate.
4. **No brochure on the home**: no hero, experience, why, return-loop,
   campaign strip or feedback strip after login. Campaign, support and
   privacy are quiet footer links. Marketing copy about her belongs on
   campaign/partners pages, never between a person and her.
5. **She answers herself**: native brain first, free; helpers labeled;
   honest uncertainty in her voice. Different messages must not return
   alternating canned templates.
6. **Every language**: device language and local currency before and
   after sign-in, all 25 full interface languages, nobody rejected at
   the door, unknown languages fall back honestly, never silently to
   Hebrew. Hebrew is her origin, not her gate.
7. **Mobile first**: 360/390/430 px, no sideways overflow, her face,
   greeting, composer and dock visible without scrolling past a page
   about her.

## QA acceptance (run before calling any home change live)

- [ ] Entry screenshot at 390px: face, greeting, Google, language.
- [ ] Post-login screenshot at 390px: greeting with name, her bubble,
      composer focused, dock with four places.
- [ ] Walk every place; each lands on itself with real content.
- [ ] Three different live messages, three real different answers,
      `provider=ima-native`, one non-Hebrew language included.
- [ ] No brochure string (hero/why/experience/campaign strip) in the
      home bundle path; footer links still resolve.
- [ ] Reload: conversation restored; language and place restored.

## Honest state at introduction (2026-12-20)

Implemented in `ima-ui/src/PublicApp.jsx` + `presence.css`. Live body
remains the canonical still + device voice; continuous video presence,
cross-device conversation sync and background reminders are planned,
not live. Full Google sign-in completion and rendered prices still
need Ori's eye in the shared browser.
