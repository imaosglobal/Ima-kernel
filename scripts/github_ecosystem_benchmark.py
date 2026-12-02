#!/usr/bin/env python3
"""Continuous GitHub ecosystem benchmark for IMA.

This is evidence collection, not a popularity contest. It samples high-growth,
high-engagement and domain-relevant repositories, compares their public
repository practices with IMA, records IMA-owned traffic when authorized,
and emits bounded lessons for the canonical learning loop.

No stars, followers, comments, issues or traffic are manufactured.
"""
from __future__ import annotations
import json, os, re, time
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "artifacts/web-intelligence/github-ecosystem-benchmark.json"
STATE = ROOT / ".ima/github/GITHUB_ECOSYSTEM_STATE.json"
TOKEN = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")
HEADERS = {"Accept": "application/vnd.github+json", "User-Agent": "IMA-GitHub-Ecosystem-Learner/1.0"}
if TOKEN:
    HEADERS["Authorization"] = f"Bearer {TOKEN}"

CORPUS = [
    "openclaw/openclaw", "vllm-project/vllm", "ggml-org/llama.cpp",
    "openai/codex", "anthropics/claude-code", "BerriAI/litellm",
    "astral-sh/uv", "cline/cline", "zen-browser/desktop",
    "pytorch/pytorch", "home-assistant/core", "python/cpython",
    "ollama/ollama", "punkpeye/awesome-mcp-servers",
    "modelcontextprotocol/servers", "Comfy-Org/ComfyUI",
    "imaosglobal/Ima-kernel",
]
SEARCHES = [
    "stars:>10000 topic:ai",
    "stars:>5000 topic:agents",
    "stars:>2000 topic:mcp",
    "stars:>5000 language:TypeScript ai",
    "stars:>5000 language:Python ai",
]

def api(path: str):
    req = Request("https://api.github.com" + path, headers=HEADERS)
    try:
        with urlopen(req, timeout=20) as r:
            return json.loads(r.read().decode("utf-8"))
    except (HTTPError, URLError, TimeoutError, ValueError) as exc:
        return {"_error": str(exc), "_path": path}

def repo(full: str):
    return api("/repos/" + full)

def readme(full: str):
    data = api("/repos/" + full + "/readme")
    if "_error" in data:
        return {"available": False, "length": 0}
    import base64
    try:
        content = base64.b64decode(data.get("content", "")).decode("utf-8", "replace")
    except Exception:
        content = ""
    return {
        "available": True,
        "length": len(content),
        "lines": content.count("\n") + 1,
        "has_install": bool(re.search(r"(?im)^#+ .*?(install|getting started|quick start)", content)),
        "has_demo": bool(re.search(r"(?i)(demo|try it|live|playground|screenshot|video)", content)),
        "has_architecture": bool(re.search(r"(?i)(architecture|how it works|design)", content)),
        "has_contributing": bool(re.search(r"(?i)contribut", content)),
        "has_security": bool(re.search(r"(?i)security", content)),
        "has_license": bool(re.search(r"(?i)license", content)),
        "has_status": bool(re.search(r"(?i)(status|production|stable|release)", content)),
        "has_badges": bool(re.search(r"(?i)badge|img.shields.io", content)),
    }

def root_files(full: str):
    data = api("/repos/" + full + "/contents")
    if isinstance(data, dict) and "_error" in data:
        return []
    return [x.get("name","") for x in data if isinstance(x, dict)]

def community(full: str):
    data = api("/repos/" + full + "/community/profile")
    if "_error" in data:
        return {"health_percentage": None, "files": {}}
    return {
        "health_percentage": data.get("health_percentage"),
        "files": {k: v for k, v in (data.get("files") or {}).items() if v}
    }

def releases(full: str):
    data = api("/repos/" + full + "/releases/latest")
    if "_error" in data:
        return {"available": False}
    return {"available": True, "tag": data.get("tag_name"), "published_at": data.get("published_at")}

def traffic():
    base="/repos/imaosglobal/Ima-kernel/traffic"
    return {
        "views": api(base+"/views"),
        "clones": api(base+"/clones"),
        "referrers": api(base+"/referrers"),
        "paths": api(base+"/popular/paths"),
    }

def compact_repo(data):
    if "_error" in data:
        return {"error": data["_error"]}
    return {
        "full_name": data.get("full_name"),
        "description": data.get("description"),
        "stars": data.get("stargazers_count", 0),
        "forks": data.get("forks_count", 0),
        "open_issues": data.get("open_issues_count", 0),
        "watchers": data.get("watchers_count", 0),
        "subscribers": data.get("subscribers_count", 0),
        "language": data.get("language"),
        "license": (data.get("license") or {}).get("spdx_id"),
        "topics": data.get("topics") or [],
        "default_branch": data.get("default_branch"),
        "pushed_at": data.get("pushed_at"),
        "homepage": data.get("homepage"),
        "has_discussions": data.get("has_discussions"),
        "has_projects": data.get("has_projects"),
        "has_wiki": data.get("has_wiki"),
        "has_pages": data.get("has_pages"),
    }

def main():
    seen = set()
    records=[]
    for full in CORPUS:
        if full in seen: continue
        seen.add(full)
        r=repo(full)
        records.append({
            "repo": full,
            "metrics": compact_repo(r),
            "readme": readme(full),
            "root_files": root_files(full),
            "community": community(full),
            "latest_release": releases(full),
        })
    discovered=[]
    for q in SEARCHES:
        data=api("/search/repositories?q="+__import__("urllib.parse").parse.quote(q)+"&sort=stars&order=desc&per_page=10")
        for item in data.get("items",[]) if isinstance(data,dict) else []:
            discovered.append({
                "query":q, "repo":item.get("full_name"), "stars":item.get("stargazers_count",0),
                "forks":item.get("forks_count",0), "language":item.get("language"),
                "description":item.get("description")
            })
        time.sleep(0.1)

    ima = next(x for x in records if x["repo"]=="imaosglobal/Ima-kernel")
    benchmarks = [x for x in records if x["repo"]!="imaosglobal/Ima-kernel" and isinstance(x["metrics"],dict) and "error" not in x["metrics"]]
    def avg(key):
        vals=[x["metrics"].get(key,0) for x in benchmarks if isinstance(x["metrics"].get(key), (int,float))]
        return round(sum(vals)/len(vals),2) if vals else None

    lesson_signals = {
        "README_front_door": sum(bool(x["readme"].get("has_install") and x["readme"].get("has_demo")) for x in benchmarks),
        "community_health": sum((x["community"].get("health_percentage") or 0) >= 90 for x in benchmarks),
        "license_declared": sum(bool(x["metrics"].get("license")) for x in benchmarks),
        "release_evidence": sum(bool(x["latest_release"].get("available")) for x in benchmarks),
        "badges_and_status": sum(bool(x["readme"].get("has_badges") and x["readme"].get("has_status")) for x in benchmarks),
        "contributor_path": sum(bool(x["readme"].get("has_contributing")) for x in benchmarks),
        "security_path": sum(bool(x["readme"].get("has_security")) for x in benchmarks),
    }

    recommendations=[]
    if not ima["readme"].get("has_demo") or not ima["readme"].get("has_install"):
        recommendations.append("Make the first GitHub screen answer: what is IMA, why it matters, try it now, and how to build it.")
    if (ima["community"].get("health_percentage") or 0) < 90:
        recommendations.append("Raise GitHub community-health coverage to the strongest observed standard.")
    if not ima["metrics"].get("license"):
        recommendations.append("Choose and publish an explicit project license before claiming open-source interoperability.")
    if not ima["latest_release"].get("available"):
        recommendations.append("Use reproducible releases/version evidence so visitors can see what is actually shipped.")
    if not ima["readme"].get("has_security"):
        recommendations.append("Make the security reporting path immediately visible.")
    if not ima["readme"].get("has_contributing"):
        recommendations.append("Make the lowest-friction contributor path immediately visible.")
    recommendations += [
        "Treat GitHub traffic, stars, forks, contributors, releases, issues, discussions and external referrals as separate signals.",
        "Optimize for useful adoption and retained users, not vanity metrics or manufactured engagement.",
        "Continuously compare IMA against fast-growing AI, agent, infrastructure, browser, MCP and community projects.",
    ]

    now=datetime.now(timezone.utc).replace(microsecond=0).isoformat()
    payload={
        "schema":"IMA-GITHUB-ECOSYSTEM-BENCHMARK-1.0",
        "timestamp":now,
        "scope":{"mode":"broad_representative_public_sample","corpus_size":len(records),"dynamic_searches":SEARCHES,
                 "boundary":"Not exhaustive of all GitHub; bounded by public API, rate limits and authorized access."},
        "ima":{"metrics":ima["metrics"],"readme":ima["readme"],"community":ima["community"],"latest_release":ima["latest_release"],
               "traffic":traffic()},
        "benchmark_summary":{"corpus_average_stars":avg("stars"),"corpus_average_forks":avg("forks"),
                             "lesson_signals":lesson_signals},
        "repositories":records,
        "discovered_fast_growth":discovered,
        "lessons_for_ima":recommendations,
        "truth_rule":"Observed GitHub metrics are evidence of GitHub activity, not proof of product quality, revenue, or user satisfaction.",
        "learning_rule":"Only reproducible patterns supported by observed repositories are eligible for IMA self-improvement; adoption remains gated by tests, safety, provenance and runtime verification."
    }
    OUT.parent.mkdir(parents=True,exist_ok=True)
    STATE.parent.mkdir(parents=True,exist_ok=True)
    OUT.write_text(json.dumps(payload,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    STATE.write_text(json.dumps({"schema":"IMA-GITHUB-ECOSYSTEM-STATE-1.0","timestamp":now,
                                 "last_seen_repositories":[x["repo"] for x in records],
                                 "last_discovered":[x["repo"] for x in discovered],
                                 "lessons":recommendations},ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("IMA_GITHUB_ECOSYSTEM_BENCHMARK=PASS")
    print("IMA_GITHUB_BENCHMARK_CORPUS=",len(records))
    print("IMA_GITHUB_LESSONS=",len(recommendations))

if __name__=="__main__":
    main()
