#!/usr/bin/env python3
"""IMA Invention Engine — smallest real slice (2026-12-28).

Generates (a) a dated invention-candidate file from the
creator/inventions/PRODUCT_ASPECTS_CHECKLIST.md template and
(b) a dated self-knowledge journal entry (docs/IMA_SELF_KNOWLEDGE_LOOP.md).

Honesty by construction:
- Every aspect starts UNKNOWN (or GATE where a human/legal gate is known);
  nothing is emitted as VERIFIED, priced, or sellable.
- No checkout claim, no price, no patent/safety claim can be generated.
- Refuses to overwrite an existing file (history is appended, not rewritten).

Stdlib only. Usage:
  ima-invention-engine.py candidate --title "..." --problem "..." \
      --hypothesis "..." --falsifier "..." --source creator|ima-candidate|community \
      [--date YYYY-MM-DD] [--out-dir DIR]
  ima-invention-engine.py journal --observe "..." [--reflect ...] [--plan ...]
      [--act ...] [--verify ...] [--unknowns ...] [--date YYYY-MM-DD] [--out-dir DIR]
"""
from __future__ import annotations

import argparse
import hashlib
import re
import sys
from datetime import date
from pathlib import Path

# Mirrors creator/inventions/PRODUCT_ASPECTS_CHECKLIST.md aspects.
# (aspect, initial_status, next_gap)
ASPECTS = [
    ("Research / prior art", "UNKNOWN", "Documented search with sources + date"),
    ("Safety (FMEA, fail-safe)", "UNKNOWN", "Hazard list; no body contact while UNKNOWN"),
    ("All users / ages / bodies", "UNKNOWN", "Who must not use it; supervision needs"),
    ("Verification / measurement", "UNKNOWN", "Closed-loop self-check + numeric tolerance"),
    ("Diseases / risks + referral", "UNKNOWN", "Suspect-and-refer only; never diagnosis"),
    ("Anti-counterfeit", "UNKNOWN", "Serial/QR/signature + public verification"),
    ("IP / rights / patent caution", "GATE", "Patent-attorney opinion before enabling disclosure"),
    ("Manufacture / QC", "UNKNOWN", "BOM, supplier, per-unit/batch QC, recall path"),
    ("Distribution", "UNKNOWN", "Channels, countries actually served, returns"),
    ("Shop", "GATE", "Display + consented interest only; no fake checkout"),
    ("Pricing", "UNKNOWN", "Full cost first; no guessed price"),
    ("Metrics / learning", "UNKNOWN", "Before/after measure vs strongest alternative"),
]

HONESTY_LINE = (
    "Operational self-awareness loop — not proof of sentience/consciousness. "
    "Unknown is marked unknown; merged is not live; a plan is not an action."
)
FORBIDDEN_CLAIMS = ("buy now", "checkout", "patent approved", "clinically proven", "guaranteed")


def slugify(title: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
    return slug or "untitled-candidate"


def _check_no_forbidden(text: str, field: str) -> None:
    low = text.lower()
    for claim in FORBIDDEN_CLAIMS:
        if claim in low:
            raise ValueError(f"{field} contains forbidden claim {claim!r}; "
                             "the engine never emits sales/certification claims")


def render_candidate(*, title: str, problem: str, hypothesis: str, falsifier: str,
                     source: str, day: str) -> str:
    for field, value in (("title", title), ("problem", problem),
                         ("hypothesis", hypothesis), ("falsifier", falsifier)):
        if not value.strip():
            raise ValueError(f"{field} must not be empty")
        _check_no_forbidden(value, field)
    if source not in ("creator", "ima-candidate", "community"):
        raise ValueError("source must be creator|ima-candidate|community")
    rows = "\n".join(
        f"| {i} | {name} | {status} | — | {gap} | unassigned |"
        for i, (name, status, gap) in enumerate(ASPECTS, 1))
    body = f"""# {title} — Invention Candidate

Provenance: {source} · First documented: {day} · Overall honest status: concept
Creator of IMA: Ori Cohen (אורי כהן). Rights: creator/inventions/RIGHTS.md —
publication is not a licence; excluded from repo-root MIT.
{HONESTY_LINE}

## Problem (sensed, with consent/provenance)
{problem}

## Hypothesis
{hypothesis}

## Falsifier (what would prove this wrong/useless)
{falsifier}

## Prior art
UNKNOWN — documented search with sources and date required before any novelty claim.

## Product aspects (PRODUCT_ASPECTS_CHECKLIST.md)
| # | Aspect | Status | Evidence / source | Next gap | Owner |
|---|---|---|---|---|---|
{rows}

## Smallest next test
UNKNOWN — define the cheapest honest check before building further.

## Gates
Patent opinion · safety certification (if body contact) · signed fiscal body
before any money · supplier agreement before manufacture · Ori approval of
exact public text. Shop: display + consented interest only until all clear.
"""
    digest = hashlib.sha256(body.encode("utf-8")).hexdigest()
    return body + f"\nSHA-256 of candidate body above: `{digest}`\n"


def render_journal(*, day: str, observe: str, reflect: str = "UNKNOWN",
                   plan: str = "UNKNOWN", act: str = "UNKNOWN",
                   verify: str = "UNKNOWN", unknowns: str = "UNKNOWN") -> str:
    if not observe.strip():
        raise ValueError("observe must not be empty (facts first)")
    return f"""# IMA Journal — {day}

{HONESTY_LINE}

## Observe (facts + sources)
{observe}

## Reflect (gaps, errors, corrections)
{reflect}

## Plan (next slices + gates)
{plan}

## Act (done, true stage)
{act}

## Verify (how checked; what remains unverified)
{verify}

## Unknowns
{unknowns}
"""


def write_new(path: Path, content: str) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists():
        raise FileExistsError(f"refusing to overwrite history: {path}")
    path.write_text(content, encoding="utf-8")
    return path


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("candidate")
    c.add_argument("--title", required=True)
    c.add_argument("--problem", required=True)
    c.add_argument("--hypothesis", required=True)
    c.add_argument("--falsifier", required=True)
    c.add_argument("--source", default="ima-candidate")
    c.add_argument("--date", default=date.today().isoformat())
    c.add_argument("--out-dir", default="ima/inventions")
    j = sub.add_parser("journal")
    j.add_argument("--observe", required=True)
    for name in ("reflect", "plan", "act", "verify", "unknowns"):
        j.add_argument(f"--{name}", default="UNKNOWN")
    j.add_argument("--date", default=date.today().isoformat())
    j.add_argument("--out-dir", default="ima/journal")
    args = parser.parse_args(argv)
    try:
        if args.cmd == "candidate":
            content = render_candidate(title=args.title, problem=args.problem,
                                       hypothesis=args.hypothesis,
                                       falsifier=args.falsifier,
                                       source=args.source, day=args.date)
            path = Path(args.out_dir) / f"{args.date}-{slugify(args.title)}.md"
        else:
            content = render_journal(day=args.date, observe=args.observe,
                                     reflect=args.reflect, plan=args.plan,
                                     act=args.act, verify=args.verify,
                                     unknowns=args.unknowns)
            path = Path(args.out_dir) / f"{args.date}.md"
        print(write_new(path, content))
    except (ValueError, FileExistsError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
