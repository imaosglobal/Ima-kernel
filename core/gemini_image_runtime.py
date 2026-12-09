#!/usr/bin/env python3
"""
IMA dynamic Gemini image capability.

Design:
- Nano Banana 3 is preferred when available.
- All known legacy/current Nano Banana image models remain selectable.
- Future Google image models are discovered from the Models API at runtime.
- No API key is stored in source; GEMINI_API_KEY must be supplied by the runtime.
- Discovery is cached briefly and never treated as proof that a model is callable until used.
"""
from __future__ import annotations

import base64
import json
import os
import time
import urllib.error
import urllib.request
from typing import Any, Dict, List, Optional

MODELS_URL = "https://generativelanguage.googleapis.com/v1beta/models"
INTERACTIONS_URL = "https://generativelanguage.googleapis.com/v1beta/interactions"
API_REVISION = "2026-05-20"
CACHE_SECONDS = int(os.getenv("IMA_GEMINI_MODEL_CACHE_SECONDS", "900"))

# Known Google image-generation family. Keep legacy entries so existing work can
# continue while discovery adds future models without another code deployment.
KNOWN_IMAGE_MODELS = [
    {"id": "gemini-nano-banana-3", "family": "nano-banana", "generation": 3, "status": "current", "priority": 100},
    {"id": "gemini-nano-banana-2.1", "family": "nano-banana", "generation": 2.1, "status": "current", "priority": 95},
    {"id": "gemini-3.1-flash-image", "family": "nano-banana", "generation": 2, "status": "legacy-current", "priority": 90},
    {"id": "gemini-3.1-flash-lite-image", "family": "nano-banana", "generation": 2, "status": "legacy-current", "priority": 85},
    {"id": "gemini-3-pro-image", "family": "nano-banana", "generation": "pro", "status": "current", "priority": 92},
    {"id": "gemini-2.5-flash-image", "family": "nano-banana", "generation": 1, "status": "legacy", "priority": 70},
]

_CACHE: Dict[str, Any] = {"at": 0.0, "models": []}


def _key() -> str:
    return os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY") or ""


def _request(url: str, payload: Optional[dict] = None, timeout: int = 45) -> dict:
    key = _key()
    if not key:
        raise RuntimeError("GEMINI_API_KEY is not configured")
    headers = {
        "x-goog-api-key": key,
        "Content-Type": "application/json",
        "Api-Revision": API_REVISION,
    }
    body = None if payload is None else json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=body, headers=headers, method="POST" if body else "GET")
    with urllib.request.urlopen(req, timeout=timeout) as response:
        return json.loads(response.read().decode("utf-8"))


def discover_models(force: bool = False) -> List[dict]:
    now = time.time()
    if not force and _CACHE["models"] and now - _CACHE["at"] < CACHE_SECONDS:
        return list(_CACHE["models"])

    discovered: List[dict] = []
    try:
        data = _request(MODELS_URL)
        for raw in data.get("models", []):
            name = str(raw.get("name", "")).split("/")[-1]
            if not name:
                continue
            blob = json.dumps(raw).lower()
            # Google may add a new image model without IMA knowing its name.
            if "image" in blob or "image" in name.lower() or "banana" in name.lower():
                discovered.append({
                    "id": name,
                    "family": "google-image",
                    "generation": None,
                    "status": "discovered",
                    "priority": 10,
                    "raw": raw,
                })
    except Exception:
        # Static known models remain available for environments where discovery
        # is temporarily unavailable.
        discovered = []

    merged: Dict[str, dict] = {x["id"]: dict(x) for x in KNOWN_IMAGE_MODELS}
    for item in discovered:
        if item["id"] in merged:
            merged[item["id"]].update({k: v for k, v in item.items() if k != "raw"})
            merged[item["id"]]["raw"] = item.get("raw")
        else:
            merged[item["id"]] = item

    models = sorted(merged.values(), key=lambda x: (-int(x.get("priority", 0)), x["id"]))
    _CACHE.update({"at": now, "models": models})
    return list(models)


def status(force_discovery: bool = False) -> dict:
    models = discover_models(force=force_discovery)
    return {
        "provider": "google-gemini",
        "capability": "image-generation-and-editing",
        "configured": bool(_key()),
        "preferred": "gemini-nano-banana-3",
        "models": [
            {
                "id": m["id"],
                "family": m.get("family"),
                "generation": m.get("generation"),
                "status": m.get("status"),
                "priority": m.get("priority"),
            }
            for m in models
        ],
        "auto_discovery": True,
        "cache_seconds": CACHE_SECONDS,
    }


def _select_model(requested: Optional[str] = None) -> str:
    models = discover_models()
    ids = {m["id"] for m in models}
    if requested and requested in ids:
        return requested
    # Prefer Nano Banana 3, then the newest discovered Nano Banana model.
    for candidate in ("gemini-nano-banana-3", "gemini-nano-banana-2.1",
                      "gemini-3-pro-image", "gemini-3.1-flash-image",
                      "gemini-3.1-flash-lite-image", "gemini-2.5-flash-image"):
        if candidate in ids:
            return candidate
    if models:
        return models[0]["id"]
    raise RuntimeError("No Gemini image model discovered")


def generate(prompt: str, images: Optional[List[dict]] = None,
             model: Optional[str] = None, previous_interaction_id: Optional[str] = None,
             image_size: Optional[str] = None, aspect_ratio: Optional[str] = None,
             google_search: bool = False) -> dict:
    if not str(prompt or "").strip():
        raise ValueError("prompt is required")

    selected = _select_model(model)
    inputs: List[dict] = [{"type": "text", "text": str(prompt)}]
    for image in images or []:
        if not isinstance(image, dict):
            continue
        inputs.append({
            "type": "image",
            "mime_type": image.get("mime_type", "image/png"),
            "data": image["data"],
        })

    payload: Dict[str, Any] = {"model": selected, "input": inputs}
    if previous_interaction_id:
        payload["previous_interaction_id"] = previous_interaction_id
    response_format: Dict[str, Any] = {"type": "image"}
    if image_size:
        response_format["image_size"] = image_size
    if aspect_ratio:
        response_format["aspect_ratio"] = aspect_ratio
    if len(response_format) > 1:
        payload["response_format"] = response_format
    if google_search:
        payload["tools"] = [{"type": "google_search"}]

    try:
        result = _request(INTERACTIONS_URL, payload)
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Gemini image request failed ({exc.code}): {detail[:1000]}") from exc

    output = result.get("output_image") or {}
    return {
        "ok": bool(output.get("data")),
        "provider": "google-gemini",
        "model": selected,
        "interaction_id": result.get("id") or result.get("response_id"),
        "mime_type": output.get("mime_type", "image/png"),
        "data": output.get("data"),
        "response": result,
    }
