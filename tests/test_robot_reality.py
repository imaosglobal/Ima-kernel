import pathlib
root = pathlib.Path(__file__).resolve().parents[1]
def test_roadmap_gates():
    t=(root/'docs/IMA_ROBOT_REALITY_ROADMAP.md').read_text()
    for k in ['Fiscal home','Patent','Prototype','safety','Pilot','manufacturing','Global','no fake checkout']:
        assert k.lower() in t.lower(), k
def test_pitch_not_sent():
    t=(root/'creator/inventions/ima-humanoid-robot/PITCH.md').read_text()
    assert 'not sent' in t and 'exact approval' in t
def test_page_honest():
    t=(root/'ima-ui/public/robot-reality.html').read_text()
    assert 'אין רובוט עדיין' in t and 'לא למכירה' in t
def test_no_false_production():
    for p in root.rglob('*'):
        if p.is_file() and 'tests' not in p.parts:
            t=p.read_text(errors='ignore')
            assert 'mass production now' not in t.lower()
