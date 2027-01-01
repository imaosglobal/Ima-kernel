import pathlib
root = pathlib.Path(__file__).resolve().parents[1]
w = (root / "ima-ui/public/world.html").read_text()
c = (root / "ima-ui/public/ima-connect.js").read_text()
assert "justify-content:safe center;nav.tabs" not in w, "broken nested CSS"
assert 'id="ima-world-defects-fix"' in w
assert "#imaChat.open{display:flex!important" in w
assert "body.ima-chat-open #imaTap" in w
assert "nav.tabs a:link" in w and "text-decoration:none!important" in w
assert "atan2(rp3.tx,rp3.tz)+Math.PI" in w, "arrow points to target"
assert "questArrow.scale.setScalar(.58" in w
assert "sp.material.depthTest=true" in w
assert "while(g.measureText(text).width>440" in w, "sign text fits"
assert "bottom:92px" not in c and "+ 256px" in c, "connect above jump"
print("world defects regression ok")
