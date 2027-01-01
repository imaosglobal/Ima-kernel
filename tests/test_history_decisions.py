import pathlib
root=pathlib.Path(__file__).resolve().parents[1]
live=(root/"ima-ui/public/ima-live.js").read_text()
doc=(root/"docs/IMA_HISTORY_DECISIONS_2027-01-01.md").read_text()
assert "imaLiveToggle" in live and "imaLiveTools" in live
assert "inset-inline-end:10px" in live  # opposite corner from doodle badge
assert "world\\.html" in live and "imaLivePad" in live
assert "does not explain that she can" in doc
assert "nobody else" in doc
print("5/5")
