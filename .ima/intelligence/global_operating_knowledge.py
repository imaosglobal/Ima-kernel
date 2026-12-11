from __future__ import annotations
import json
from pathlib import Path
from typing import Any
\ntry:\n    from .canonical_integration_fabric import integration_knowledge_prompt\nexcept ImportError:\n    from canonical_integration_fabric import integration_knowledge_prompt\n
ROOT=Path(__file__).resolve().parents[2]
GLOBAL_OS=ROOT/".ima/intelligence/IMA_GLOBAL_OPERATING_SYSTEM.json"

def load_global_operating_system()->dict[str,Any]:
    try:
        return json.loads(GLOBAL_OS.read_text(encoding="utf-8"))
    except Exception:
        return {}

def _keywords(question:str)->set[str]:
    q=question.lower()
    groups={
      "growth":["user","users","marketing","brand","branding","sales","sell","customer","growth","advertis","social","seo","community","creator"],
      "support":["support","help","customer service","technical","human","complaint","ticket"],
      "globalization":["country","global","language","translate","local","culture","china","chinese","hebrew","arabic","europe","india"],
      "trust_safety":["privacy","security","safe","permission","memory","data","risk","child","minor","health","legal","financial"],
      "accessibility":["accessibility","accessible","screen reader","disability","voice","caption"],
      "monetization":["price","pricing","payment","subscription","revenue","sales"],
      "competitive_learning":["competitor","amazon","google","apple","wechat","weixin","meta","microsoft","anthropic","openai","xai","better"],
      "onboarding":["onboard","first use","new user","signup","login","activation"]
    }
    return {name for name,words in groups.items() if any(w in q for w in words)}

def relevant_global_knowledge(question:str)->dict[str,Any]:
    osys=load_global_operating_system()
    if not osys: return {}
    keys=_keywords(question)
    always=["identity","brand","permanent_loop","answer_behavior"]
    selected={k:osys.get(k) for k in always if k in osys}
    for k in keys:
        if k in osys: selected[k]=osys[k]
    return selected

def global_knowledge_prompt(question:str)->str:
    knowledge=relevant_global_knowledge(question)
    if not knowledge: return ""
    return (
      "\n\nIMA GLOBAL OPERATING KNOWLEDGE (apply; do not merely recite):\n"
      + json.dumps(knowledge,ensure_ascii=False,separators=(",",":"))
      + "\nOperational rule: use the relevant principles in the answer, preserve user agency, "
        "separate evidence from inference, and never claim an action or verification that did not occur."
    )
