#!/usr/bin/env python3
"""Bounded self-design controller for IMA's canonical loop."""
from __future__ import annotations
import json, os, subprocess, tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
POLICY=ROOT/".ima/policies/SELF_DESIGN_POLICY.json"
STATE=ROOT/".ima/evolution/SELF_DESIGN_STATE.json"
GATEWAY=ROOT/".ima/intelligence/universal_intelligence_gateway.py"
ALLOWED=("ima-ui/","core/","scripts/","learning/","connectors/","docs/","tests/")
DENIED=(".github/","supabase/","render.yaml",".env",".ima/intelligence/","*.pem","*.key")

def run(cmd):
    return subprocess.run(cmd,cwd=ROOT,text=True,capture_output=True,timeout=900)

def write(s):
    STATE.parent.mkdir(parents=True,exist_ok=True)
    STATE.write_text(json.dumps(s,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(s,ensure_ascii=False))

def allowed(diff):
    if not diff.strip(): return False,"empty diff"
    for line in diff.splitlines():
        if line.startswith("+++ b/"):
            path=line[6:]
            if path.startswith(DENIED[:-2]) or path.endswith(".pem") or path.endswith(".key"): return False,"denied path: "+path
            if not any(path.startswith(a) for a in ALLOWED): return False,"outside self-design boundary: "+path
    return True,"ok"

def main():
    charter=json.loads(POLICY.read_text(encoding="utf-8"))
    prompt="""You are IMA designing itself inside its canonical loop.
Study the repository's actual state, existing identity, care/restoration policy, tests and diagnostics.
Choose ONE smallest high-value reversible improvement to IMA's identity, behavior, learning, capability,
accessibility, interaction or self-monitoring. Return ONLY a unified git diff.
Preserve human agency, safety, truthfulness, privacy, child protection and human override.
Do not change secrets, credentials, authorization, deployment workflows, provider registry or safety controls.
Do not create another scheduler. Prefer an implementation plus a regression test when appropriate.
If no safe evidence-based improvement is justified, return an empty diff.
"""
    import importlib.util
    spec=importlib.util.spec_from_file_location("gateway",GATEWAY)
    mod=importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    result=mod.route(prompt,private=False,preferred=os.getenv("IMA_SELF_DESIGN_PROVIDER") or None)
    if result.get("status")!="OK": return write({"status":"BLOCKED","reason":"NO_AUTHORIZED_PROVIDER","gateway":result.get("reason")})
    diff=result.get("response","")
    ok,reason=allowed(diff)
    if not ok: return write({"status":"REJECTED","reason":reason})
    if not diff.strip(): return write({"status":"NO_CHANGE","reason":"No safe evidence-based improvement proposed"})
    with tempfile.NamedTemporaryFile("w",delete=False,suffix=".patch") as f:
        f.write(diff); patch=f.name
    try:
        chk=run(["git","apply","--check",patch])
        if chk.returncode: return write({"status":"REJECTED","reason":"patch check failed","evidence":chk.stderr[-3000:]})
        apply=run(["git","apply",patch])
        if apply.returncode: return write({"status":"REJECTED","reason":"patch apply failed","evidence":apply.stderr[-3000:]})
        tests=run(["python","-m","unittest","discover","-s","tests","-t",".","-p","test_*.py"])
        if tests.returncode:
            run(["git","reset","--hard","HEAD"])
            return write({"status":"REVERTED","reason":"canonical tests failed","evidence":tests.stdout[-2000:]+tests.stderr[-2000:]})
        changed=run(["git","diff","--name-only"]).stdout.splitlines()
        return write({"status":"APPLIED_AND_TESTED","provider":result.get("provider"),"changed":changed,"policy":charter["id"]})
    finally:
        Path(patch).unlink(missing_ok=True)

if __name__=="__main__": raise SystemExit(main())
