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
        for item in data.get("models", []):
            name = str(item.get("name", "")).split("/")[-1]
            methods = item.get("supportedGenerationMethods") or []
            if "generateContent" not in methods:
                continue
            if not re.match(r"^gemini-[0-9]+(?:\.[0-9]+)?-flash(?:-lite)?$", name):
                continue
            if "preview" in name.lower():
                continue
            nums = tuple(int(x) for x in re.findall(r"\d+", name))
            # Prefer full Flash over Flash-Lite when quality is the priority.
            quality_bias = 1 if "-flash-lite" not in name else 0
            candidates.append((nums, quality_bias, name))

        if candidates:
            return sorted(candidates, reverse=True)[0][2]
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
