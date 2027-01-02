import json, pathlib
R = pathlib.Path(__file__).resolve().parents[1]
def read(p): return (R/p).read_text(encoding='utf-8')
def test_decentralized_no_single_home():
    s = read('docs/IMA_HUMANOID_STANDARD.md'); r = read('docs/IMA_ROBOT_REALITY_ROADMAP.md')
    assert 'v0.4' in s and 'no single home, owner, or switch' in s
    assert 'does not depend on an Israeli fiscal' in s
    assert 'Fiscal home first' not in r and 'Decentralized cells first' in r
    for node in ('Person node','Household / body node','Community node','Commons node'):
        assert node in s
def test_max_compassion_find_fix_do():
    s = read('docs/IMA_HUMANOID_STANDARD.md')
    assert 'Maximum compassion, operationally' in s
    assert 'never a claim of infinite money' in s
    d = json.loads(read('docs/ima-humanoid-conformance.json'))
    assert d['version'] == '0.4.0-proposal'
    assert d['decentralized_architecture']['single_fiscal_home_dependency'] is False
    assert d['decentralized_architecture']['offline_first'] is True
    assert len(d['maximum_compassion_loop']) == 5
    assert d['honesty']['robot_exists'] is False and d['honesty']['for_sale'] is False
def test_public_pages_hebrew_honest():
    a = read('ima-ui/public/robot-standard.html'); b = read('ima-ui/public/robot-reality.html')
    assert 'מבוזרת — בלי תלות בבית אחד' in a and 'חמלה מרבית' in a
    assert 'תאים מבוזרים' in b and 'המשאבים אינם אינסופיים' in b
    assert 'בית מימון ישראלי' not in b
if __name__ == '__main__':
    test_decentralized_no_single_home(); test_max_compassion_find_fix_do(); test_public_pages_hebrew_honest(); print('3/3')
