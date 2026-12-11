from pathlib import Path
import importlib.util

ROOT=Path(__file__).resolve().parents[1]
SPEC=importlib.util.spec_from_file_location("global_operating_knowledge",ROOT/".ima/intelligence/global_operating_knowledge.py")
mod=importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(mod)

def test_global_os_loads():
    data=mod.load_global_operating_system()
    assert data["status"]=="CANONICAL"
    assert "growth" in data
    assert "support" in data
    assert "competitive_learning" in data

def test_relevant_knowledge_is_selected():
    out=mod.relevant_global_knowledge("How do we acquire users in China and provide support?")
    assert "growth" in out
    assert "support" in out
    assert "globalization" in out

def test_answer_prompt_contains_operational_knowledge():
    prompt=mod.global_knowledge_prompt("What is IMA brand?")
    assert "IMA GLOBAL OPERATING KNOWLEDGE" in prompt
