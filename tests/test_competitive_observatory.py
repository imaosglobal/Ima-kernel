from pathlib import Path
import importlib.util
ROOT=Path(__file__).resolve().parents[1]
SPEC=importlib.util.spec_from_file_location("observatory",ROOT/"tools/ima-competitive-observatory.py")
mod=importlib.util.module_from_spec(SPEC); SPEC.loader.exec_module(mod)
def test_partial_data_is_not_a_global_claim():
    out=mod.compare("example",{"task_completion":1.0,"privacy":1.0},{"competitor":{"task_completion":0.9}})
    assert out["claim_allowed"] is True
    assert "privacy" not in out["axes_compared"]
def test_mechanism_pipeline_is_canonical():
    assert mod.extract_mechanism("x")["pipeline"]=="inspiration -> mechanism -> new_solution -> real_world_use -> test -> verified_learning"
