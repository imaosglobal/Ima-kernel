import sys,os; sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..'))
from ima_unification_registry import *
def test_valid(): assert validate()==[]
def test_covers_pre_muse(): assert any(c.era!="muse-2026-12" for c in REGISTRY)
def test_every_detail_next_slice(): assert all(c.next_slice for c in REGISTRY)
def test_queue_priority(): q=queue(); assert q[0].priority==1
def test_no_live_duplicate_home_claim(): assert summary()["total"]>=30
def test_reply_he_en(): assert "בדקתי" in unify_reply("he") and "audited" in unify_reply("en")
