from ima_knowledge_integration import DOMAINS,BRIDGES,integrate,discover,answer_he
assert len(DOMAINS)>=8
assert len(BRIDGES)>=6
r=integrate("music","math_life"); assert r["ok"] and "קצב" in r["knowledge_on_knowledge"]
assert integrate("x","music")["ok"] is False
assert "hypothesis" in discover("space")["rule"]
assert answer_he("ספרי על שירה וחלל")
assert answer_he("מה השעה") is None
assert all("ethics" in integrate(a,b) for a,b,_ in BRIDGES)
print("8/8")
