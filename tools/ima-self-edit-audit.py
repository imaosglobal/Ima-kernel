#!/usr/bin/env python3
"""IMA self-edit audit: one character, editor gate, no poster-as-face."""
import pathlib, sys
root = pathlib.Path(__file__).resolve().parents[1]
checks = []
def has(path, needle, label):
    p = root / path
    ok = p.exists() and needle in p.read_text(errors="ignore")
    checks.append((label, ok))
has("ima-ui/src/imaCharacter.js", "uniformSurfaces", "uniform surfaces registry")
has("ima-ui/src/imaCharacter.js", "ima-profile-canonical.svg", "canonical profile asset")
has("ima-ui/public/living-photo.html", "ima-google-user", "editor Google gate")
has("ima-ui/public/living-photo.html", "אמא עורכת את עצמה", "self-edit entry")
has("ima-ui/src/PublicApp.jsx", "עורך תמונות עתידני נפתח אחרי כניסה", "entry gate note")
has("docs/IMA_SELF_BUILDING.md", "לא מוכרים מידע אישי", "no selling personal data")
for label, ok in checks:
    print(("PASS " if ok else "FAIL ") + label)
sys.exit(0 if all(ok for _, ok in checks) else 1)
