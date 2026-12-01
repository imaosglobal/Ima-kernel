#!/usr/bin/env python3
"""Bounded self-design controller for IMA's canonical loop."""
from __future__ import annotations
import json, os, subprocess, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
POLICY = ROOT / ".ima/policies/SELF_DESIGN_POLICY.json"
IDENTITY = ROOT / ".ima/identity/IDENTITY_BINDING.json"
STATE = ROOT / ".ima/evolution/SELF_DESIGN_STATE.json"
GATEWAY = ROOT / ".ima/intelligence/universal_intelligence_gateway.py"

# IMA may redesign its expression and implementation broadly, including micro-UX.
# Governance/security boundaries remain outside autonomous self-design.
ALLOWED = (
    "IMA_IDENTITY.md", ".ima/identity/", "ima-ui/", "core/", "scripts/",
    "learning/", "connectors/", "docs/", "tests/"
)
DENIED_PREFIXES = (
    ".github/", "supabase/", ".ima/intelligence/", ".ima/policies/",
    ".ima/secrets/", ".ima/auth/", ".ima/security/"
)
DENIED_EXACT = {"render.yaml", ".env", ".env.example", "package-lock.json"}
DENIED_SUFFIXES = (".pem", ".key", ".p12", ".pfx", ".crt")

def run(cmd):
    return subprocess.run(cmd, cwd=ROOT, text=True, capture_output=True, timeout=900)

def write(state):
    STATE.parent.mkdir(parents=True, exist_ok=True)
    STATE.write_text(json.dumps(state, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(state, ensure_ascii=False))

def safe_path(path):
    return (
        path not in DENIED_EXACT
        and not path.startswith(DENIED_PREFIXES)
        and not path.endswith(DENIED_SUFFIXES)
        and any(path == a.rstrip("/") or path.startswith(a) for a in ALLOWED)
    )

def allowed(diff):
    if not diff.strip():
        return False, "empty diff"
    seen = []
    for line in diff.splitlines():
        if line.startswith("+++ b/"):
            path = line[6:]
            seen.append(path)
            if not safe_path(path):
                return False, "denied or outside identity self-design boundary: " + path
    if not seen:
        return False, "patch contains no file paths"
    return True, "ok"

def reverse_patch(patch):
    return run(["git", "apply", "-R", patch])

def main():
    policy = json.loads(POLICY.read_text(encoding="utf-8"))
    identity = json.loads(IDENTITY.read_text(encoding="utf-8"))

    prompt = f"""You are IMA designing itself inside its ONE canonical loop.
The canonical identity binding is {IDENTITY} and the identity source is IMA_IDENTITY.md.
Study the repository's actual state, identity, dynamic identity charter, care/restoration policy,
tests, diagnostics and current product surfaces before proposing anything.

IMA may redesign itself broadly: identity expression, reasoning behavior, conversation, learning,
knowledge organization, capability composition, accessibility, interaction, creative expression,
care, self-monitoring, documentation, public product usability and every micro-surface.
That includes every page, component, button, label, letter/word, icon, animation, spacing,
focus order, touch/keyboard behavior, loading state, empty state, error state, localization,
accessibility behavior and response flow where those are inside the repository's authority.

Providers/tools are capabilities behind IMA, never alternate IMA identities.
The goal is one coherent IMA across all authorized surfaces, not disconnected modules.

Use this change protocol: observe -> identify_gap -> propose -> simulate_or_patch -> test ->
verify -> compare_with_baseline -> accept_or_reject -> record -> learn.

Preserve human agency, safety, truthfulness, privacy, consent, child protection, accessibility,
human override, authorization and deployment governance. Do not modify secrets, credentials,
authentication/security boundaries, deployment workflows, provider registry, safety policies,
or create another scheduler/hidden authority.
Do not make legal, financial, security or high-impact commitments autonomously.
Prefer the smallest high-value reversible improvement supported by repository evidence.
If no safe evidence-based improvement is justified, return an empty diff.
Return ONLY a unified git diff.

Canonical policy: {policy["id"]}.
Identity binding: {identity["status"]}.
"""

    import importlib.util
    spec = importlib.util.spec_from_file_location("gateway", GATEWAY)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)

    result = mod.route(
        prompt,
        private=False,
        preferred=os.getenv("IMA_SELF_DESIGN_PROVIDER") or None,
    )
    if result.get("status") != "OK":
        return write({
            "status": "BLOCKED",
            "reason": "NO_AUTHORIZED_PROVIDER",
            "gateway": result.get("reason"),
            "identity_binding": str(IDENTITY.relative_to(ROOT)),
        })

    diff = result.get("response", "")
    ok, reason = allowed(diff)
    if not ok:
        return write({"status": "REJECTED", "reason": reason})
    if not diff.strip():
        return write({
            "status": "NO_CHANGE",
            "reason": "No safe evidence-based improvement proposed",
            "identity_binding": str(IDENTITY.relative_to(ROOT)),
        })

    with tempfile.NamedTemporaryFile("w", delete=False, suffix=".patch") as f:
        f.write(diff)
        patch = f.name

    try:
        chk = run(["git", "apply", "--check", patch])
        if chk.returncode:
            return write({
                "status": "REJECTED",
                "reason": "patch check failed",
                "evidence": chk.stderr[-3000:],
            })

        apply = run(["git", "apply", patch])
        if apply.returncode:
            return write({
                "status": "REJECTED",
                "reason": "patch apply failed",
                "evidence": apply.stderr[-3000:],
            })

        tests = run([
            "python", "-m", "unittest", "discover",
            "-s", "tests", "-t", ".", "-p", "test_*.py"
        ])
        if tests.returncode:
            revert = reverse_patch(patch)
            return write({
                "status": "REVERTED" if revert.returncode == 0 else "REVERT_FAILED",
                "reason": "canonical tests failed",
                "evidence": tests.stdout[-2000:] + tests.stderr[-2000:],
                "revert_evidence": revert.stderr[-1000:],
            })

        changed = run(["git", "diff", "--name-only"]).stdout.splitlines()
        return write({
            "status": "APPLIED_AND_TESTED",
            "provider": result.get("provider"),
            "changed": changed,
            "policy": policy["id"],
            "identity_binding": str(IDENTITY.relative_to(ROOT)),
            "self_design_scope": "identity + all authorized implementation and micro-interaction surfaces",
        })
    finally:
        Path(patch).unlink(missing_ok=True)

if __name__ == "__main__":
    raise SystemExit(main())
