import pathlib
r=pathlib.Path(__file__).parents[1]
u=(r/'ima-ui/public/uses.html').read_text()
w=(r/'ima-ui/public/world.html').read_text()
assert 'bg-night' in u and 'collect' in u and 'חסר' in u
assert 'v<.60' in w and '372' in w
assert 'community' in u
print('ok')
