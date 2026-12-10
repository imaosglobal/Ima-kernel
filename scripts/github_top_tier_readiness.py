#!/usr/bin/env python3
"""Evidence-based GitHub top-tier readiness score for IMA.

Measures controllable repository/product signals. It never fabricates rank,
traffic, users or popularity. Missing privileged metrics remain unknown.
The canonical readiness workflow persists fresh evidence; generated artifacts
must not be hand-edited to manufacture verification.
"""
from __future__ import annotations
import json, os, re
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"artifacts/web-intelligence/github-top-tier-readiness.json"
TOKEN=os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")
HEADERS={"Accept":"application/vnd.github+json","User-Agent":"IMA-GitHub-Top-Tier-Readiness/1.0"}
if TOKEN: HEADERS["Authorization"]=f"Bearer {TOKEN}"

def api(path):
    req=Request("https://api.github.com"+path,headers=HEADERS)
    try:
        with urlopen(req,timeout=20) as r:
            return json.loads(r.read().decode())
    except (HTTPError,URLError,TimeoutError,ValueError) as e:
        return {"_error":str(e)}

def path_exists(path):
    d=api("/repos/imaosglobal/Ima-kernel/contents/"+path)
    if isinstance(d,dict) and "_error" in d: return None
    return bool(isinstance(d,dict) and d.get("type") in {"file","dir"})

def readme():
    d=api("/repos/imaosglobal/Ima-kernel/readme")
    if isinstance(d,dict) and "_error" in d: return None
    if not isinstance(d,dict) or "content" not in d: return None
    import base64
    return base64.b64decode(d["content"]).decode("utf-8","replace")

def main():
    r=api("/repos/imaosglobal/Ima-kernel")
    if "_error" in r: raise SystemExit("GitHub API unavailable: "+r["_error"])
    rm=(readme() or "").lower()
    releases=api("/repos/imaosglobal/Ima-kernel/releases?per_page=5")
    checks={
      "public_repository": not r.get("private",True),
      "clear_description": bool(r.get("description")),
      "homepage": bool(r.get("homepage")),
      "license_declared": bool((r.get("license") or {}).get("spdx_id")),
      "topics": len(r.get("topics") or [])>=5,
      "issues_enabled": bool(r.get("has_issues")),
      "discussions_enabled": bool(r.get("has_discussions")),
      "pages_enabled": bool(r.get("has_pages")),
      "readme_first_use": all(x in rm for x in ["open ima","try ima"]),
      "readme_contribution": "contribut" in rm,
      "readme_security": "security" in rm,
      "readme_architecture": "architecture" in rm,
      "contributing_file": path_exists("CONTRIBUTING.md"),
      "code_of_conduct": path_exists("CODE_OF_CONDUCT.md"),
      "security_policy": path_exists("SECURITY.md"),
      "citation_metadata": path_exists("CITATION.cff"),
      "release_exists": isinstance(releases,list) and len(releases)>0,
      "automated_ecosystem_learning": path_exists(".github/workflows/ima-github-ecosystem-learning.yml"),
      "automated_tests": path_exists(".github/workflows/ima-unified-loop.yml") and path_exists("tests"),
    }
    weights={
      "public_repository":4,"clear_description":6,"homepage":4,"license_declared":8,
      "topics":4,"issues_enabled":2,"discussions_enabled":2,"pages_enabled":2,
      "readme_first_use":10,"readme_contribution":5,"readme_security":5,"readme_architecture":4,
      "contributing_file":5,"code_of_conduct":4,"security_policy":6,"citation_metadata":3,
      "release_exists":8,"automated_ecosystem_learning":7,"automated_tests":7
    }
    score=round(100*sum(weights[k] for k,v in checks.items() if v)/sum(weights.values()),1)
    gaps=[k for k,v in checks.items() if v is False]
    unknown_checks=[k for k,v in checks.items() if v is None]
    payload={
      "schema":"IMA-GITHUB-TOP-TIER-READINESS-1.0",
      "timestamp":datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
      "score":score,
      "target":"continuously improve against current fast-growing and highly-engaged GitHub ecosystems; no fixed claim of rank",
      "metrics":{
        "stars":r.get("stargazers_count"),"forks":r.get("forks_count"),
        "open_issues":r.get("open_issues_count"),"watchers":r.get("watchers_count"),
        "subscribers":r.get("subscribers_count"),"pushed_at":r.get("pushed_at"),
        "topics":r.get("topics") or []
      },
      "checks":checks,"weights":weights,"gaps":gaps,
      "unknowns":["traffic views/clones/referrers may require privileged repository access","rank cannot be inferred from repository configuration alone"] + [f"check could not be verified from GitHub API: {k}" for k in unknown_checks],
      "truth_rule":"This score measures readiness and controllable repository quality signals, not popularity, product quality, revenue or market rank."
    }
    OUT.parent.mkdir(parents=True,exist_ok=True)
    OUT.write_text(json.dumps(payload,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("IMA_GITHUB_TOP_TIER_READINESS=PASS")
    print("IMA_GITHUB_TOP_TIER_SCORE=",score)
    print("IMA_GITHUB_GAPS=",len(gaps))
    if gaps: print("IMA_GITHUB_GAP_KEYS="+",".join(gaps))
    if unknown_checks: print("IMA_GITHUB_UNKNOWN_KEYS="+",".join(unknown_checks))

if __name__=="__main__":
    main()
