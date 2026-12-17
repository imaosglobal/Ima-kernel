# IMA consent-memory contract — export / delete / import

Truth state: **IMPLEMENTED** (`ima_memory_consent.py` + `tests/test_ima_memory_consent.py`,
10 tests passing locally) · **NOT LIVE-VERIFIED** · **NOT yet wired into `app.py`**
(deliberately: open PRs #195/#200 own `app.py` changes; wiring is the documented
next slice below, after they merge).

## What already existed (VERIFIED on main `06eaec5`)

- `GET/PUT /ima-api/memory/consent`, `GET /ima-api/memory/export`,
  `DELETE /ima-api/memory` in `app.py`, session-authenticated, backed by
  `.ima/memory/universal_interaction_memory.py` (`interaction_memory`,
  `memory_consent`, `memory_audit` tables). UI client:
  `ima-ui/src/services/imaChat.js` (`getMemoryConsent`, `setMemoryConsent`,
  `exportMemory`, `deleteMemory`).
- Capture requires stored `GRANTED` consent; credential-like content is refused.
- PR #200 (open, unmerged) adds in-session consent fact memory in the native
  brain — session-scoped, not persistent portable memory. This contract is the
  persistent layer underneath it, not a duplicate.

## The gaps this closes (VERIFIED)

1. **Delete/export were incomplete.** Chat Q/A rows live in
   `public_memory.messages` (appended when consent is `GRANTED`, read by
   `recall()`), but export omitted them and delete left them in place.
   "Delete my memory" did not delete the conversation memory.
2. **Consent was one global flag** — no way to allow conversation memory but
   refuse interaction/learning memory, or vice versa.
3. **No portable format**: export was an ad-hoc record list with no schema
   version, provenance, or integrity checksum; there was no import path and
   therefore no import validation.
4. **No tombstones**: nothing prevented a deleted record from coming back via
   a later restore/import.

## The contract (`ima_memory_consent.py`, stdlib only)

Scopes: `conversation` → `messages` table; `interactions` →
`interaction_memory` table. Subject ids use the same SHA-256 scheme as
`public_memory._safe_user_id`, so rows line up with the existing store.

- `get_consent(db, user)` / `set_consent(db, user, scope, status)` — per-scope
  rows in new `memory_consent_scopes`; absent scope rows fall back to the
  legacy global `memory_consent` row (`source: "legacy-global"`), so existing
  users' effective consent does not change on adoption.
- `export_bundle(db, user, scopes=None)` — versioned bundle
  (`IMA-CONSENT-MEMORY-BUNDLE-1.0`): `exported_at`, hashed subject id,
  per-scope consent, records per scope, provenance (source tables, counts),
  SHA-256 checksum over canonical JSON. Export does **not** require `GRANTED`
  consent — a user may export in order to leave.
- `delete_scope(db, user, scope)` / `delete_all(db, user)` — deletes rows in
  **both** tables (per scope or all), writes a tombstone per record
  (record id + content hash, never content) into `memory_tombstones`, and sets
  that scope's consent to `DENIED`.
- `validate_bundle(bundle)` — schema, checksum, per-record shape, and
  credential-marker rejection; returns error list, never raises on bad input.
- `import_bundle(db, user, bundle, allow_resurrect=False)` — requires explicit
  stored `GRANTED` consent for every scope in the bundle (importing is never
  implicit consent), skips duplicates by content hash, and skips tombstoned
  records unless the user explicitly chooses resurrection.

## Explicitly out of scope / UNKNOWN

- **Legacy JSON memory files in the repo** (`unified_memory.json`,
  `.ima_mom_memory.json`, `ima_memory.json`, `conversation_memory.json`,
  `memory.json`, `memory_backup.json`, …) contain founder-era conversation
  data committed to git. They are not per-user runtime memory and this contract
  does not export/delete them. Whether they should remain in the repo at all is
  a privacy decision for Ori — flagged, not acted on here.
- **Backups / Render disk snapshots / logs**: deletion here covers the live
  SQLite store only. Retention in backups is UNKNOWN and needs an ops policy.
- **Generalized learning**: `authorized_learning` rows are exported/deleted
  with the `interactions` scope; anything already distilled into shared
  learning is not recalled by deletion (stated honestly, not hidden).
- **Children / guardian consent**: not modelled yet; needs Ori's policy input
  before any child-facing memory is enabled.

## Wiring plan (DOCUMENTED-PLANNED, after #195/#200 merge)

1. `GET /ima-api/memory/export` → return `export_bundle(...)` (keep old
   `records` field for one release for UI compatibility).
2. `DELETE /ima-api/memory?scope=conversation|interactions|all` →
   `delete_scope`/`delete_all`; default `all` (fixes the incomplete delete).
3. `PUT /ima-api/memory/consent` accepts `{scope, status}`; without `scope`
   keeps legacy global behaviour.
4. `POST /ima-api/memory/import` → `validate_bundle` then `import_bundle`;
   resurrection only via an explicit confirmed UI action.
5. UI: MemoryPanel/imaChat expose per-scope toggles, "download my memory"
   (bundle JSON), "delete conversation / delete everything", and import.
   Guest chat (PR #197) must default to no persistent memory until consent.

Acceptance for live verification: grant → chat → export contains the chat →
delete all → export is empty and recall returns nothing → re-import of the old
bundle is blocked by tombstones → explicit resurrect restores it.
