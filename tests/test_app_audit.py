import pathlib, re
ROOT = pathlib.Path(__file__).resolve().parents[1]
css = (ROOT/'ima-ui/src/presence.css').read_text()
ota = (ROOT/'ima-ui/src/imaOtaUpdate.js').read_text()
def test_guard_covers_all_circular_light_layers():
    for cls in ['ima-avatar-aura','ima-avatar-depth','ima-avatar-hairlight',
                'ima-space-backdrop','ima-avatar-shadow']:
        assert cls in css.split('APP AUDIT')[1], cls
def test_guard_applies_both_directions():
    assert css.count('[dir] .ima-avatar') >= 4
def test_face_not_circular_crop():
    tail = css.split('APP AUDIT')[1]
    assert 'border-radius:28px!important' in tail
    assert 'background:transparent!important' in tail
def test_ota_reloads_on_controller_change():
    assert 'controllerchange' in ota and 'location.reload()' in ota
def test_ota_periodic_and_visibility_check():
    assert 'setInterval' in ota and 'visibilitychange' in ota
def test_ota_never_reloads_mid_use():
    assert 'canReload' in ota
if __name__ == '__main__':
    for n,f in sorted(globals().items()):
        if n.startswith('test_'): f(); print('ok',n)
    print('6/6')
