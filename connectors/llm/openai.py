import json
import os
import re
import urllib.request

API = "https://api.openai.com/v1/responses"
MODELS_API = "https://api.openai.com/v1/models"

def _api_key():
    return os.getenv("OPENAI_API_KEY")

def _model_sort_key(model_id):
    # Prefer the newest stable Astra generation without hard-coding tomorrow's ID.
    nums = tuple(int(x) for x in re.findall(r"\d+", model_id))
    return nums + (1 if "astra" in model_id.lower() else 0,)

def _resolve_model(api_key):
    configured = (os.getenv("OPENAI_MODEL") or "auto").strip()
    if configured and configured.lower() not in {"auto", "latest", "latest-astra"}:
        return configured

    # IMA's automatic mode discovers the currently available Astra family.
    try:
        req = urllib.request.Request(
            MODELS_API,
            headers={"Authorization": "Bearer " + api_key, "Accept": "application/json"},
            method="GET",
        )
        with urllib.request.urlopen(req, timeout=15) as response:
            data = json.loads(response.read().decode("utf-8"))
        ids = [
            str(item.get("id", ""))
            for item in data.get("data", [])
            if str(item.get("id", "")).lower().startswith("gpt-6")
            and "astra" in str(item.get("id", "")).lower()
        ]
        if ids:
            return sorted(set(ids), key=_model_sort_key, reverse=True)[0]
    except Exception:
        pass

    # Current verified default as of the 2026-12-12 integration.
    return "gpt-6.3-astra"

def _persistent_requested():
    mode = (os.getenv("IMA_OPENAI_PERSISTENT_MODE") or "auto").strip().lower()
    # "auto" means available, not forced: IMA explicitly requests persistence
    # for long-horizon/high-impact work so ordinary chat remains responsive.
    return mode in {"1", "true", "yes", "on"}

def ask(prompt, *, persistent=None):
    api_key = _api_key()
    if not api_key:
        return "[openai connector: no API key]"

    model = _resolve_model(api_key)
    payload = {
        "model": model,
        "input": [{"role": "user", "content": prompt}],
    }

    use_persistent = _persistent_requested() if persistent is None else bool(persistent)
    if use_persistent:
        # Persistent reasoning is beta and is intentionally opt-in at the connector
        # boundary; IMA can request it for long-horizon/high-impact work.
        payload["reasoning"] = {
            "experimental": {
                "persistent": {
                    "deadline": "24h"
                }
            }
        }
        payload["tools"] = [{"type": "clock"}]

    req = urllib.request.Request(
        API,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": "Bearer " + api_key,
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        method="POST",
    )
    def _call(body, timeout):
        request = urllib.request.Request(
            API,
            data=json.dumps(body).encode("utf-8"),
            headers={
                "Authorization": "Bearer " + api_key,
                "Content-Type": "application/json",
                "Accept": "application/json",
            },
            method="POST",
        )
        with urllib.request.urlopen(request, timeout=timeout) as response:
            data = json.loads(response.read().decode("utf-8"))
        text = data.get("output_text")
        if text:
            return text
        for item in data.get("output", []):
            for content in item.get("content", []):
                if content.get("type") in {"output_text", "text"} and content.get("text"):
                    return content["text"]
        return "[openai error: empty response]"

    try:
        return _call(payload, 86400 if use_persistent else 45)
    except Exception as exc:
        # A 429 can be model-specific. Preserve persistent reasoning only for Astra;
        # if Astra is throttled, retry a cheaper current reasoning model without it.
        if getattr(exc, "code", None) == 429 and model != "gpt-6.2-sol":
            fallback = dict(payload)
            fallback["model"] = "gpt-6.2-sol"
            fallback.pop("reasoning", None)
            fallback.pop("tools", None)
            try:
                return _call(fallback, 45)
            except Exception as fallback_exc:
                code = getattr(fallback_exc, "code", None)
                return "[openai error: " + type(fallback_exc).__name__ + (":" + str(code) if code else "") + "]"
        code = getattr(exc, "code", None)
        return "[openai error: " + type(exc).__name__ + (":" + str(code) if code else "") + "]"
