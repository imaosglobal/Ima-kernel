# IMA Living Memory

IMA already has memory, learning, provenance, continuity and a canonical improvement loop. This layer unifies those capabilities into one explicit **living-memory contract**.

## Lifecycle

experience → observation → claim → evidence → test → validated knowledge → teaching → revision

Every durable record keeps:
- source and capture context;
- evidence state and uncertainty;
- explicit consent/scope;
- lineage and supersession;
- tamper-evident content hash.

## Three scopes

1. **Personal** — user-scoped memory; never becomes public by inference.
2. **Shared** — intentionally shared knowledge with explicit permissions.
3. **Intergenerational** — validated, consented knowledge suitable for teaching/preservation.

## Design rule

IMA preserves the path to knowledge, not only the final answer. A later generation can therefore inspect what was observed, what was claimed, what was tested, what changed and what remains unknown.

This is an extension of existing IMA memory/learning infrastructure, not a second memory authority.

## Consent, deletion, children (2026-12-20 fix)

- Personal/private memory **never publishes**. Publication requires scope
  shared/intergenerational, consent, explicit publish consent, validated
  evidence, and no revocation.
- `revoke()` appends a tombstone that blocks publication/teaching and purges
  the personal claim from the store file; only the lineage hash remains.
- Minor-origin memory requires guardian consent, stays personal, and cannot
  publish or become intergenerational until adult re-consent.
- Duplicate record ids and secret-shaped claims are rejected; revisions are
  branch-safe and append-only; records are hash-chained to their parent.
- Default store path is outside the repo (`~/.ima/` or
  `IMA_LIVING_MEMORY_PATH`); personal writes inside a git tree are refused.

## Live wiring (2026-12-20)

Order: gates -> brain -> site -> personal -> shared -> intergenerational.

- `ima_living_memory.py` adapter: consent-gated remember/recall/revoke/
  export/delete; personal never publishes; shared/intergenerational are
  retrievable by others only when `can_publish()` passes.
- Native brain: explicit "remember that…" / "זכרי ש…" stores only with
  consent (existing universal-memory consent is the authority, no second
  consent store); "what do you remember about me" answers from living
  memory; learned facts update it; hits return as `living_memory_hits`.
- Site: computer place shows Living Memory panel — consent toggle, list
  with scope/evidence, revoke, export, delete everything.
- API: `GET /ima-api/memory/living`, `POST /ima-api/memory/living/revoke`;
  export/delete now include living memory.
- Honest limits: store is per-instance file storage (not yet durable
  cross-instance DB), panel strings he/en, shared/intergenerational
  promotion UI not yet built — gates enforced in code regardless.
