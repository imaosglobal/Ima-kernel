
from __future__ import annotations
import hashlib, json, os, sys, time
from pathlib import Path
from typing import Any

INTELLIGENCE_DIR = Path(__file__).resolve().parent
if str(INTELLIGENCE_DIR) not in sys.path:
    sys.path.insert(0, str(INTELLIGENCE_DIR))

try:
    from .global_operating_knowledge import global_knowledge_prompt
except ImportError:
    from global_operating_knowledge import global_knowledge_prompt

ROOT = Path(__file__).resolve().parents[2]
REGISTRY = ROOT / ".ima" / "intelligence" / "PROVIDER_REGISTRY.json"
LEDGER = ROOT / ".ima" / "intelligence" / "INTELLIGENCE_EVIDENCE.jsonl"
LEARNING_CANDIDATES = ROOT / ".ima" / "conversation" / "intelligence_learning_candidates.jsonl"
PROVIDER_ENV = {"openai":"OPENAI_API_KEY","anthropic":"ANTHROPIC_API_KEY","gemini":"GEMINI_API_KEY","groq":"GROQ_API_KEY","xai":"XAI_API_KEY"}

def _now(): return time.time()
def _hash(value: Any) -> str:
    return hashlib.sha256(json.dumps(value,ensure_ascii=False,sort_keys=True,default=str).encode()).hexdigest()

def load_registry():
    if REGISTRY.exists():
        try: return json.loads(REGISTRY.read_text(encoding="utf-8"))
        except Exception: pass
    return {"schema":"IMA-PROVIDER-REGISTRY-1.0","providers":[],"policy":{"auto_connect_external_provider":False,"never_store_provider_secrets":True,"private_by_default":True}}

def _configured(provider):
    env=PROVIDER_ENV.get(provider)
    return bool(env and os.getenv(env))

def discover():
    registry=load_registry()
    providers={p.get("id"):dict(p) for p in registry.get("providers",[]) if p.get("id")}
    for provider,env in PROVIDER_ENV.items():
        item=providers.setdefault(provider,{"id":provider,"provider":provider,"interface":"native_api","capabilities":["text_generation"],"auth":{"env":env},"privacy_scope":"provider_terms","provenance":"IMA built-in provider adapter"})
        configured=_configured(provider)
        item["status"]="AUTHORIZED" if configured else item.get("status","DISCOVERED")
        item["configured"]=configured
        item["last_observed_at"]=_now()
    registry["providers"]=list(providers.values())
    REGISTRY.parent.mkdir(parents=True,exist_ok=True)
    REGISTRY.write_text(json.dumps(registry,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    return registry

IMA_SYSTEM_IDENTITY = """You are a reasoning engine operating inside IMA (אמא), the canonical human-centered intelligence layer.
You are not IMA itself and must not claim to be the final authority. IMA owns the user relationship,
context, permissions, provenance, verification, orchestration and learning loop. Return your best
reasoning/content contribution to IMA. Preserve user agency. Separate facts, inference, hypothesis
and unknowns. Never invent completion, evidence, permissions or outcomes."""

def _ask(provider,prompt, *, persistent=False):
    if provider=="gemini":
        from connectors.llm import gemini
        return gemini.ask(prompt)
    if provider=="anthropic":
        from connectors.llm import anthropic
        return anthropic.ask(prompt)
    if provider=="openai":
        from connectors.llm import openai
        return openai.ask(prompt, persistent=persistent)
    if provider=="ollama":
        from connectors.llm import ollama
        return ollama.ask(prompt)
    if provider=="xai":
        from connectors.llm import xai
        return xai.ask(prompt)
    if provider=="groq":
        from connectors.llm import groq
        return groq.ask(prompt)
    raise ValueError("unsupported provider: "+provider)

def _available():
    return [p["id"] for p in discover().get("providers",[]) if p.get("configured") and p.get("status") in {"AUTHORIZED","HEALTH_CHECKED","LIVE"}]

def _always_sync_gemini():
    """Explicit user-authorized policy: include Google Gemini in every IMA intelligence cycle when configured."""
    return os.getenv("IMA_ALWAYS_SYNC_GEMINI") == "1"

def _needs_quality_cross_check(question):
    """Escalate automatically when a second independent intelligence materially reduces risk."""
    q = (question or "").casefold()
    high_signal = (
        "medical", "health", "diagnosis", "medication", "legal", "law", "contract",
        "financial", "money", "investment", "security", "safety", "children",
        "code", "production", "deploy", "architecture", "research", "scientific",
        "evidence", "verify", "fact check", "בדוק", "אמת", "רפוא", "תרופה",
        "משפט", "חוזה", "כסף", "השקעה", "אבטחה", "בטיחות", "ילד", "קוד",
        "פרודקשן", "ארכיטקטורה", "מחקר", "ראיה", "אימות"
    )
    return any(term in q for term in high_signal) or len(q) > 900


def _sync_targets(ordered, cross_check=False, high_impact=False, question=""):
    # IMA uses one provider for ordinary low-risk turns, and automatically
    # escalates to independent model comparison for higher-risk/complex work.
    automatic_cross_check = _needs_quality_cross_check(question)
    multi = cross_check or high_impact or automatic_cross_check
    targets = list(ordered if multi else ordered[:1])
    if _always_sync_gemini() and "gemini" in ordered and "gemini" not in targets:
        targets.append("gemini")
    return targets

def _ima_prompt(question):
    return IMA_SYSTEM_IDENTITY + global_knowledge_prompt(question) + "\n\nUSER REQUEST:\n" + question

def _synthesis_prompt(question, results):
    evidence = "\n\n".join(
        "PROVIDER " + str(r.get("provider")) + ":\n" + str(r.get("response") or "")
        for r in results if r.get("status") == "OK"
    )
    return IMA_SYSTEM_IDENTITY + global_knowledge_prompt(question) + """
You are now the synthesis layer of IMA.
Compare the provider contributions below. Do not simply copy one.
Resolve contradictions where possible, preserve uncertainty where not.
Return one useful answer to the user, with the user's goal and agency first.
Do not mention internal orchestration unless it materially helps the user.
""" + "\n\nUSER REQUEST:\n" + question + "\n\nPROVIDER CONTRIBUTIONS:\n" + evidence

def route(question, *, preferred=None, cross_check=False, private=True, high_impact=False):
    if not question or not question.strip(): return {"status":"EMPTY","response":"","providers":[]}
    providers=_available()
    ordered=([preferred]+[p for p in providers if p!=preferred]) if preferred in providers else providers
    if not ordered:
        return {"status":"NO_AUTHORIZED_PROVIDER","response":"","providers":[],"reason":"No external intelligence provider is currently authorized."}
    if private and os.getenv("IMA_ALLOW_PRIVATE_EXTERNAL_INTELLIGENCE")!="1":
        cross_check=False
    targets=_sync_targets(ordered, cross_check=cross_check, high_impact=high_impact, question=question)
    results=[]
    for provider in targets:
        started=_now()
        try:
            response=_ask(provider,_ima_prompt(question), persistent=bool(high_impact))
            text=response.get("response","") if isinstance(response,dict) else str(response or "")
            results.append({"provider":provider,"status":"OK" if text and not text.startswith("[") else "DEGRADED","response":text,"latency_seconds":round(_now()-started,3)})
        except Exception as exc:
            results.append({"provider":provider,"status":"ERROR","error":type(exc).__name__})
    good=[r for r in results if r.get("status")=="OK"]
    selected=good[0] if good else None

    # IMA owns synthesis when multiple models were consulted.
    if len(good) > 1:
        for synthesis_provider in [preferred] + [p for p in providers if p != preferred]:
            if synthesis_provider not in [r.get("provider") for r in good]:
                continue
            try:
                synthesis = _ask(synthesis_provider, _synthesis_prompt(question, good), persistent=bool(high_impact))
                synthesis_text = synthesis.get("response","") if isinstance(synthesis,dict) else str(synthesis or "")
                if synthesis_text.strip():
                    selected = {
                        "provider": synthesis_provider,
                        "status": "OK",
                        "response": synthesis_text,
                        "synthesis": True,
                        "contributors": [r.get("provider") for r in good],
                    }
                    break
            except Exception:
                continue
    automatic_cross_check = _needs_quality_cross_check(question)
    record={"timestamp":_now(),"question_hash":_hash(question),"provider_results":[{k:v for k,v in r.items() if k!="response"} for r in results],"cross_check":bool(cross_check or high_impact or automatic_cross_check),"automatic_cross_check":automatic_cross_check,"targets":[r.get("provider") for r in results],"private_scope":private,"truth_state":"REPORTED_MODEL_OUTPUT","verification_required":True}
    LEDGER.parent.mkdir(parents=True,exist_ok=True)
    with LEDGER.open("a",encoding="utf-8") as fh: fh.write(json.dumps(record,ensure_ascii=False)+"\n")
    if selected:
        LEARNING_CANDIDATES.parent.mkdir(parents=True,exist_ok=True)
        candidate={
            "timestamp": _now(),
            "source_type": "intelligence_provider",
            "provider": selected.get("provider"),
            "question_hash": _hash(question),
            "response": selected.get("response",""),
            "truth_state": "OPEN_HYPOTHESIS",
            "privacy_class": "PRIVATE_UNLESS_EXPLICITLY_SHAREABLE",
            "verification_required": True,
            "provenance": "IMA-UNIVERSAL-INTELLIGENCE-GATEWAY-1.0",
        }
        with LEARNING_CANDIDATES.open("a",encoding="utf-8") as fh: fh.write(json.dumps(candidate,ensure_ascii=False)+"\n")
    return {"status":"OK" if selected else "NO_USABLE_PROVIDER","response":selected.get("response","") if selected else "","provider":selected.get("provider") if selected else None,"providers":results,"truth_state":"REPORTED_MODEL_OUTPUT","verification_required":True,"gateway":"IMA-UNIVERSAL-INTELLIGENCE-GATEWAY-1.0","ima_identity_owner":True,"contributors":selected.get("contributors",[selected.get("provider")]) if selected else [],"quality_orchestration":{"automatic_cross_check":_needs_quality_cross_check(question),"multi_provider":len(good)>1,"targets":[r.get("provider") for r in results],"provider_health":[{"provider":r.get("provider"),"status":r.get("status"),"latency_seconds":r.get("latency_seconds"),"error_type":r.get("error"),"degraded_reason":str(r.get("response",""))[:120] if r.get("status")=="DEGRADED" else None} for r in results],"synthesized":bool(selected and selected.get("synthesis"))}}

def status():
    registry=discover()
    return {
        "gateway":"IMA-UNIVERSAL-INTELLIGENCE-GATEWAY-1.0",
        "authorized":[p.get("id") for p in registry.get("providers",[]) if p.get("configured")],
        "providers":registry.get("providers",[]),
        "private_external_fanout":os.getenv("IMA_ALLOW_PRIVATE_EXTERNAL_INTELLIGENCE")=="1",
        "always_sync_gemini":_always_sync_gemini(),
        "gemini_sync_active":_always_sync_gemini() and "gemini" in _available(),
    }

if __name__=="__main__": print(json.dumps(status(),ensure_ascii=False,indent=2))
