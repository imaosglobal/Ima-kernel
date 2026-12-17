#!/usr/bin/env python3
"""Live canary: fails loudly until a real LLM provider answers IMA chat.

Usage: python3 tools/ima_chat_canary.py [base_url]
Exit 0 only when a conversational (non-identity) message returns a
non-degraded answer with a provider. This is expected to FAIL while
provider keys/billing are broken — that failure is the point.
"""
import json
import sys
import urllib.request

BASE = (sys.argv[1] if len(sys.argv) > 1 else "https://ima-915m.onrender.com").rstrip("/")

def call(path, data=None, headers=None):
    req = urllib.request.Request(
        BASE + path,
        data=json.dumps(data).encode() if data is not None else None,
        headers={"content-type": "application/json", **(headers or {})},
        method="POST" if data is not None else "GET",
    )
    with urllib.request.urlopen(req, timeout=90) as r:
        return r.status, json.loads(r.read().decode() or "{}")

def main():
    _, sess = call("/ima-api/session", headers={"X-IMA-Transport": "canonical-live-v3"})
    token = sess.get("token", "")
    history = []
    ok = True
    for msg in ["אני קצת עייף היום. מה היית מציעה לי לעשות הערב?", "ולמה דווקא את זה?"]:
        status, data = call(
            "/ima-api/chat",
            {"message": msg, "history": history, "personalization": {"multi_ai": True}},
            headers={"Authorization": "Bearer " + token, "X-IMA-Transport": "canonical-live-v3"},
        )
        answer = (data.get("answer") or {}).get("response") or data.get("response") or ""
        provider = data.get("provider") or (data.get("ima") or {}).get("provider")
        degraded = data.get("degraded", (data.get("ima") or {}).get("degraded"))
        print(f"Q: {msg}\nA: {answer[:300]}\nprovider={provider} degraded={degraded} status={status}\n---")
        if not provider or degraded:
            ok = False
        history += [{"role": "user", "text": msg}, {"role": "assistant", "text": answer}]
    print("CANARY PASS: real provider answering" if ok else "CANARY FAIL: no provider answering yet (fix keys/billing)")
    return 0 if ok else 1

if __name__ == "__main__":
    raise SystemExit(main())
