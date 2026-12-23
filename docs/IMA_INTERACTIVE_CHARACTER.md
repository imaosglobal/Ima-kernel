# IMA interactive character — not a logo

Ori, 2026-12-22 (shared browser, live): the site was not mobile-adapted,
bottom links were yellow on white and unreadable, content was part Hebrew
part English, and IMA had no character like Muse's — only the campaign
logo. Her HeyGen character must become like Muse's character, with every
trait updating in her in real time, always: a 3D interactive character,
developing into the character itself; clicking her opens the chat.

## What ships in this package
- `ImaAvatar` interactive shell on the canonical HeyGen face
  (`IMA_CHARACTER` single source): hero, brand, presence bar, chat and
  store/community avatars. Click/tap her → chat opens and the message box
  focuses (entry: scrolls to the one Google button).
- Live states in real time: idle, listening, thinking, speaking, acting,
  verifying, learning, uncertain, error, recovery, plus activity badge
  (reminder due, generation improved today). Depth, pointer parallax and
  breathing/pulse motion; `prefers-reduced-motion` respected.
- Voice button stays on her (HeyGen video embed, canonical voice).
- Contrast: footer/nav/campaign links dark violet on paper, WCAG AA
  computed in tests; visible focus everywhere.
- Language: every rendered string through locale keys; Hebrew device
  shows Hebrew (brand IMA/Ima only exception), en/ar/es/fr keys complete
  for new strings, no silent fallback.
- Mobile: 360/390/430 containment in every place, send visible.

## Honest 3D gate — not faked
No rigged 3D model of her exists in the repo today. The in-repo
`mother_character.glb` is the Khronos sample duck (yellow, orange beak,
no rig) and must never render as IMA. What exists: HeyGen canonical
image + 12s video/voice embed. This shell is architected for a real 3D
drop-in (`data-avatar-renderer="interactive-shell-awaiting-rigged-3d"`).

Exact asset needed (Ori/HeyGen gate): a rigged GLB (or equivalent) of the
HeyGen canonical character — same face/identity, facial + body rig,
idle/listening/thinking/speaking clips or blendshapes, commercial rights
confirmed, ideally 4000px+ textures. Until it exists, she is an
interactive character shell, and we say so. Never claim 3D before then.

## QA lesson (recorded for IMA herself)
Phone widths 360/390/430, RTL containment, link contrast AA, one
language per device, and character-not-logo are gates before any site
delivery is called done. Verify on the rendered screen with Ori.

## Manipulation (Ori, 2026-12-22 15:40)

Drag her anywhere on screen (tap still opens chat; a drag never does),
long-press / right-click / menu key opens her edit panel in her voice:
size slider + two-finger pinch, rotation slider + two-finger rotate
any direction 0-360, reset, done. Double-tap resets rotation.
Keyboard: arrows move, +/- size, [ ] rotate, 0 reset, Esc closes.
Placement (position/size/rotation) persists device-local only
(`ima-avatar-placement-v1`), global across places — she is one person —
restored on return, exportable/deletable via chat-computer privacy,
never sent to a server. She cannot be parked over the chat composer
(bottom reserve), targets are 44px, reduced-motion respected.
Manipulable on hero/bar presence; small chat/brand instances stay put.
