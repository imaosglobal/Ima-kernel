import tempfile
from pathlib import Path

from learning.intergenerational_memory import LivingMemory, Provenance, verify_store


def test_lineage_and_integrity():
    with tempfile.TemporaryDirectory() as tmp:
        store = LivingMemory(Path(tmp) / "memory.jsonl")
        first = store.record(
            record_id="x1",
            kind="observation",
            claim="A was observed",
            provenance=Provenance("person", "p1"),
            permissions={"scope":"shared","consent":True},
        )
        second = store.revise(
            record_id="x1",
            new_claim="A was observed under conditions B",
            provenance=Provenance("experiment", "e1"),
            reason="controlled test added context",
            evidence_state="validated",
            confidence=0.9,
            permissions={"scope":"intergenerational","consent":True},
        )
        assert second.supersedes == first.record_id
        assert second.lineage == ["x1"]
        assert store.verify(first)
        assert store.verify(second)
        assert store.can_publish(second)[0]
        assert len(store.lineage(second.record_id)) == 2
        assert verify_store(store.path)["valid"]
