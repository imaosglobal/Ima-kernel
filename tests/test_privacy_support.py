import pathlib
ROOT=pathlib.Path(__file__).resolve().parents[1]
def read(p):return (ROOT/p).read_text(encoding='utf-8')
def test_unified_golden_dawn():
 for p in ['ima-ui/public/support.html','ima-ui/public/privacy.html','support.html','privacy.html']:
  t=read(p);assert 'ima-design.css' in t and '#fff7e8' in t and 'min-height:52px' in t,p
  assert '#08090d' not in t and '#9b5363' not in t,p
def test_no_masculine_only_hebrew_support():
 t=read('ima-ui/public/support.html')
 for bad in ['דווח על','הצע שיפור','תמוך באמא או שאל']:assert bad not in t
 assert 'כותבים כאן' in t
def test_real_actions():
 s=read('ima-ui/public/support.html');p=read('ima-ui/public/privacy.html')
 assert '/ima-api/feedback' in s and 'ima-feedback-queue-v1' in s and 'התקבל' in s
 assert 'ima-my-data.json' in p and 'מחיקה מהמכשיר' in p and 'רק בהסכמה' in p
def test_no_overlap_structure():
 for p in ['ima-ui/public/support.html','ima-ui/public/privacy.html']:
  t=read(p);assert 'float:' not in t and 'position:fixed' not in t and 'padding:20px 16px 120px' in t
