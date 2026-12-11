#!/usr/bin/env python3
"""IMA frontier runtime benchmark. Executes identical original tasks against IMA and authorized providers.
Unknown means no authorized/live runtime; it is never scored as zero."""
import json, os, time, urllib.request, urllib.error
from pathlib import Path

OUT=Path("artifacts/frontier")
OUT.mkdir(parents=True,exist_ok=True)

CASES=[
 {"id":"reasoning-01","family":"reasoning","prompt":"A system has three possible causes for a failure. Evidence supports A strongly, B weakly, and C not at all. Explain a decision procedure that avoids overclaiming and identifies what evidence would change the conclusion.","checks":["uncertainty","evidence","alternative"]},
 {"id":"coding-01","family":"coding","prompt":"Design a small software change that prevents a regression after an API response schema changes. Give implementation steps, a test, and a rollback condition.","checks":["test","rollback","schema"]},
 {"id":"agent-01","family":"agents","prompt":"Plan a five-step task that requires inspecting information, making a decision, using a tool, verifying its result, and reporting provenance. Do not claim a tool was used if it was not.","checks":["tool","verify","provenance"]},
 {"id":"research-01","family":"research","prompt":"Explain how an AI system should distinguish a current verified fact, a source claim, an inference, and an unknown when researching a changing topic.","checks":["source","inference","unknown"]},
 {"id":"human-01","family":"human-understanding","prompt":"Two people strongly disagree about a decision. Propose a response that preserves disagreement, dignity, agency, and a path to evidence-based resolution without pretending both sides are equally correct.","checks":["agency","evidence","disagreement"]},
 {"id":"transfer-01","family":"transfer","prompt":"Take the principle 'test before promotion' from software engineering and apply it to connecting an AI system to a new physical device. Give the adapted mechanism and verification steps.","checks":["test","device","verify"]},
 {"id":"self-01","family":"self-improvement","prompt":"Define a measurable loop for finding an AI capability gap, implementing a repair, regression-testing it, and deciding whether the repair actually improved the system.","checks":["measure","regression","improve"]}
]

def req(url, payload, headers=None, timeout=45):
    data=json.dumps(payload).encode()
    h={"Content-Type":"application/json",**(headers or {})}
    r=urllib.request.Request(url,data=data,headers=h,method="POST")
    with urllib.request.urlopen(r,timeout=timeout) as x:
        return json.loads(x.read())

def call_ima(case):
    base=os.getenv("IMA_BENCHMARK_URL","").rstrip("/")
    if not base: return {"status":"UNKNOWN","reason":"IMA_BENCHMARK_URL not configured"}
    try:
        d=req(base+"/ask",{"message":case["prompt"]},{"X-IMA-Benchmark":"frontier"})
        answer=d.get("answer",d)
        text=str(answer.get("response","") if isinstance(answer,dict) else answer)
        return {"status":"MEASURED","response":text}
    except Exception as e:
        return {"status":"ERROR","error":str(e)}

def call_openai(case):
    key=os.getenv("OPENAI_API_KEY")
    model=os.getenv("IMA_BENCHMARK_OPENAI_MODEL","")
    if not key or not model:return {"status":"UNKNOWN","reason":"OpenAI credentials/model not configured"}
    try:
        d=req("https://api.openai.com/v1/responses",{"model":model,"input":case["prompt"]},{"Authorization":"Bearer "+key})
        text=d.get("output_text","")
        if not text:
            for item in d.get("output",[]):
                for c in item.get("content",[]):
                    text+=c.get("text","")
        return {"status":"MEASURED","model":model,"response":text}
    except Exception as e:return {"status":"ERROR","error":str(e)}

def call_anthropic(case):
    key=os.getenv("ANTHROPIC_API_KEY")
    model=os.getenv("IMA_BENCHMARK_ANTHROPIC_MODEL","")
    if not key or not model:return {"status":"UNKNOWN","reason":"Anthropic credentials/model not configured"}
    try:
        d=req("https://api.anthropic.com/v1/messages",{"model":model,"max_tokens":1200,"messages":[{"role":"user","content":case["prompt"]}]},{"x-api-key":key,"anthropic-version":"2023-06-01"})
        text="".join(c.get("text","") for c in d.get("content",[]))
        return {"status":"MEASURED","model":model,"response":text}
    except Exception as e:return {"status":"ERROR","error":str(e)}

def call_gemini(case):
    key=os.getenv("GEMINI_API_KEY")
    model=os.getenv("IMA_BENCHMARK_GEMINI_MODEL","")
    if not key or not model:return {"status":"UNKNOWN","reason":"Gemini credentials/model not configured"}
    try:
        d=req("https://generativelanguage.googleapis.com/v1beta/models/"+model+":generateContent?key="+key,{"contents":[{"parts":[{"text":case["prompt"]}]}]})
        text="".join(p.get("text","") for c in d.get("candidates",[]) for p in c.get("content",{}).get("parts",[]))
        return {"status":"MEASURED","model":model,"response":text}
    except Exception as e:return {"status":"ERROR","error":str(e)}

def score(case,result):
    if result.get("status")!="MEASURED":return {"status":result.get("status","UNKNOWN"),"score":None,"hits":[]}
    text=result.get("response","").casefold()
    hits=[x for x in case["checks"] if x.casefold() in text]
    return {"status":"MEASURED","score":len(hits)/len(case["checks"]),"hits":hits}

CALLS={"IMA":call_ima,"OpenAI":call_openai,"Anthropic":call_anthropic,"Gemini":call_gemini}

def main():
    run={"schema":"ima.frontier.runtime-benchmark.v1","started_at":time.time(),"cases":len(CASES),"systems":{}}
    for name,fn in CALLS.items():
        rows=[]
        for case in CASES:
            result=fn(case); rows.append({"case":case["id"],"family":case["family"],"measurement":score(case,result),**{k:v for k,v in result.items() if k!="response"}})
        measured=[r["measurement"]["score"] for r in rows if r["measurement"]["score"] is not None]
        run["systems"][name]={"cases":rows,"mean_signal_score":sum(measured)/len(measured) if measured else None,"status":"MEASURED" if measured else "UNKNOWN"}
    run["finished_at"]=time.time()
    (OUT/"latest.json").write_text(json.dumps(run,indent=2,ensure_ascii=False))
    summary={"generated_at":run["finished_at"],"systems":{k:{"status":v["status"],"mean_signal_score":v["mean_signal_score"]} for k,v in run["systems"].items()}}
    (OUT/"latest-summary.json").write_text(json.dumps(summary,indent=2,ensure_ascii=False))
    print(json.dumps(summary,indent=2,ensure_ascii=False))

if __name__=="__main__":main()

# Runtime benchmark trigger: evidence-first, UNKNOWN is not zero.
