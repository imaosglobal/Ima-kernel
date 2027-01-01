import pathlib
s=(pathlib.Path(__file__).parents[1]/"ima-ui/public/world.html").read_text()
def test_loading_watchdog():
    assert "loading watchdog" in s and "7000" in s
    assert "__imaFirstFrame" in s
def test_camera_boom():
    assert "camera boom collision" in s
    assert "player.z-2" not in s.split("camera.lookAt")[1][:80]
def test_beach_destination():
    assert "if(quest>=9)return{x:0,z:72}" in s
    assert "['beach','🏖 חוף שקט']" in s
    assert "id==='beach'" in s and "NZ=69" in s
def test_tabs_and_floating():
    assert "scrollIntoView({inline:'center'" in s
    assert 'id="owToggle"' in s and "#ow:not(.open)" in s
    assert "ima-world-overlaps-fix" in s
    assert 'src="ima-doodle-today.js"' in s
