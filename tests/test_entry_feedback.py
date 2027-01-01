import pathlib
jsx=pathlib.Path("ima-ui/src/PublicApp.jsx").read_text()
css=pathlib.Path("ima-ui/src/presence.css").read_text()
assert "feedbackSending" in jsx
assert "התקבל. אמא לומדת מזה" in jsx
assert "presence-feedback-form" in jsx and "presence-feedback-form" in css
assert "textarea:focus" in css and "rgba(212,160,32" in css
print("ok")
