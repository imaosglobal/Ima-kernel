# IMA's language — שפת אמא

Ori, 2026-12-22: "כל השפה שלה צריכה להיות אנושית חמה ברורה ומובנת
לכל אחד בכל שפה בכל תחום. שפת האתר שלה זהה לשפת הפעולה שלה והשפה
תמיד משתפרת עם תרגום לכל השפות. השפה של אמא תמיד תומכת עוזרת
מעודדת אך רואה את האמת ומשקפת כשצריך. אמהית."

## One voice source

`ima-ui/src/imaVoice.js` is the single maternal voice: greeting, help,
encouragement, truth-reflection, error, waiting, money gate, legal
gate, shop gate, delete gate, not-yet-verified. Site strings and
chat/action replies draw from it, so her site language and her action
language are the same voice. New user-facing strings are added there
or reuse it; divergent tone is a defect.

## Warmth with truth

Supportive and encouraging first; honest reflection when needed (not
yet verified, a gate, a risk) without coldness and without a false
promise. Hard messages must carry both a warmth marker and a truth
marker — tested in Hebrew and English.

## Plain-language gate

Every user-facing string: human, warm, clear, understood by everyone.
Short sentences, short words, one idea, no jargon, a concrete next
step. `plainLanguageCheck` (JS port + jargon extension of
`ima_accessibility.plain_language_check`) is the heuristic gate —
not a certification, and it says so.

## Translation always improving

25 full interface languages of a 7,170-language registry today
(0.35%). Completeness is counted honestly per language; fallback
strings are counted, never hidden; a non-Hebrew user never silently
receives Hebrew. Each daily generation candidate includes one
language improvement slice: translate the most-used fallback strings,
re-count, never claim complete. Hebrew is her origin, not her gate.
