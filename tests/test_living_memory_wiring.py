import os, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ["IMA_LIVING_MEMORY_DIR"] = tempfile.mkdtemp()
import ima_living_memory as lm
import ima_native_brain as brain

def test_no_consent_no_store_no_recall():
    assert lm.remember("u1", "אוהב תה", consent=False) is None
    assert lm.recall("u1", "תה", consent=False) == []
    r = brain.answer("זכרי שאני אוהב תה ירוק", user_id="u1", living_consent=False)
    assert "הסכמה" in r["response"]
    assert lm.list_records("u1") == []

def test_consent_store_recall_influence_and_revoke():
    r = brain.answer("זכרי שאני אוהב תה ירוק בבוקר", user_id="u2", living_consent=True)
    assert "זכרתי" in r["response"]
    hits = lm.recall("u2", "מה עם תה בבוקר", consent=True)
    assert hits and "תה" in hits[0].claim
    r2 = brain.answer("מה את זוכרת עליי?", user_id="u2", living_consent=True)
    assert "תה" in r2["response"]
    for rec in list(lm.list_records("u2")):
        lm.revoke("u2", rec.record_id)
    assert lm.list_records("u2") == []
    assert lm.recall("u2", "תה", consent=True) == []

def test_personal_never_publishes_and_shared_gate():
    rec = lm.remember("u3", "סוד אישי", consent=True, scope="personal")
    from learning.intergenerational_memory import LivingMemory
    ok, _ = LivingMemory(rec and lm._store("u3").path).can_publish(rec)
    assert not ok
    # shared but not validated/publish-consented: not retrievable by others
    lm.remember("u3", "ידע משותף על גינון", consent=True, scope="shared")
    assert lm.recall("other", "גינון", consent=True) == []
    lm.remember("u3", "ידע מאומת על גינון עירוני", consent=True, scope="intergenerational",
                evidence_state="validated", publish_consent=True)
    hits = lm.recall("other", "גינון עירוני", consent=True)
    assert hits and "מאומת" in hits[0].claim

def test_delete_all_purges():
    lm.remember("u4", "למחיקה", consent=True)
    assert lm.delete_all("u4") == 1
    assert lm.list_records("u4") == []
    assert not lm._store("u4").path.exists()
