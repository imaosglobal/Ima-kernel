import json
import os
import re
import urllib.request

MODELS_API = "https://generativelanguage.googleapis.com/v1beta/models"


def _api_key():
    return os.getenv("GEMINI_API_KEY")


def _resolve_model(api_key):
    configured = (os.getenv("GEMINI_MODEL") or "auto").strip()
    if configured and configured.lower() not in {"auto", "latest", "latest-stable"}:
        return configured

    # Discover currently accessible generation models instead of pinning IMA
    # to a retired generation. Prefer the newest stable Flash family.
    try:
        req = urllib.request.Request(
            MODELS_API + "?pageSize=1000",
            headers={"x-goog-api-key": api_key, "Accept": "application/json"},
            method="GET",
        )
        with urllib.request.urlopen(req, timeout=15) as response:
            data = json.loads(response.read().decode("utf-8"))

        candidates = []
        preferred = {
            "gemini-4-neon": 500,
            "gemini-4-carbon": 490,
            "gemini-4-hydrogen": 480,
            "gemini-4-argon": 470,
            "gemini-3.8-flash": 380,
            "gemini-3.5-flash": 350,
            "gemini-3.5-flash-lite": 340,
        }
        for item in data.get("models", []):
            name = str(item.get("name", "")).split("/")[-1]
            methods = item.get("supportedGenerationMethods") or []
            if "generateContent" not in methods:
                continue
            low = name.lower()
            if "preview" in low or any(x in low for x in ("-image", "-live", "-tts", "embedding", "veo")):
                continue
            if not re.match(r"^gemini-[0-9]+(?:\.[0-9]+)?-[a-z0-9-]+$", name):
                continue
            score = preferred.get(low, 0)
            if score <= 0:
                nums = tuple(int(x) for x in re.findall(r"\d+", name))
                score = 100 + (nums[0] if nums else 0) * 10 + (nums[1] if len(nums) > 1 else 0)
            candidates.append((score, name))

        if candidates:
            return sorted(candidates, reverse=True)[0][1]
    except Exception:
        pass

    return "gemini-3.8-flash"


def ask(prompt):
    api_key = _api_key()
    if not api_key:
        return "[gemini connector: no API key]"

    model = _resolve_model(api_key)
    try:
        response = urllib.request.urlopen(
        urllib.request.Request(
            f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
            data=json.dumps({
                "contents": [{"parts": [{"text": prompt}]}]
            }).encode("utf-8"),
            headers={
                "x-goog-api-key": api_key,
                "content-type": "application/json",
            },
            method="POST",
        ),
        timeout=60,
    )
        data = json.loads(response.read().decode("utf-8"))
        try:
            return data["candidates"][0]["content"]["parts"][0]["text"]
        except (KeyError, IndexError):
            return f"[gemini error: {data}]"
    except Exception as exc:
        code = getattr(exc, "code", None)
        return "[gemini error: " + type(exc).__name__ + (":" + str(code) if code else "") + "]"
