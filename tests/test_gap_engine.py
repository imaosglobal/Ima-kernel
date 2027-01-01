import pathlib
root = pathlib.Path(__file__).resolve().parents[1]
html = (root/'ima-ui/public/gaps.html').read_text()
js = (root/'ima-ui/public/ima-gaps.js').read_text()
assert 'מנוע הפערים וההמצאות' in html and 'ima-gaps.js' in html
assert 'היא לא אפל. היא אמא' in html
for k in ['surfaces','ideas','learn','today','invent','IMAGaps']:
    assert k in js, k
assert js.count("name:'") >= 20
print('gap engine ok')
