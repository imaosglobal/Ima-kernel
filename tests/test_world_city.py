import pathlib
s=(pathlib.Path(__file__).parent.parent/"ima-ui/public/world.html").read_text()
for k in ["zoneAt","surfaceAt","חוף שקט","questMeta","DISCOVERIES","zoneNoise","שדרת השחר"]:
    assert k in s,k
print("world city ok")
