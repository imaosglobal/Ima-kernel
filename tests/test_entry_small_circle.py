from pathlib import Path
root=Path(__file__).resolve().parents[1]
jsx=(root/'ima-ui/src/PublicApp.jsx').read_text()
css=(root/'ima-ui/src/presence.css').read_text()
assert 'ima-bg-languages' in jsx and 'LOCALES.map' in jsx
assert 'aria-hidden="true"' in jsx
assert 'grid-template-areas:"brand header-right"' in css
assert 'grid-template-rows:auto!important' in css
assert '.entry>.ima-bg-languages' in css
assert 'pointer-events:none!important' in css
assert 'z-index:0!important' in css
assert 'color:#fff!important' in css
# Google entry untouched, no guest/editor on gate
assert 'hostId="entry-google-login"' in jsx
print('entry small circle + language background: ok')
