import tempfile
from pathlib import Path
import pytest
from learning.intergenerational_memory import LivingMemory, Provenance, verify_store

PUB = {"scope": "intergenerational", "consent": True, "publish_consent": True}

def store(tmp): return LivingMemory(Path(tmp) / "memory.jsonl")

def test_lineage_and_integrity():
    with tempfile.TemporaryDirectory() as tmp:
        s = store(tmp)
        first = s.record(record_id="x1", kind="observation", claim="A was observed",
            provenance=Provenance("person", "p1"), permissions={"scope": "shared", "consent": True})
        second = s.revise(record_id="x1", new_claim="A under conditions B",
            provenance=Provenance("experiment", "e1"), reason="controlled test",
            evidence_state="validated", confidence=0.9, permissions=PUB)
        assert second.supersedes == "x1" and second.lineage == ["x1"]
        assert s.verify(first) and s.verify(second)
        assert s.can_publish(second)[0]
        assert len(s.lineage(second.record_id)) == 2
        assert isinstance(s.get("x1").provenance, Provenance)
        assert verify_store(s.path)["valid"]

def test_personal_never_publishes():
    with tempfile.TemporaryDirectory() as tmp:
        s = store(tmp)
        r = s.record(record_id="p", kind="knowledge", claim="mine", provenance=Provenance("person", "p1"),
            evidence_state="validated", permissions={"scope": "personal", "consent": True, "publish_consent": True})
        assert not s.can_publish(r)[0]

def test_publish_requires_publish_consent():
    with tempfile.TemporaryDirectory() as tmp:
        s = store(tmp)
        r = s.record(record_id="s", kind="knowledge", claim="x", provenance=Provenance("person", "p1"),
            evidence_state="validated", permissions={"scope": "shared", "consent": True})
        assert not s.can_publish(r)[0]

def test_revoke_purges_personal_and_blocks():
    with tempfile.TemporaryDirectory() as tmp:
        s = store(tmp)
        s.record(record_id="p", kind="observation", claim="private fact", provenance=Provenance("person", "p1"),
            permissions={"scope": "personal", "consent": True})
        s.revoke("p", by="p1", reason="consent withdrawn")
        got = s.get("p")
        assert got.revoked and got.claim == "[purged]"
        assert "private fact" not in s.path.read_text()
        assert not s.can_publish(got)[0]
        with pytest.raises(ValueError): s.revise(record_id="p", new_claim="y", provenance=Provenance("person", "p1"), reason="r")

def test_minor_gate():
    with tempfile.TemporaryDirectory() as tmp:
        s = store(tmp)
        with pytest.raises(ValueError):
            s.record(record_id="m1", kind="observation", claim="kid", provenance=Provenance("person", "k"),
                permissions={"scope": "personal", "consent": True, "minor_origin": True})
        with pytest.raises(ValueError):
            s.record(record_id="m2", kind="observation", claim="kid", provenance=Provenance("person", "k"),
                permissions={"scope": "intergenerational", "consent": True, "publish_consent": True,
                             "minor_origin": True, "guardian_consent": True})
        r = s.record(record_id="m3", kind="observation", claim="kid", provenance=Provenance("person", "k"),
            permissions={"scope": "personal", "consent": True, "minor_origin": True, "guardian_consent": True})
        assert not s.can_publish(r)[0]

def test_duplicate_and_branch_revisions_and_secrets():
    with tempfile.TemporaryDirectory() as tmp:
        s = store(tmp)
        s.record(record_id="x", kind="claim", claim="a", provenance=Provenance("person", "p"))
        with pytest.raises(ValueError):
            s.record(record_id="x", kind="claim", claim="b", provenance=Provenance("person", "p"))
        a = s.revise(record_id="x", new_claim="a1", provenance=Provenance("person", "p"), reason="r")
        b = s.revise(record_id="x", new_claim="a2", provenance=Provenance("person", "p"), reason="r")
        assert a.record_id != b.record_id
        with pytest.raises(ValueError):
            s.record(record_id="sec", kind="claim", claim="api_key=abc123", provenance=Provenance("person", "p"))
        with pytest.raises(ValueError):
            s.record(record_id="bad", kind="claim", claim="ok", provenance=Provenance("person", "p"),
                permissions={"scope": "everywhere", "consent": True})

def test_tamper_detected():
    with tempfile.TemporaryDirectory() as tmp:
        s = store(tmp)
        r = s.record(record_id="x", kind="claim", claim="a", provenance=Provenance("person", "p"))
        r.claim = "changed"
        assert not s.verify(r)
