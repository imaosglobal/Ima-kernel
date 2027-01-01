import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent.parent / "creator/inventions/relational-math"))
from simulation import run, metrics

def test_f_creates_local_geometry():
    m = metrics(run(seed=1, steps=100))
    assert m["clustering"] > 0.3, m
    assert 1.5 < m["dim_estimate"] < 2.5, m

def test_honest_limits():
    m = metrics(run(seed=1, steps=10))
    assert "none" in m["causality"]
    assert "not recovered" in m["lorentz"]

def test_page_exists_and_honest():
    page = (pathlib.Path(__file__).parent.parent / "relational.html").read_text(encoding="utf-8")
    assert "בלי מרחב" in page and "לא שוחזר" in page
    assert "אורי כהן" in page

if __name__ == "__main__":
    test_f_creates_local_geometry(); test_honest_limits(); test_page_exists_and_honest()
    print("3/3 passed")
