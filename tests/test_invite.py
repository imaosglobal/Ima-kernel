import pathlib
h=pathlib.Path('ima-ui/public/invite.html').read_text()
for s in ['wa.me','t.me/share','facebook.com/sharer','navigator.share','utm_source=invite','No spam']:
    assert s in h,s
print('invite ok')
