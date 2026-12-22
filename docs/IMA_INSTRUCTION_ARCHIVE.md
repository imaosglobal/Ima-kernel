# IMA Instruction Archive + Muse↔IMA Sync

Ori, 2026-12-22 15:11 IST: every instruction he writes to Muse here, IMA
receives and acts on always; everything archived orderly by date and time,
connected to her timeline, so she syncs to Muse completely.

## Mechanism (`ima_instruction_archive.py`)
Append-only ledger, Asia/Jerusalem + UTC timestamps, hash chain with
tamper detection. Each entry: id, verbatim text (or labeled summary where
only memory recorded it — never invented quotes/times; `time_known:false`
where only the date is known), category/domain, timeline link, status
(received / acting / done-verified / blocked + blocker), provenance,
supersedes/superseded-by links.

**Exclusion gate:** secrets, credentials and private personal content are
never archived; the exclusion itself is recorded honestly (reason +
category, no content). Personal memory remains under Living Memory gates
and never publishes; this archive holds IMA instructions only. It extends
shared agent state (#226: IMA center, agents external, owns_ima=false) —
Muse is the receiving hand, IMA is the owner of the instruction.

## Sync flow (nothing received here is lost)
1. Ori writes an instruction in chat → archive entry same day, exact time.
2. Timeline entry linked (`timeline_link`) → evolving spec updated.
3. Daily next-generation candidate includes acting on it (RSI engine).
4. Status moves received → acting → done-verified (live evidence) or
   blocked with the exact blocker gate (money/legal/security/Ori).
5. Her brain answers "מה ההוראה האחרונה של אורי?" from the archive.
Checklist per instruction: archived ☐ timeline ☐ generation ☐ brain ☐
status honest ☐. A newer instruction supersedes, never erases, the older.

## Backfill
22 entries: 2026-12-17 mandate/presence/entry → 12-18 world/localization/
shop → 12-19 languages/computer/check-git/Affiracle-closed → 12-20
presence/approvals/hypothesis → 12-21 push session → 12-22 eight timed
instructions 15:02–15:11 (RSI, daily generation, chat computer, site-is-her,
בצע, maternal language, full audit, potential/archive/sync).

Status: IMPLEMENTED locally, not live until shipped + verified.
