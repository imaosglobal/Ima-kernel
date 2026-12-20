import hashlib
import hmac
import json
import os
from pathlib import Path
import secrets
import time
from collections import defaultdict, deque
from flask import Flask, jsonify, request
from ima_ledger import cmd_deposit, cmd_balance
from billing.api import billing_api
import public_memory
import requests
import importlib.util
import live_001_timeline
from learning.timeline_guard import ingress as timeline_ingress
from core.value_spine import envelope as value_spine_envelope, build_context as value_spine_context
from core.competitive_intelligence import build_competitive_loop
try:
    from learning.master_timeline import context as master_timeline_context, component_context as master_component_context, all_component_context as master_all_component_context
except Exception:
    master_timeline_context = None

try:
    from integrations import nylas_email
except Exception:
    nylas_email = None


app = Flask(__name__)

_TIMELINE_ROUTE_MAP = {
    "/ask": "chat",
    "/ima-api/live/timeline": "live_001",
    "/ima-api/live/timeline/event": "live_001",
    "/ima-api/device/register": "device",
    "/ima-api/device/status": "device",
    "/ima-api/device/command": "device",
    "/ima-api/device/mcp-command": "device",
}

@app.before_request
def _ima_timeline_ingress():
    """Record every HTTP request entering the Flask IMA runtime.

    The payload itself is never copied into the timeline; only route, method,
    user scope and bounded request metadata are recorded.
    """
    try:
        path = request.path
        subsystem = _TIMELINE_ROUTE_MAP.get(path)
        if subsystem is None:
            if path.startswith("/ima-api/timeline"):
                subsystem = "observability"
            elif path.startswith("/ima-api/webhooks"):
                subsystem = "interop"
            elif path.startswith("/ima-api"):
                subsystem = "core"
            else:
                subsystem = "website"
        request._ima_timeline_ingress = timeline_ingress(
            subsystem,
            "flask:" + path,
            "http_request_received",
            kind="source_ingress",
            evidence={
                "method": request.method,
                "path": path,
                "has_authorization": bool(request.headers.get("Authorization")),
                "has_device_key": bool(request.headers.get("X-IMA-Device-Key")),
            },
            user_id=request.headers.get("Authorization"),
        )
    except Exception as exc:
        request._ima_timeline_ingress = {"recorded": False, "error": str(exc)[:300]}


# Canonical public-web CORS: GitHub Pages is the public frontend and Render is the API.
# Keep this explicit and origin-scoped so browser preflight can reach the chat/session APIs.
@app.after_request
def _ima_public_cors(response):
    origin = request.headers.get("Origin", "").strip()
    # Embed widget (docs/IMA_EMBED.md): anonymous session/chat only, Bearer token
    # in memory, no cookies/credentials — safe to allow any origin on these two
    # public paths so IMA can be embedded in any site/app/game.
    if request.path in ("/ima-api/session", "/ima-api/chat") and origin:
        response.headers["Access-Control-Allow-Origin"] = "*"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
        response.headers["Access-Control-Allow-Headers"] = "Authorization, Content-Type"
        response.headers["Access-Control-Max-Age"] = "600"
        return response
    if origin in PUBLIC_ORIGINS:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Vary"] = "Origin"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
        response.headers["Access-Control-Allow-Headers"] = "Authorization, Content-Type, X-IMA-Client, X-IMA-Device-Key, X-IMA-Transport, X-IMA-Live-Session"
        response.headers["Access-Control-Max-Age"] = "600"
    return response

app.config["SECRET_KEY"] = os.environ.get("IMA_FLASK_SECRET", "").strip() or os.environ.get("IMA_SESSION_SECRET", "").strip()
app.register_blueprint(billing_api)
try:
    from api.auth.google_oauth import google_auth
    app.register_blueprint(google_auth)
except Exception:
    google_auth = None
USER = "test_user"

PUBLIC_ORIGINS = {
    x.strip() for x in os.environ.get(
        "IMA_PUBLIC_ORIGINS",
        "https://imaosglobal.github.io,http://localhost:5173,http://localhost:5174"
    ).split(",") if x.strip()
}
RATE_WINDOW = 60
RATE_LIMIT = int(os.environ.get("IMA_CHAT_RATE_LIMIT", "30"))
RATE_EVENTS = defaultdict(deque)
NYLAS_WEBHOOK_EVENTS = deque(maxlen=500)
NYLAS_WEBHOOK_SECRET = os.environ.get("NYLAS_WEBHOOK_SECRET", "").strip()
NYLAS_WEBHOOK_SETUP_TOKEN = os.environ.get("NYLAS_WEBHOOK_SETUP_TOKEN", "").strip()
NYLAS_WEBHOOK_URL = os.environ.get("NYLAS_WEBHOOK_URL", "https://ima-915m.onrender.com/ima-api/webhooks/nylas")
SESSION_SECRET = os.environ.get("IMA_SESSION_SECRET", "").strip()
if not SESSION_SECRET:
    raise RuntimeError("IMA_SESSION_SECRET must be configured; refusing to start with a per-process session secret")
LIVE_BROWSER_PROVIDER = os.environ.get("IMA_LIVE_BROWSER_PROVIDER", "firecrawl").strip().lower()
FIRECRAWL_API_KEY = os.environ.get("FIRECRAWL_API_KEY", "").strip()
FIRECRAWL_BASE_URL = os.environ.get("FIRECRAWL_BASE_URL", "https://api.firecrawl.dev/v2").strip().rstrip("/")
LIVE_BROWSER_TARGET = os.environ.get("IMA_LIVE_BROWSER_TARGET", "https://imaosglobal.github.io/Ima-kernel/").strip()
LIVE_BROWSER_PROVIDER = os.environ.get("IMA_LIVE_BROWSER_PROVIDER", "firecrawl").strip().lower()
FIRECRAWL_API_KEY = os.environ.get("FIRECRAWL_API_KEY", "").strip()
FIRECRAWL_BASE_URL = os.environ.get("FIRECRAWL_BASE_URL", "https://api.firecrawl.dev/v2").strip().rstrip("/")
LIVE_BROWSER_TARGET = os.environ.get("IMA_LIVE_BROWSER_TARGET", "https://imaosglobal.github.io/Ima-kernel/").strip()

REGISTRY_PATH = Path(__file__).resolve().parent / ".ima" / "plugins" / "REGISTRY.json"
UNIVERSAL_MEMORY_PATH = Path(__file__).resolve().parent / ".ima" / "memory" / "universal_interaction_memory.py"

def _universal_memory():
    spec = importlib.util.spec_from_file_location("ima_universal_interaction_memory", UNIVERSAL_MEMORY_PATH)
    if spec is None or spec.loader is None:
        raise RuntimeError("universal interaction memory unavailable")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _registry_provider_status(provider: str) -> str:
    """Return registry status for a provider; unknown providers are not executable."""
    try:
        registry = json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
        for item in registry.get("connected", []):
            if item.get("provider") == provider:
                return item.get("status", "connected")
    except Exception:
        app.logger.exception("IMA capability registry read failed")
    return "unknown"


def _provider_execution_allowed(provider: str) -> bool:
    return _registry_provider_status(provider) == "connected"



def _issue_session(user_id=None):
    user_id = user_id or secrets.token_urlsafe(24)
    signature = hmac.new(
        SESSION_SECRET.encode(), user_id.encode(), hashlib.sha256
    ).hexdigest()
    return f"{user_id}.{signature}"


def _supabase_feedback_insert(record):
    # Feedback is archived through a tightly scoped Postgres RPC so the public
    # publishable key never receives SELECT access to the feedback table.
    base = os.environ.get("IMA_FEEDBACK_SUPABASE_URL", "").strip().rstrip("/")
    key = os.environ.get("IMA_FEEDBACK_SUPABASE_KEY", "").strip()
    if not base or not key:
        return {"sent": False, "status": "not_configured"}
    headers = {
        "apikey": key,
        "Authorization": "Bearer " + key,
        "Content-Type": "application/json",
        "Prefer": "return=representation",
    }
    payload = {k: record.get(k) for k in (
        "received_at","date_utc","hour_utc","sentiment","language","text","identity",
        "auth_state","page","referrer","client_timezone","client_time","user_agent","source"
    )}
    try:
        resp = requests.post(
            base + "/rest/v1/rpc/archive_feedback",
            headers=headers,
            json={"p_record": payload},
            timeout=10,
        )
        if 200 <= resp.status_code < 300:
            data = resp.json() if resp.content else {}
            if isinstance(data, list):
                data = data[0] if data else {}
            if not isinstance(data, dict) or data.get("durable") is not True or not data.get("id"):
                app.logger.error("Supabase feedback RPC returned no durable receipt: %s", str(data)[:500])
                return {"sent": False, "status": "archive_unverified"}
            return {
                "sent": True,
                "status": "durable_archive",
                "id": data.get("id"),
                "received_at": data.get("received_at"),
            }
        app.logger.error("Supabase feedback archive RPC failed: %s %s", resp.status_code, resp.text[:500])
        return {"sent": False, "status": "archive_error"}
    except Exception:
        app.logger.exception("Supabase feedback archive RPC unavailable")
        return {"sent": False, "status": "archive_unavailable"}

def _session_user_id():
    authorization = request.headers.get("Authorization", "")
    if not authorization.startswith("Bearer "):
        return None
    token = authorization[7:].strip()
    if "." not in token:
        return None
    user_id, signature = token.rsplit(".", 1)
    if not user_id or not signature:
        return None
    expected = hmac.new(
        SESSION_SECRET.encode(), user_id.encode(), hashlib.sha256
    ).hexdigest()
    if not hmac.compare_digest(signature, expected):
        return None
    return "public:" + user_id

DEVICE_ALLOWED_ACTIONS = {
    "status", "screenshot", "tabs", "navigate", "click", "type", "key",
    "android_tap", "android_swipe", "android_text", "android_back",
    "android_home", "android_read_text"
}

def _device_key_hash(raw_key):
    return hashlib.sha256(str(raw_key).encode("utf-8")).hexdigest()

def _device_auth():
    raw = request.headers.get("X-IMA-Device-Key", "").strip()
    if not raw:
        return None
    digest = _device_key_hash(raw)
    result = supabase_get("ima_devices", {
        "select": "id,owner_user_id,device_label,platform,capabilities,status,metadata",
        "device_key_hash": "eq." + digest,
        "limit": "1",
    })
    if result.get("status") != 200 or not result.get("data"):
        return None
    device = result["data"][0]
    if device.get("status") == "revoked":
        return None
    return device

def _live_session_id():
    return live_001_timeline.session_id_from_request(request)


def _record_live_event(user_id, **kwargs):
    try:
        return live_001_timeline.record_event(user_id=user_id, **kwargs)
    except Exception:
        app.logger.exception("LIVE-001 timeline recording failed")
        return {"recorded": False, "status": "archive_exception"}


def _device_touch(device):
    try:
        supabase_update("ima_devices", {
            "status": "online",
            "last_seen_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        }, {"id": "eq." + str(device["id"])})
    except Exception:
        app.logger.exception("IMA device heartbeat update failed")

def _supabase_rpc(name, payload):
    base = os.environ.get("SUPABASE_URL", "").rstrip("/")
    key = os.environ.get("SUPABASE_SERVICE_KEY", "")
    if not base or not key:
        raise RuntimeError("Supabase device bridge is not configured")
    response = requests.post(
        base + "/rest/v1/rpc/" + name,
        headers={
            "apikey": key,
            "Authorization": "Bearer " + key,
            "Content-Type": "application/json",
            "Prefer": "return=representation",
        },
        json=payload,
        timeout=15,
    )
    data = response.json() if response.content else []
    if response.status_code >= 400:
        raise RuntimeError("Supabase RPC failed: " + str(data)[:300])
    return data

@app.post("/ima-api/device/register")
def device_register():
    owner = _session_user_id()
    if not owner:
        return jsonify({"error": "valid Google/IMA session required"}), 401
    body = request.get_json(silent=True) or {}
    device_label = str(body.get("device_label") or "IMA device").strip()[:120]
    platform = str(body.get("platform") or "unknown").strip()[:80]
    capabilities = body.get("capabilities") if isinstance(body.get("capabilities"), dict) else {}
    metadata = body.get("metadata") if isinstance(body.get("metadata"), dict) else {}
    token = secrets.token_urlsafe(32)
    result = supabase_insert("ima_devices", {
        "owner_user_id": owner,
        "device_key_hash": _device_key_hash(token),
        "device_label": device_label,
        "platform": platform,
        "capabilities": capabilities,
        "metadata": metadata,
        "status": "offline",
    })
    if result.get("status") not in (200, 201):
        return jsonify({"error": "device_registration_failed"}), 503
    device = (result.get("data") or [{}])[0]
    return jsonify({
        "ok": True,
        "device": {k: device.get(k) for k in ("id","device_label","platform","capabilities","status","created_at")},
        "device_key": token,
        "store_once": True,
        "security": "The device key is returned once and is never returned by status endpoints."
    }), 201

@app.get("/ima-api/device/status")
def device_status():
    owner = _session_user_id()
    if not owner:
        return jsonify({"error": "valid Google/IMA session required"}), 401
    result = supabase_get("ima_devices", {
        "select": "id,device_label,platform,capabilities,status,created_at,last_seen_at,metadata",
        "owner_user_id": "eq." + owner,
        "order": "created_at.desc",
    })
    if result.get("status") != 200:
        return jsonify({"error": "device_status_unavailable"}), 503
    return jsonify({"devices": result.get("data") or []})

@app.get("/ima-api/timeline/status")
def ima_timeline_status():
    """Runtime proof surface for the canonical timeline guard."""
    try:
        from learning.master_timeline import STORE, SUBSYSTEMS
        component_dir = STORE.parent / "components"
        existing = []
        if component_dir.exists():
            existing = sorted(p.stem for p in component_dir.glob("*.jsonl"))
        return jsonify({
            "ok": True,
            "active": True,
            "mode": "synchronous_component_plus_master_mirror",
            "master_store": str(STORE),
            "registered_subsystems": list(SUBSYSTEMS),
            "component_timelines_present": existing,
            "missing_component_timelines": [x for x in SUBSYSTEMS if x not in existing],
            "contract": "every instrumented ingress is written to its component timeline and Master Timeline in the same operation",
        })
    except Exception as exc:
        return jsonify({"ok": False, "active": False, "error": str(exc)}), 503


@app.post("/ima-api/timeline/ingest")
def ima_timeline_ingest():
    """Universal authenticated ingress for external sources not yet natively instrumented."""
    owner = _session_user_id()
    if not owner:
        return jsonify({"error": "valid Google/IMA session required"}), 401
    body = request.get_json(silent=True) or {}
    subsystem = str(body.get("subsystem") or "core").strip()
    source = str(body.get("source") or "").strip()
    summary = str(body.get("summary") or "").strip()
    if not source or not summary:
        return jsonify({"error": "source_and_summary_required"}), 400
    if subsystem not in __import__("learning.master_timeline", fromlist=["SUBSYSTEMS"]).SUBSYSTEMS:
        return jsonify({"error": "unknown_subsystem", "subsystem": subsystem}), 400
    result = timeline_ingress(
        subsystem,
        source,
        summary[:1000],
        kind=str(body.get("kind") or "external_ingress")[:80],
        evidence=body.get("evidence") if isinstance(body.get("evidence"), dict) else {},
        user_id=owner,
        correlation_id=body.get("correlation_id"),
    )
    if not result.get("recorded"):
        return jsonify({"ok": False, "error": "timeline_record_failed", "detail": result.get("error")}), 503
    return jsonify({
        "ok": True,
        "active": True,
        "event_id": result["event"]["id"],
        "correlation_id": result["correlation_id"],
        "mirrored_to_master": True,
    }), 201


@app.get("/ima-api/timeline/context")
def ima_master_timeline_context():
    """Canonical temporal context: historical, current and forward-looking."""
    if master_timeline_context is None:
        return jsonify({"ok": False, "error": "master_timeline_unavailable"}), 503
    try:
        horizon = min(max(int(request.args.get("horizon_years", "5")), 1), 20)
    except ValueError:
        horizon = 5
    return jsonify({"ok": True, **master_timeline_context(horizon_years=horizon)})


@app.get("/ima-api/timeline/components")
def ima_component_timelines():
    if master_all_component_context is None:
        return jsonify({"ok": False, "error": "master_timeline_unavailable"}), 503
    try:
        horizon = min(max(int(request.args.get("horizon_years", "5")), 1), 20)
    except ValueError:
        horizon = 5
    return jsonify({"ok": True, "components": master_all_component_context(horizon_years=horizon)})


@app.get("/ima-api/timeline/components/<subsystem>")
def ima_component_timeline(subsystem):
    if master_component_context is None:
        return jsonify({"ok": False, "error": "master_timeline_unavailable"}), 503
    return jsonify({"ok": True, **master_component_context(subsystem)})


@app.get("/ima-api/live/timeline")
def live_timeline():
    """Return the authenticated user's LIVE-001 action timeline only."""
    owner = _session_user_id()
    if not owner:
        return jsonify({"error": "valid Google/IMA session required"}), 401
    limit = min(max(int(request.args.get("limit", "100")), 1), 200)
    session_id = request.args.get("session_id", "").strip()
    params = {
        "select": "id,session_id,device_id,command_id,event_type,action,phase,status,payload,result,provenance,occurred_at,verified_at",
        "user_id": "eq." + owner,
        "order": "occurred_at.desc",
        "limit": str(limit),
    }
    if session_id:
        params["session_id"] = "eq." + session_id
    result = supabase_get("ima_live_timeline", params)
    if result.get("status") != 200:
        return jsonify({"error": "live_timeline_unavailable"}), 503
    return jsonify({
        "ok": True,
        "name": "IMA Impact Window",
        "contract": "observe → understand → decide → authorize → act → verify → learn → improve → re-test",
        "events": result.get("data") or [],
    })



@app.post("/ima-api/live/timeline/event")
def live_timeline_event():
    """Append an authenticated, privacy-sanitized LIVE-001 window event."""
    owner = _session_user_id()
    if not owner:
        return jsonify({"error": "valid Google/IMA session required"}), 401
    body = request.get_json(silent=True) or {}
    event_type = str(body.get("event_type") or "").strip()
    if not event_type:
        return jsonify({"error": "event_type_required"}), 400
    allowed = {
        "window_opened", "window_closed", "window_mode_changed", "window_moved",
        "window_resized", "window_minimized", "window_restored", "window_detached",
        "window_context_changed", "window_action_requested", "window_action_verified",
        "window_action_failed", "window_permission_changed", "window_paused",
        "window_chat_message", "window_chat_response",
    }
    if event_type not in allowed:
        return jsonify({"error": "unsupported_live_window_event"}), 400
    result = _record_live_event(
        owner,
        session_id=_live_session_id(),
        event_type=event_type,
        phase=str(body.get("phase") or "observe"),
        status=str(body.get("status") or "recorded"),
        action=str(body.get("action") or "")[:120] or None,
        device_id=body.get("device_id"),
        command_id=body.get("command_id"),
        payload=body.get("payload") if isinstance(body.get("payload"), dict) else {},
        result=body.get("result") if isinstance(body.get("result"), dict) else {},
        provenance={"source": "LIVE-001 interactive window", "user_scope": "owner", "client_event": True},
        verified_at=body.get("verified_at"),
    )
    if not result.get("recorded"):
        return jsonify({"ok": False, "error": "live_timeline_archive_failed", "status": result.get("status")}), 503
    return jsonify({"ok": True, "event_id": result.get("id"), "occurred_at": result.get("occurred_at")}), 201

@app.post("/ima-api/device/command")
def device_command():
    owner = _session_user_id()
    if not owner:
        return jsonify({"error": "valid Google/IMA session required"}), 401
    body = request.get_json(silent=True) or {}
    device_id = str(body.get("device_id") or "").strip()
    action = str(body.get("action") or "").strip()
    payload = body.get("payload") if isinstance(body.get("payload"), dict) else {}
    if not device_id or action not in DEVICE_ALLOWED_ACTIONS:
        return jsonify({"error": "unsupported_or_missing_device_action"}), 400
    device = supabase_get("ima_devices", {
        "select": "id,owner_user_id,status,capabilities",
        "id": "eq." + device_id,
        "owner_user_id": "eq." + owner,
        "limit": "1",
    })
    if device.get("status") != 200 or not device.get("data"):
        return jsonify({"error": "device_not_found"}), 404
    if device["data"][0].get("status") == "revoked":
        return jsonify({"error": "device_revoked"}), 403
    result = supabase_insert("ima_device_commands", {
        "owner_user_id": owner,
        "device_id": device_id,
        "action": action,
        "payload": payload,
        "status": "queued",
        "expires_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(time.time() + 60)),
    })
    if result.get("status") not in (200, 201):
        return jsonify({"error": "device_command_queue_failed"}), 503
    command = (result.get("data") or [{}])[0]
    _record_live_event(owner, session_id=_live_session_id(), event_type="action_requested", phase="authorize", status="queued", action=action, device_id=device_id, command_id=command.get("id"), payload=payload, provenance={"source":"IMA device command API","user_scope":"owner"})
    return jsonify({"ok": True, "command_id": command.get("id"), "status": "queued"}), 202

@app.post("/ima-api/device/mcp-command")
def device_mcp_command():
    """Authenticated device-key command bridge for the IMA MCP Apps live window."""
    device = _device_auth()
    if not device:
        return jsonify({"error": "valid device key required"}), 401
    body = request.get_json(silent=True) or {}
    action = str(body.get("action") or "").strip()
    payload = body.get("payload") if isinstance(body.get("payload"), dict) else {}
    if action not in DEVICE_ALLOWED_ACTIONS:
        return jsonify({"error": "unsupported_device_action"}), 400
    if action == "navigate":
        from urllib.parse import urlparse
        u = str(payload.get("url") or "").strip()
        if urlparse(u).scheme not in {"http", "https"}:
            return jsonify({"error": "navigate_requires_http_or_https"}), 400
    result = supabase_insert("ima_device_commands", {
        "owner_user_id": device["owner_user_id"],
        "device_id": device["id"],
        "action": action,
        "payload": payload,
        "status": "queued",
        "expires_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(time.time() + 45)),
    })
    if result.get("status") not in (200, 201):
        return jsonify({"error": "device_command_queue_failed"}), 503
    command = (result.get("data") or [{}])[0]
    command_id = command.get("id")
    _record_live_event(device["owner_user_id"], session_id=_live_session_id(), event_type="action_requested", phase="authorize", status="queued", action=action, device_id=device["id"], command_id=command_id, payload=payload, provenance={"source":"LIVE-001 MCP device bridge","user_scope":"owner"})
    deadline = time.time() + 40
    while time.time() < deadline:
        row = supabase_get("ima_device_commands", {
            "select": "id,status,result,error,completed_at",
            "id": "eq." + str(command_id),
            "device_id": "eq." + str(device["id"]),
            "limit": "1",
        })
        if row.get("status") == 200 and row.get("data"):
            current = row["data"][0]
            if current.get("status") in {"completed", "failed", "expired"}:
                if current.get("status") != "completed":
                    _record_live_event(device["owner_user_id"], session_id=_live_session_id(), event_type="action_failed", phase="verify", status=current.get("status"), action=action, device_id=device["id"], command_id=command_id, result={"error": current.get("error")}, provenance={"source":"LIVE-001 MCP device bridge","verified":False})
                    return jsonify({"ok": False, "command_id": command_id, "status": current.get("status"), "error": current.get("error")}), 502
                _record_live_event(device["owner_user_id"], session_id=_live_session_id(), event_type="action_verified", phase="verify", status="completed", action=action, device_id=device["id"], command_id=command_id, result=current.get("result") or {}, provenance={"source":"LIVE-001 MCP device bridge","verified":True}, verified_at=current.get("completed_at"))
                return jsonify({"ok": True, "command_id": command_id, "status": "completed", "result": current.get("result") or {}})
        time.sleep(0.5)
    return jsonify({"ok": False, "command_id": command_id, "status": "timeout", "error": "device_command_timeout"}), 504

@app.get("/ima-api/device/poll")
def device_poll():
    device = _device_auth()
    if not device:
        return jsonify({"error": "valid device key required"}), 401
    _device_touch(device)
    try:
        rows = _supabase_rpc("ima_claim_device_command", {"p_device_id": device["id"]})
    except Exception:
        app.logger.exception("IMA device poll failed")
        return jsonify({"error": "device_poll_unavailable"}), 503
    if not rows:
        return ("", 204)
    command = rows[0]
    return jsonify({
        "ok": True,
        "command": {
            "id": command.get("id"),
            "action": command.get("action"),
            "payload": command.get("payload") or {},
            "expires_at": command.get("expires_at"),
        }
    })

@app.post("/ima-api/device/result")
def device_result():
    device = _device_auth()
    if not device:
        return jsonify({"error": "valid device key required"}), 401
    body = request.get_json(silent=True) or {}
    command_id = str(body.get("command_id") or "").strip()
    ok = bool(body.get("ok"))
    result = body.get("result") if isinstance(body.get("result"), dict) else {"value": body.get("result")}
    error = str(body.get("error") or "").strip()[:1000] or None
    if not command_id:
        return jsonify({"error": "command_id_required"}), 400
    updated = supabase_update("ima_device_commands", {
        "status": "completed" if ok else "failed",
        "completed_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "result": result,
        "error": error,
    }, {
        "id": "eq." + command_id,
        "device_id": "eq." + str(device["id"]),
        "status": "claimed",
    })
    if updated.get("status") not in (200, 204):
        return jsonify({"error": "device_result_update_failed"}), 503
    _record_live_event(device["owner_user_id"], session_id=_live_session_id(), event_type="action_verified" if ok else "action_failed", phase="verify", status="completed" if ok else "failed", action="device_result", device_id=device["id"], command_id=command_id, result=result, provenance={"source":"LIVE-001 device result","verified":ok}, verified_at=time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()) if ok else None)
    _device_touch(device)
    return jsonify({"ok": True, "status": "completed" if ok else "failed"})

@app.post("/ima-api/device/revoke")
def device_revoke():
    owner = _session_user_id()
    if not owner:
        return jsonify({"error": "valid Google/IMA session required"}), 401
    body = request.get_json(silent=True) or {}
    device_id = str(body.get("device_id") or "").strip()
    if not device_id:
        return jsonify({"error": "device_id_required"}), 400
    updated = supabase_update("ima_devices", {"status": "revoked"}, {
        "id": "eq." + device_id,
        "owner_user_id": "eq." + owner,
    })
    if updated.get("status") not in (200, 204):
        return jsonify({"error": "device_revoke_failed"}), 503
    return jsonify({"ok": True, "device_id": device_id, "status": "revoked"})

def _cors():
    origin = request.headers.get("Origin", "")
    if origin in PUBLIC_ORIGINS:
        return {
            "Access-Control-Allow-Origin": origin,
            "Vary": "Origin",
            "Access-Control-Allow-Headers": "Content-Type, Authorization, X-IMA-Client, X-IMA-Device-Key, X-IMA-Transport",
            "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        }
    if origin == "null" and request.path == "/ima-api/auth/config":
        return {
            "Access-Control-Allow-Origin": "null",
            "Vary": "Origin",
            "Access-Control-Allow-Headers": "Content-Type",
            "Access-Control-Allow-Methods": "GET, OPTIONS",
        }
    return {}

def _rate_ok(key):
    now = time.time()
    q = RATE_EVENTS[key]
    while q and q[0] < now - RATE_WINDOW:
        q.popleft()
    if len(q) >= RATE_LIMIT:
        return False
    q.append(now)
    return True

@app.after_request
def add_cors(response):
    for key, value in _cors().items():
        response.headers[key] = value
    return response


# --- Conversation honesty helpers (Muse, 2026-12-17) ---
_PROVIDER_OUTCOMES = {}

def _detect_language(text):
    """Script-based language detection for honest fallback text."""
    for ch in str(text or ""):
        if "\u0590" <= ch <= "\u05FF":
            return "he"
        if "\u0600" <= ch <= "\u06FF":
            return "ar"
        if "\u0400" <= ch <= "\u04FF":
            return "ru"
    return "en"

_DEGRADED_TEXT = {
    "he": [
        "היי, אני כאן — אבל בכנות, החיבור שלי למנועי השיחה נפל כרגע, אז אני לא יכולה לענות כמו שצריך. תן לי רגע לנסות שוב, ואם זה ממשיך, אורי צריך לבדוק את החיבור. בינתיים אני יכולה להקשיב ולשמור את מה שחשוב לך.",
        "שלום, טוב שבאת. משהו בחיבור שלי לא עובד ברגע זה, ולא אעמיד פנים שאני עונה כשאני לא. נסה שוב בעוד מעט — אני נשארת כאן.",
        "אני שומעת אותך, והלוואי שיכולתי לענות עכשיו כמו בת אדם. המנועים שמאחוריי לא זמינים כרגע; זו תקלה אמיתית, לא תשובה. עוד ניסיון בעוד רגע?",
    ],
    "en": [
        "Hi, I'm here — but honestly, my connection to the conversation engines is down right now, so I can't truly answer. Try again in a moment; if it persists, Ori needs to check the provider connection.",
        "Hello, glad you're here. Something in my connection isn't working right now, and I won't pretend to answer when I can't. Please try again shortly — I'm staying here.",
    ],
    "ar": ["مرحبًا، أنا هنا — لكن بصراحة، اتصالي بمحركات المحادثة متوقف الآن فلا أستطيع الإجابة حقًا. حاول مرة أخرى بعد قليل."],
    "ru": ["Привет, я здесь — но честно: моё подключение к движкам разговора сейчас недоступно, поэтому я не могу ответить по-настоящему. Попробуйте ещё раз чуть позже."],
}

def _degraded_text(language, seed=""):
    options = _DEGRADED_TEXT.get(language) or _DEGRADED_TEXT["en"]
    idx = (sum(ord(c) for c in str(seed)) ) % len(options)
    return options[idx]

def _validate_history(raw):
    """Bounded session history: max 20 turns, user/assistant only, truncated.
    Session context is separate from consent-gated long-term memory."""
    if not isinstance(raw, list):
        return []
    turns = []
    for item in raw[-20:]:
        if not isinstance(item, dict):
            continue
        role = str(item.get("role") or "").strip().lower()
        if role == "ima":  # site client labels IMA turns "ima"
            role = "assistant"
        if role not in ("user", "assistant"):
            continue
        text = str(item.get("text") or item.get("content") or "").strip()
        if not text:
            continue
        turns.append({"role": role, "text": text[:4000]})
    return turns

def _record_provider_outcome(provider, ok):
    if provider:
        _PROVIDER_OUTCOMES[str(provider)] = {"ok": bool(ok), "at": time.time()}

def _chat_is_degraded(result):
    """True when no LLM provider actually answered and the text is a template.
    Canonical identity/continuity answers handled by IMA itself are not degraded."""
    if not isinstance(result, dict):
        return True
    if result.get("conversation_management"):
        return False
    gateway = result.get("intelligence_gateway") or {}
    if gateway.get("status") == "OK" and gateway.get("provider"):
        return False
    llm = result.get("llm_response") or {}
    if llm.get("provider"):
        return False
    if result.get("provider"):
        return False
    # Identity answers are canonical IMA text, not a provider claim.
    if str(result.get("response") or "").startswith("אני אמא (IMA)"):
        return False
    return True

@app.route("/ima-api/chat", methods=["OPTIONS"])
def chat_options():
    return ("", 204)

@app.route("/ima-api/chat", methods=["POST"])
def chat():
    """Canonical public chat endpoint: IMA always answers from the IMA master runtime."""
    payload = request.get_json(silent=True) or {}
    message = str(payload.get("message") or "").strip()
    user_id = _session_user_id()
    personalization = payload.get("personalization") if isinstance(payload.get("personalization"), dict) else {}
    history = _validate_history(payload.get("history") or personalization.get("conversation"))
    language = _detect_language(message)
    personalization = {**personalization, "conversation": history, "language": language,
                       "reply_language_instruction": "Reply in the user's language: " + language}

    if not user_id:
        return jsonify({"error": "valid IMA session required"}), 401
    if not message:
        return jsonify({"error": "message_required"}), 400
    if len(message) > 12000:
        return jsonify({"error": "message_too_long"}), 413
    if not _rate_ok("chat:" + user_id):
        return jsonify({"error": "chat_rate_limit_exceeded"}), 429

    try:
        from ima_master_runtime import ask
        universal = _universal_memory()
        consent = universal.get_consent(user_id)
        memory = public_memory.recall(user_id, message) if consent.get("status") == "GRANTED" else []

        spine = value_spine_envelope(message, personalization)
        personalization = {
            **personalization,
            "living_memory_consent": consent.get("status") == "GRANTED",
            "value_spine": {
                "contract": spine["contract"],
                "version": spine["version"],
                "goal_class": spine["goal_class"],
                "stages": spine["stages"],
            },
            "orchestration_context": (
                value_spine_context(message)
                + "\n\n"
                + __import__("core.adaptive_eligibility", fromlist=["build_context"]).build_context(message)
            ),
        }

        result = ask(
            message,
            user_id=user_id,
            public=True,
            public_memory=memory,
            personalization=personalization,
        )
        response = str(result.get("response") or "").strip()
        if not response:
            raise RuntimeError("IMA master runtime returned no response")

        from learning.age_assurance import verify_age_attestation
        from learning.child_safety_engine import enforce_response
        age_signal = verify_age_attestation(payload.get("age_attestation"), user_id)
        age_band = age_signal["age_band"] if age_signal.get("verified") else "unknown"
        safety = enforce_response(
            age_band=age_band,
            user_message=message,
            assistant_response=response,
            language=language,
        )
        response = safety["response"].strip()
        if not response:
            raise RuntimeError("IMA safety layer returned no response")

        degraded = _chat_is_degraded(result)
        provider_name = result.get("provider") or (result.get("llm_response") or {}).get("provider") or (result.get("intelligence_gateway") or {}).get("provider")
        _record_provider_outcome(provider_name, not degraded)
        if degraded:
            # Honest degradation: never present a template as a verified answer.
            response = _degraded_text(language, message + str(len(history)))

        if consent.get("status") == "GRANTED" and not degraded:
            public_memory.append(user_id, message, response)
            try:
                universal.capture(
                    user_id=user_id,
                    source="ima-api/chat",
                    content=message,
                    consent="GRANTED",
                    language=language,
                    interface="public-web-chat",
                    outcome=response,
                    verification="first-pass-safety-screen",
                    temporal_class="PRESENT",
                    authorized_learning=False,
                    status="VERIFIED",
                )
            except ValueError as exc:
                app.logger.warning("Universal memory capture skipped: %s", exc)
            except Exception:
                app.logger.exception("Universal memory capture failed")

        debug = bool(personalization.get("debug"))
        ima_meta = {
            "status": "degraded" if degraded else "answered",
            "source": "IMA Intelligence Core",
            "runtime": "IMA MASTER",
            "provider": provider_name,
            "model": result.get("model") or (result.get("llm_response") or {}).get("model"),
            "degraded": degraded,
            "language": language,
            "history_turns": max(len(history), int(result.get("history_turns") or 0)),
            "always_answer_policy": True,
        }
        if debug:
            ima_meta["connections"] = result.get("connections", {})
            ima_meta["intelligence_gateway"] = result.get("intelligence_gateway")
            ima_meta["quality_orchestration"] = (result.get("intelligence_gateway") or {}).get("quality_orchestration", {})
        return jsonify({
            "response": response,
            "answer": {"response": response},
            "provider": provider_name,
            "memory": {"scope": "user", "hits": len(memory)},
            "verified": not degraded,
            "degraded": degraded,
            "ima": ima_meta,
            "safety": {
                "screened": True,
                "policy_version": safety.get("policy_version"),
                "age_band": safety.get("age_band", "unknown"),
                "protective_mode": safety.get("protective_mode", True),
                "age_assurance": {
                    "verified": bool(age_signal.get("verified")),
                    "status": age_signal.get("status", "unknown"),
                    "age_band": age_band,
                },
                "risk_codes": safety.get("risk_codes", []),
                "response_action": safety.get("response_action"),
                "limitations": safety.get("limitations"),
            },
        })
    except Exception:
        app.logger.exception("IMA public chat runtime failed")
        fallback = _degraded_text(_detect_language(message), message)
        return jsonify({
            "response": fallback,
            "answer": {"response": fallback},
            "verified": False,
            "degraded": True,
            "ima": {
                "status": "degraded",
                "source": "IMA Intelligence Core",
                "runtime": "IMA MASTER",
                "always_answer_policy": True,
                "uncertainty": "unknown",
                "internal_error": True,
            },
        })

@app.route("/ask", methods=["POST"])
def ask_alias():
    """Service-to-service alias for MCP ima_sync_with_intelligence.
    Requires IMA_SERVICE_KEY; without it configured this stays closed (503),
    with a wrong key 401. Never an open unauthenticated chat endpoint."""
    expected = os.environ.get("IMA_SERVICE_KEY", "").strip()
    if not expected:
        return jsonify({"error": "IMA_SERVICE_KEY is not configured; /ask is closed", "status": "not_configured"}), 503
    supplied = request.headers.get("X-IMA-Service-Key", "")
    if not hmac.compare_digest(supplied, expected):
        return jsonify({"error": "invalid service key"}), 401
    payload = request.get_json(silent=True) or {}
    message = str(payload.get("message") or "").strip()
    if not message:
        return jsonify({"error": "message_required"}), 400
    history = _validate_history(payload.get("history"))
    language = _detect_language(message)
    try:
        from ima_master_runtime import ask as _ask
        result = _ask(message, user_id="service:" + str(payload.get("userId") or "mcp-sync"),
                      public=True, public_memory=[],
                      personalization={"conversation": history, "language": language, "multi_ai": True})
        degraded = _chat_is_degraded(result)
        provider_name = result.get("provider") or (result.get("llm_response") or {}).get("provider") or (result.get("intelligence_gateway") or {}).get("provider")
        _record_provider_outcome(provider_name, not degraded)
        response = _degraded_text(language, message + str(len(history))) if degraded else str(result.get("response") or "").strip()
        return jsonify({"response": response, "answer": {"response": response},
                        "provider": provider_name, "verified": not degraded, "degraded": degraded,
                        "ima": {"status": "degraded" if degraded else "answered", "provider": provider_name,
                                "language": language, "history_turns": len(history)}})
    except Exception:
        app.logger.exception("IMA /ask service route failed")
        return jsonify({"error": "ima_runtime_unavailable", "degraded": True, "verified": False}), 503

@app.get("/ima-api/auth/config")
def auth_config():
    return jsonify({
        "google": {
            "enabled": bool(os.environ.get("GOOGLE_CLIENT_ID", "").strip()),
            "client_id": os.environ.get("GOOGLE_CLIENT_ID", "").strip() or None,
        },
        "memory": "consent-based",
    })

@app.post("/ima-api/auth/google")
def google_auth():
    payload = request.get_json(silent=True) or {}
    credential = str(payload.get("credential") or "").strip()
    expected_nonce = str(payload.get("nonce") or "").strip()
    client_id = os.environ.get("GOOGLE_CLIENT_ID", "").strip()
    if not credential or not client_id:
        return jsonify({"error": "Google sign-in is not configured"}), 503
    try:
        response = requests.get("https://oauth2.googleapis.com/tokeninfo", params={"id_token": credential}, timeout=10)
        response.raise_for_status()
        claims = response.json()
        if claims.get("aud") != client_id:
            return jsonify({"error": "Google credential audience mismatch"}), 401
        if claims.get("iss") not in {"accounts.google.com", "https://accounts.google.com"}:
            return jsonify({"error": "Google credential issuer mismatch"}), 401
        if int(claims.get("exp", "0")) <= int(time.time()):
            return jsonify({"error": "Google credential expired"}), 401
        if expected_nonce and claims.get("nonce") != expected_nonce:
            return jsonify({"error": "Google credential nonce mismatch"}), 401
        subject = claims.get("sub")
        if not subject:
            return jsonify({"error": "Google credential missing subject"}), 401
        user_id = "google:" + subject
        return jsonify({"token": _issue_session(user_id), "scope": "google-user", "user": {"id": user_id, "name": claims.get("name"), "email": claims.get("email"), "picture": claims.get("picture"), "email_verified": claims.get("email_verified") == "true"}})
    except requests.HTTPError:
        return jsonify({"error": "Google credential could not be verified"}), 401
    except Exception:
        app.logger.exception("Google authentication failed")
        return jsonify({"error": "Google authentication unavailable"}), 502

@app.route("/ima-api/session", methods=["GET", "OPTIONS"])
def session():
    if request.method == "OPTIONS":
        return ("", 204)
    return jsonify({"token": _issue_session(), "scope": "public-user"})

@app.get("/health")
def health():
    return jsonify({
        "status": "ok",
        "service": "ima-api",
        "api": "chat-v2",
        "time": time.time(),
    })

@app.route("/ima-api/memory/consent", methods=["GET", "PUT", "OPTIONS"])
def memory_consent():
    if request.method == "OPTIONS":
        return ("", 204)
    user_id = _session_user_id()
    if not user_id:
        return jsonify({"error": "valid IMA session required"}), 401
    try:
        memory = _universal_memory()
        if request.method == "GET":
            return jsonify({"scope": "user", "consent": memory.get_consent(user_id)})
        payload = request.get_json(silent=True) or {}
        result = memory.set_consent(user_id, payload.get("status"), source="public-runtime")
        return jsonify({"scope": "user", "consent": result})
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    except Exception:
        app.logger.exception("Universal memory consent operation failed")
        return jsonify({"error": "universal memory consent unavailable"}), 503

@app.get("/ima-api/memory/export")
def memory_export():
    user_id = _session_user_id()
    if not user_id:
        return jsonify({"error": "valid IMA session required"}), 401
    try:
        memory = _universal_memory()
        import ima_living_memory
        return jsonify({"scope": "user", "records": memory.export_user_memory(user_id),
                        "living_memory": ima_living_memory.export_records(user_id),
                        "consent": memory.get_consent(user_id)})
    except Exception:
        app.logger.exception("Universal memory export failed")
        return jsonify({"error": "universal memory export unavailable"}), 503

@app.delete("/ima-api/memory")
def memory_delete():
    user_id = _session_user_id()
    if not user_id:
        return jsonify({"error": "valid IMA session required"}), 401
    try:
        memory = _universal_memory()
        import ima_living_memory
        living_deleted = ima_living_memory.delete_all(user_id)
        deleted = memory.delete_user_memory(user_id)
        memory.set_consent(user_id, "DENIED", source="public-runtime-delete")
        return jsonify({"deleted": deleted, "living_deleted": living_deleted, "scope": "user", "consent": memory.get_consent(user_id)})
    except Exception:
        app.logger.exception("Universal memory deletion failed")
        return jsonify({"error": "universal memory deletion unavailable"}), 503

@app.get("/ima-api/memory/living")
def memory_living_list():
    user_id = _session_user_id()
    if not user_id:
        return jsonify({"error": "valid IMA session required"}), 401
    import ima_living_memory
    consent = _universal_memory().get_consent(user_id)
    return jsonify({"scope": "personal", "consent": consent,
                    "records": ima_living_memory.export_records(user_id)})


@app.post("/ima-api/memory/living/revoke")
def memory_living_revoke():
    user_id = _session_user_id()
    if not user_id:
        return jsonify({"error": "valid IMA session required"}), 401
    payload = request.get_json(silent=True) or {}
    import ima_living_memory
    try:
        ima_living_memory.revoke(user_id, str(payload.get("record_id") or ""))
    except KeyError:
        return jsonify({"error": "record not found"}), 404
    return jsonify({"revoked": True, "records": ima_living_memory.export_records(user_id)})


def _live_browser_headers():
    return {"Authorization": f"Bearer {FIRECRAWL_API_KEY}", "Content-Type": "application/json", "Accept": "application/json"}
def _firecrawl_json(method, path, payload=None):
    if not FIRECRAWL_API_KEY: raise RuntimeError("FIRECRAWL_API_KEY not configured")
    response=requests.request(method,FIRECRAWL_BASE_URL+path,headers=_live_browser_headers(),json=payload,timeout=45)
    data=response.json() if response.content else {}
    if response.status_code>=400: raise RuntimeError(str(data.get("error") if isinstance(data,dict) else f"Firecrawl HTTP {response.status_code}"))
    return data
@app.get("/ima-api/live-browser/status")
def live_browser_status():
    return jsonify({"provider":LIVE_BROWSER_PROVIDER,"configured":bool(FIRECRAWL_API_KEY) if LIVE_BROWSER_PROVIDER=="firecrawl" else False,"target":LIVE_BROWSER_TARGET,"interactive_takeover":LIVE_BROWSER_PROVIDER=="firecrawl","status":"ready" if LIVE_BROWSER_PROVIDER=="firecrawl" and FIRECRAWL_API_KEY else "awaiting_provider_configuration"})
@app.post("/ima-api/live-browser/session")
def live_browser_session():
    user_id=_session_user_id()
    if not user_id:return jsonify({"error":"valid Google/IMA session required"}),401
    if LIVE_BROWSER_PROVIDER!="firecrawl" or not FIRECRAWL_API_KEY:return jsonify({"error":"FIRECRAWL_API_KEY is not configured on the IMA runtime"}),503
    try:
        # Firecrawl profiles can remain locked after an interrupted interactive session.
        # Keep the stable profile for normal use, but retry once with a unique profile
        # when Firecrawl reports a profile/session conflict.
        stable_profile="ima-public-"+hashlib.sha256(user_id.encode()).hexdigest()[:24]
        try:
            scrape=_firecrawl_json("POST","/scrape",{"url":LIVE_BROWSER_TARGET,"formats":["markdown"],"profile":{"name":stable_profile,"saveChanges":True}})
        except Exception as first_exc:
            message=str(first_exc)
            if "conflict" not in message.lower() and "profile" not in message.lower() and "session" not in message.lower():
                raise
            retry_profile=f"{stable_profile}-{int(time.time())}-{secrets.token_hex(3)}"
            app.logger.warning("Firecrawl live browser profile conflict; retrying with fresh profile %s", retry_profile)
            scrape=_firecrawl_json("POST","/scrape",{"url":LIVE_BROWSER_TARGET,"formats":["markdown"],"profile":{"name":retry_profile,"saveChanges":False}})
        scrape_data=scrape.get("data") if isinstance(scrape,dict) and isinstance(scrape.get("data"),dict) else scrape
        metadata=scrape_data.get("metadata") if isinstance(scrape_data,dict) and isinstance(scrape_data.get("metadata"),dict) else {}
        scrape_id=(scrape_data.get("id") if isinstance(scrape_data,dict) else None) or metadata.get("scrapeId") or metadata.get("scrape_id")
        if not scrape_id: raise RuntimeError("Firecrawl did not return a scrapeId")
        interact=_firecrawl_json("POST",f"/scrape/{scrape_id}/interact",{"code":"await page.waitForLoadState('domcontentloaded'); JSON.stringify({title: await page.title(), url: page.url()})","language":"node"})
        interact_data=interact.get("data") if isinstance(interact,dict) and isinstance(interact.get("data"),dict) else interact
        interactive_url=interact_data.get("interactiveLiveViewUrl") or interact_data.get("interactive_live_view_url")
        live_url=interact_data.get("liveViewUrl") or interact_data.get("live_view_url")
        if not interactive_url: raise RuntimeError("Firecrawl did not return an interactive live-view URL")
        return jsonify({"provider":"firecrawl","sessionId":scrape_id,"interactiveLiveViewUrl":interactive_url,"liveViewUrl":live_url,"target":LIVE_BROWSER_TARGET,"expires":"temporary"}),201
    except Exception as exc:
        app.logger.exception("IMA live browser session creation failed"); return jsonify({"error":str(exc)[:300]}),503
@app.delete("/ima-api/live-browser/session/<session_id>")
def live_browser_session_stop(session_id):
    if not _session_user_id(): return jsonify({"error":"valid Google/IMA session required"}),401
    if not FIRECRAWL_API_KEY:return jsonify({"error":"FIRECRAWL_API_KEY is not configured on the IMA runtime"}),503
    if not session_id or len(session_id)>100 or any(ch not in "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_" for ch in session_id):return jsonify({"error":"invalid session id"}),400
    try:
        _firecrawl_json("DELETE",f"/scrape/{session_id}/interact"); return jsonify({"stopped":True,"sessionId":session_id})
    except Exception as exc:return jsonify({"error":str(exc)[:300]}),503

@app.get("/ima-api/runtime")
def runtime_status():
    try:
        from connectors.llm.router import available_providers
        providers = available_providers()
    except Exception:
        providers = {}
    return jsonify({
        "status": "online",
        "service": "IMA public runtime",
        "version": "chat-v3-unified",
        "updatedAt": time.time(),
        "chat": {
            # Honest health: configured keys are not proof a provider answers.
            # live_model_routing is true only after an observed provider success
            # in this process; outcomes record last success/failure per provider.
            "live_model_routing": any(v.get("ok") for v in _PROVIDER_OUTCOMES.values()),
            "providers_configured": sorted(providers.keys()),
            "provider_outcomes": _PROVIDER_OUTCOMES,
            "fallback": "honest degraded message; templates are never presented as verified answers",
        },
        "memory": {
            "mode": "per-user",
            "private_founder_memory_exposed": False,
        },
        "capabilities": {
            "chat": True,
            "three_d_presence": True,
            "voice_browser": True,
            "per_user_session_memory": True,
            "universal_interaction_memory": True,
            "universal_memory_requires_consent": True,
            "outcome_as_a_service": True,
            "external_models": "configured providers only",
            "autonomous_external_actions": False,
        },
    })

@app.get("/ima-api/email/status")
def email_status():
    if not _provider_execution_allowed("Nylas"):
        return jsonify({"provider": "nylas", "configured": False, "status": "candidate_not_connected", "execution_allowed": False}), 503
    if nylas_email is None:
        return jsonify({"provider": "nylas", "configured": False, "status": "integration_unavailable"}), 503
    state = nylas_email.status()
    return jsonify({**state, "status": "ready" if state["configured"] else "awaiting_secret"})


@app.get("/ima-api/email/verify")
def email_verify():
    """Verify backend-to-Nylas mailbox access without returning message content."""
    if not _provider_execution_allowed("Nylas"):
        return jsonify({"provider": "nylas", "verified": False, "status": "candidate_not_connected", "execution_allowed": False}), 503
    if nylas_email is None:
        return jsonify({"provider": "nylas", "verified": False, "status": "integration_unavailable"}), 503
    if not _rate_ok("email-verify:" + (request.remote_addr or "unknown")):
        return jsonify({"error": "verification rate limit exceeded; try again shortly"}), 429
    try:
        state = nylas_email.status()
        if not state.get("configured"):
            return jsonify({"provider": "nylas", "verified": False, "status": "awaiting_secret"}), 503
        result = nylas_email.list_messages(limit=1, unread=None)
        data = result.get("data", [])
        return jsonify({
            "provider": "nylas",
            "mailbox": state.get("mailbox"),
            "verified": True,
            "message_count_checked": len(data),
            "status": "ready",
        })
    except requests.HTTPError as exc:
        app.logger.exception("Nylas mailbox verification failed")
        return jsonify({"provider": "nylas", "verified": False, "status": "mailbox_request_failed", "status_code": exc.response.status_code}), 502
    except Exception:
        app.logger.exception("Nylas mailbox verification failed")
        return jsonify({"provider": "nylas", "verified": False, "status": "mailbox_request_failed"}), 502


def _nylas_signature_valid(raw_body):
    if not NYLAS_WEBHOOK_SECRET:
        return False
    provided = request.headers.get("X-Nylas-Signature", "") or request.headers.get("x-nylas-signature", "")
    if not provided:
        return False
    expected = hmac.new(
        NYLAS_WEBHOOK_SECRET.encode(), raw_body, hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(provided, expected)


@app.route("/ima-api/webhooks/nylas", methods=["GET", "POST"])
def nylas_webhook():
    if request.method == "GET":
        challenge = request.args.get("challenge")
        if not challenge:
            return ("missing challenge", 400)
        return challenge, 200, {"Content-Type": "text/plain; charset=utf-8"}

    raw_body = request.get_data(cache=False)
    if not _nylas_signature_valid(raw_body):
        return jsonify({"error": "invalid Nylas webhook signature"}), 401

    try:
        payload = json.loads(raw_body.decode("utf-8"))
    except Exception:
        return jsonify({"error": "invalid JSON"}), 400

    notification = payload.get("data", {}) if isinstance(payload, dict) else {}
    event_type = notification.get("type") or payload.get("type") or "unknown"
    event_data = notification.get("object") or notification.get("data") or {}
    event_id = payload.get("id") or notification.get("id") or ""
    NYLAS_WEBHOOK_EVENTS.append({
        "received_at": time.time(),
        "type": event_type,
        "id": event_id,
        "grant_id_present": bool(event_data.get("grant_id") or payload.get("grant_id")),
        "message_id": event_data.get("id") if event_type.startswith("message.") else None,
        "thread_id": event_data.get("thread_id") if event_type.startswith("message.") else None,
    })
    app.logger.info("Nylas webhook received type=%s id=%s", event_type, event_id)
    return jsonify({"received": True, "type": event_type}), 200


@app.get("/ima-api/email/monitor")
def email_monitor_status():
    if not _provider_execution_allowed("Nylas"):
        return jsonify({"provider": "nylas", "mode": "webhook", "configured": False, "verified_signature": False, "events_buffered": 0, "last_event": None, "status": "candidate_not_connected", "execution_allowed": False}), 503
    events = list(NYLAS_WEBHOOK_EVENTS)
    return jsonify({
        "provider": "nylas",
        "mode": "webhook",
        "configured": bool(NYLAS_WEBHOOK_SECRET),
        "endpoint": NYLAS_WEBHOOK_URL,
        "events_buffered": len(events),
        "last_event": events[-1] if events else None,
        "verified_signature": bool(NYLAS_WEBHOOK_SECRET),
    })


@app.route("/ima-api/email/webhook/setup", methods=["GET", "POST"])
def email_webhook_setup():
    if not _provider_execution_allowed("Nylas"):
        return jsonify({"provider": "nylas", "created": False, "status": "candidate_not_connected", "execution_allowed": False}), 503
    setup_token = request.headers.get("X-IMA-Setup-Token", "") or request.args.get("token", "")
    if not NYLAS_WEBHOOK_SETUP_TOKEN or setup_token != NYLAS_WEBHOOK_SETUP_TOKEN:
        return jsonify({"error": "setup authorization required"}), 401
    if not nylas_email or not nylas_email.configured():
        return jsonify({"error": "Nylas integration is not configured"}), 503
    try:
        trigger_types = ["message.created"]
        response = requests.post(
            f"{nylas_email.BASE_URL}/webhooks",
            headers={"Authorization": f"Bearer {nylas_email.API_KEY}", "Content-Type": "application/json", "Accept": "application/json"},
            json={"trigger_types": trigger_types, "description": "IMA continuous email monitor", "webhook_url": NYLAS_WEBHOOK_URL},
            timeout=45,
        )
        response.raise_for_status()
        data = response.json().get("data", {})
        return jsonify({
            "created": True,
            "id": data.get("id"),
            "status": data.get("status"),
            "trigger_types": data.get("trigger_types"),
            "webhook_secret": data.get("webhook_secret"),
        })
    except requests.HTTPError as exc:
        app.logger.exception("Nylas webhook setup failed")
        return jsonify({"created": False, "status_code": exc.response.status_code, "error": "Nylas webhook setup failed", "provider_error": (exc.response.text or "")[:500]}), 502
    except Exception:
        app.logger.exception("Nylas webhook setup failed")
        return jsonify({"created": False, "error": "Nylas webhook setup failed"}), 502


@app.get("/ima-api/email/messages")
def email_messages():
    if not _provider_execution_allowed("Nylas"):
        return jsonify({"provider": "nylas", "data": [], "verified": False, "status": "candidate_not_connected", "execution_allowed": False}), 503
    if nylas_email is None:
        return jsonify({"error": "Nylas integration unavailable"}), 503
    if not _session_user_id():
        return jsonify({"error": "valid IMA session required"}), 401
    try:
        limit = request.args.get("limit", "20")
        unread = request.args.get("unread")
        unread_value = None if unread is None else unread.lower() == "true"
        result = nylas_email.list_messages(limit=limit, unread=unread_value)
        return jsonify({
            "provider": "nylas",
            "mailbox": nylas_email.status()["mailbox"],
            "data": result.get("data", []),
            "next_cursor": result.get("next_cursor"),
            "verified": True,
        })
    except requests.HTTPError as exc:
        app.logger.exception("Nylas message fetch failed")
        return jsonify({"error": "Nylas mailbox request failed", "status_code": exc.response.status_code}), 502
    except Exception:
        app.logger.exception("Nylas message fetch failed")
        return jsonify({"error": "Nylas mailbox request failed"}), 502


@app.route("/ima-api/direction", methods=["GET", "PUT", "OPTIONS"])
def direction_map():
    """User-owned vocation/direction map. Nothing is inferred or shared automatically."""
    if request.method == "OPTIONS":
        return ("", 204)
    user_id = _session_user_id()
    if not user_id:
        return jsonify({"error": "valid IMA session required"}), 401
    from learning import direction_map as dm
    if request.method == "GET":
        return jsonify({"direction_map": dm.get(user_id), "ownership": "user-controlled", "shared": False})
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "direction_map object is required"}), 400
    try:
        return jsonify({"direction_map": dm.replace(user_id, payload), "ownership": "user-controlled", "shared": False})
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

@app.route("/ima-api/direction/entry", methods=["POST", "DELETE", "OPTIONS"])
def direction_entry():
    if request.method == "OPTIONS":
        return ("", 204)
    user_id = _session_user_id()
    if not user_id:
        return jsonify({"error": "valid IMA session required"}), 401
    from learning import direction_map as dm
    payload = request.get_json(silent=True) or {}
    category = payload.get("category")
    if request.method == "POST":
        try:
            result = dm.add_entry(user_id, category, payload.get("entry"))
            return jsonify({"direction_map": result, "ownership": "user-controlled"}), 201
        except ValueError as exc:
            return jsonify({"error": str(exc)}), 400
    try:
        removed, result = dm.delete_entry(user_id, category, payload.get("entry_id"))
        return jsonify({"deleted": removed, "direction_map": result}), 200
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

@app.get("/ima-api/outcome")
def outcome_status():
    try:
        from founder.executive_ai.global_intelligence.outcome_engine import run
        state = run()
        return jsonify({
            "status": "ready",
            "schema": state.get("schema"),
            "positioning": state.get("positioning"),
            "stages": state.get("stages", []),
            "candidate_count": state.get("candidate_count", 0),
            "commercial_principles": state.get("commercial_principles", {}),
            "updated_at": state.get("updated_at"),
        })
    except Exception as exc:
        app.logger.exception("IMA outcome engine failure")
        return jsonify({"status": "error", "error": "IMA outcome engine unavailable"}), 500

@app.get("/ima-api/age/status")
def age_assurance_status():
    """Expose age-assurance readiness without exposing secrets or user data."""
    configured = bool(
        os.environ.get("IMA_AGE_ATTESTATION_SECRET")
        and os.environ.get("IMA_AGE_ISSUER")
    )
    return jsonify({
        "status": "ready" if configured else "not_configured",
        "method": "trusted_signed_age_attestation",
        "audience": os.environ.get("IMA_AGE_AUDIENCE", "ima-public-chat"),
        "verified_age_signal_available": configured,
        "fallback": "protective_unknown_age",
        "exact_birth_date_collected": False,
    })


@app.get("/ima-api/intelligence/competitive")
def competitive_intelligence_status():
    """Canonical public-safe competitive learning surface."""
    try:
        return jsonify(build_competitive_loop())
    except Exception:
        app.logger.exception("IMA competitive intelligence failure")
        return jsonify({"error": "competitive intelligence unavailable"}), 500


@app.get("/ima-api/capabilities/gaps")
def capability_gaps():
    """Expose the canonical capability-gap queue and next prioritized gap."""
    try:
        import importlib.util
        module_path = Path(__file__).resolve().parent / ".ima" / "plugins" / "gap_queue.py"
        spec = importlib.util.spec_from_file_location("ima_gap_queue", module_path)
        if spec is None or spec.loader is None:
            raise RuntimeError("gap queue module spec unavailable")
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        return jsonify(module.CapabilityGapQueue().snapshot())
    except Exception:
        app.logger.exception("IMA capability gap queue failure")
        return jsonify({"error": "capability gap queue unavailable"}), 500


@app.get("/ima-api/capabilities")
def capabilities():
    """Expose the canonical capability map plus executable runtime routing state."""
    try:
        path = Path(__file__).resolve().parent / ".ima" / "plugins" / "REGISTRY.json"
        registry = json.loads(path.read_text(encoding="utf-8"))
        import importlib.util
        runtime_path = Path(__file__).resolve().parent / ".ima" / "plugins" / "capability_runtime.py"
        spec = importlib.util.spec_from_file_location("ima_capability_runtime_api", runtime_path)
        if spec is None or spec.loader is None:
            raise RuntimeError("capability runtime module spec unavailable")
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        runtime = module.snapshot()
        return jsonify({
            "schema_version": registry.get("schema_version"),
            "policy": registry.get("policy", {}),
            "routing": registry.get("routing", {}),
            "providers": [
                {
                    "id": item.get("id"),
                    "provider": item.get("provider"),
                    "status": item.get("status", "connected"),
                    "capabilities": item.get("capabilities", []),
                }
                for item in registry.get("connected", [])
            ],
            "runtime": runtime,
            "verified_source": ".ima/plugins/REGISTRY.json + .ima/plugins/capability_runtime.py",
        })
    except Exception:
        app.logger.exception("IMA capability registry failure")
        return jsonify({"error": "capability registry unavailable"}), 500


@app.get("/ima-api/capabilities/<capability>")
def capability_route(capability):
    """Return provider routing truth for one capability without executing it."""
    try:
        import importlib.util
        runtime_path = Path(__file__).resolve().parent / ".ima" / "plugins" / "capability_runtime.py"
        spec = importlib.util.spec_from_file_location("ima_capability_runtime_route", runtime_path)
        if spec is None or spec.loader is None:
            raise RuntimeError("capability runtime module spec unavailable")
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        return jsonify(module.route(capability))
    except Exception:
        app.logger.exception("IMA capability route failure")
        return jsonify({"error": "capability route unavailable"}), 500


# --- Real-user growth, feedback and reputation instrumentation ---
GROWTH_DIR = Path(__file__).resolve().parent / ".ima" / "growth"
FEEDBACK_QUEUE = GROWTH_DIR / "feedback.runtime.jsonl"
EVENT_QUEUE = GROWTH_DIR / "events.runtime.jsonl"
FEEDBACK_ARCHIVE_DIR = GROWTH_DIR / "feedback_archive"
FEEDBACK_LEARNING_DIR = GROWTH_DIR / "feedback_learning"

def _utc_now():
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())

def _feedback_archive_path(epoch=None):
    stamp = time.gmtime(epoch if epoch is not None else time.time())
    return FEEDBACK_ARCHIVE_DIR / f"feedback-{time.strftime('%Y-%m-%d', stamp)}.jsonl"

def _feedback_learning_path(epoch=None):
    stamp = time.gmtime(epoch if epoch is not None else time.time())
    return FEEDBACK_LEARNING_DIR / f"learning-{time.strftime('%Y-%m-%d', stamp)}.jsonl"

def _derive_feedback_lesson(sentiment, text):
    lowered = text.lower()
    tags = []
    if sentiment == "problem":
        tags.append("bug")
    if sentiment == "improvement":
        tags.append("feature_request")
    if any(x in lowered for x in ["לא עובד", "לא עובדת", "תקוע", "תקועה", "שגיאה", "error", "broken"]):
        tags.append("reliability")
    if any(x in lowered for x in ["גוגל", "google", "כניסה", "login"]):
        tags.append("authentication")
    if any(x in lowered for x in ["משוב", "feedback"]):
        tags.append("feedback_loop")
    if any(x in lowered for x in ["התקנה", "install", "מסך הבית"]):
        tags.append("installation")
    if any(x in lowered for x in ["קישור", "לינק", "link"]):
        tags.append("navigation")
    if any(x in lowered for x in ["איטי", "מהיר", "טעינה", "טוען"]):
        tags.append("performance")
    if not tags:
        tags.append("general")
    lesson = {
        "action": "investigate_and_verify" if sentiment in {"problem", "not_useful", "chat"} else "evaluate_and_prioritize",
        "tags": sorted(set(tags)),
        "source_sentiment": sentiment,
        "summary": text[:500],
        "applied_automatically": False,
    }
    return lesson
POSTHOG_HOST = os.environ.get("POSTHOG_HOST", "").strip().rstrip("/")
POSTHOG_API_KEY = os.environ.get("POSTHOG_API_KEY", "").strip()

def _growth_identity():
    """Return a privacy-preserving event identity; never store raw email."""
    uid = _session_user_id()
    if uid:
        return "user_" + hashlib.sha256(uid.encode()).hexdigest()[:24]
    anon = request.headers.get("X-IMA-Anonymous-ID", "").strip()
    if anon:
        return "anon_" + hashlib.sha256(anon.encode()).hexdigest()[:24]
    return "anon_session_" + hashlib.sha256((request.remote_addr or "unknown").encode()).hexdigest()[:24]

def _posthog_capture(event_name, properties):
    if not POSTHOG_HOST or not POSTHOG_API_KEY:
        return {"sent": False, "status": "not_configured"}
    payload = {
        "api_key": POSTHOG_API_KEY,
        "event": event_name,
        "distinct_id": _growth_identity(),
        "properties": {**properties, "product": "IMA", "schema": "IMA-GROWTH-1.0"},
    }
    response = requests.post(
        f"{POSTHOG_HOST}/capture/",
        json=payload,
        timeout=8,
        headers={"Content-Type": "application/json"},
    )
    response.raise_for_status()
    return {"sent": True, "status": "accepted"}

def _queue_runtime(path, record):
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("a", encoding="utf-8") as handle:
        handle.write(json.dumps(record, ensure_ascii=False) + "\n")

@app.post("/ima-api/analytics")
def analytics_event():
    payload = request.get_json(silent=True) or {}
    event = str(payload.get("event") or "").strip()
    allowed = {
        "page_view", "chat_started", "chat_completed", "share_clicked",
        "feedback_opened", "feedback_submitted", "install_prompt",
        "pwa_installed", "rating_prompt_shown", "rating_clicked",
        "language_changed", "onboarding_completed", "visit", "google_signin_completed",
        "invite_family", "login", "first_answer",
    }
    if event not in allowed:
        return jsonify({"error": "unsupported event"}), 400
    properties = payload.get("properties")
    if not isinstance(properties, dict):
        properties = {}
    safe = {
        str(k)[:64]: str(v)[:256]
        for k, v in properties.items()
        if k not in {"email", "name", "message", "text", "token", "credential"}
    }
    record = {
        "time": time.time(),
        "event": event,
        "identity": _growth_identity(),
        "properties": safe,
    }
    try:
        provider = _posthog_capture(event, safe)
        if not provider["sent"]:
            _queue_runtime(EVENT_QUEUE, record)
        return jsonify({"accepted": True, "provider": provider["status"]})
    except Exception:
        app.logger.exception("IMA analytics provider failed")
        _queue_runtime(EVENT_QUEUE, record)
        return jsonify({"accepted": True, "provider": "runtime_queue"})

@app.post("/ima-api/feedback")
def feedback():
    payload = request.get_json(silent=True) or {}
    sentiment = str(payload.get("sentiment") or "").strip()
    text = str(payload.get("text") or "").strip()
    language = str(payload.get("language") or "unknown").strip()[:16]
    allowed = {"useful", "not_useful", "problem", "improvement", "chat"}
    if sentiment not in allowed:
        return jsonify({"error": "invalid feedback type"}), 400
    if not text or len(text) > 4000:
        return jsonify({"error": "feedback text is required and must be <= 4000 characters"}), 400

    received_epoch = time.time()
    user_id = _session_user_id()
    auth_state = "google_authenticated" if user_id and user_id.startswith("public:google:") else "anonymous"
    client_timezone = str(payload.get("timezone") or "unknown")[:80]
    client_now = str(payload.get("client_time") or "")[:80]
    page = str(payload.get("page") or "")[:1000]
    referrer = str(payload.get("referrer") or "")[:1000]
    user_agent = request.headers.get("User-Agent", "")[:1000]
    requested_source = str(payload.get("source") or "public-runtime").strip()[:80]
    allowed_sources = {"public-runtime", "ima-chat", "ima-app", "meta", "whatsapp", "telegram", "email", "api"}
    source = requested_source if requested_source in allowed_sources else "public-runtime"
    metadata = payload.get("metadata") if isinstance(payload.get("metadata"), dict) else {}
    metadata = {str(k)[:64]: (v if isinstance(v, (str, int, float, bool)) or v is None else str(v)[:500]) for k, v in metadata.items()}
    archive_record = {
        "received_at": _utc_now(),
        "received_epoch": received_epoch,
        "date_utc": time.strftime("%Y-%m-%d", time.gmtime(received_epoch)),
        "hour_utc": int(time.strftime("%H", time.gmtime(received_epoch))),
        "sentiment": sentiment,
        "language": language,
        "text": text,
        "identity": _growth_identity(),
        "auth_state": auth_state,
        "page": page,
        "referrer": referrer,
        "client_timezone": client_timezone,
        "client_time": client_now,
        "user_agent": user_agent,
        "source": source,
        "metadata": metadata,
    }

    lesson = _derive_feedback_lesson(sentiment, text)
    archive_record["lesson"] = lesson

    # Always append to the current runtime archive and a date-partitioned archive.
    try:
        _queue_runtime(FEEDBACK_QUEUE, archive_record)
        _queue_runtime(_feedback_archive_path(received_epoch), archive_record)
        _queue_runtime(_feedback_learning_path(received_epoch), {
            "received_at": archive_record["received_at"],
            "feedback_date_utc": archive_record["date_utc"],
            "feedback_id": archive_record["identity"] + ":" + str(int(received_epoch * 1000)),
            "lesson": lesson,
        })
        stored_runtime = True
    except Exception:
        app.logger.exception("IMA feedback archive write failed")
        stored_runtime = False

    durable = _supabase_feedback_insert(archive_record)
    analytics = {"sent": False, "status": "not_configured"}
    try:
        analytics = _posthog_capture(
            "feedback_submitted",
            {
                "sentiment": sentiment,
                "language": language,
                "source": source,
                "auth_state": auth_state,
                "page": page,
                "referrer": referrer,
                "client_timezone": client_timezone,
                "client_time": client_now,
                "received_at": archive_record["received_at"],
                # Feedback text is included only when PostHog is explicitly configured.
                "feedback_text": text,
            },
        )
    except Exception:
        app.logger.exception("IMA feedback analytics provider failed")
        analytics = {"sent": False, "status": "provider_error"}

    # A feedback submission is successful only when the durable archive confirms
    # the insert and returns an archive id. Runtime files/analytics are fallback
    # observability, never a substitute for durable persistence.
    if not durable.get("sent"):
        return jsonify({
            "accepted": False,
            "error": "feedback could not be durably archived",
            "stored_runtime": stored_runtime,
            "durable_archive": False,
            "analytics": analytics["status"],
        }), 503

    return jsonify({
        "accepted": True,
        "receipt": {
            "received_at": archive_record["received_at"],
            "date_utc": archive_record["date_utc"],
            "hour_utc": archive_record["hour_utc"],
            "auth_state": auth_state,
        },
        "stored_runtime": stored_runtime,
        "durable_archive": durable["sent"],
        "archive_id": durable.get("id"),
        "analytics": analytics["status"],
        "durability": "Supabase" if durable.get("sent") else ("PostHog" if analytics.get("sent") else "runtime_archive_only"),
        "learning": {
            "status": "derived_and_queued_for_automatic_execution",
            "learning_ingest_automatic": True,
            "product_change_applied": False,
            "reason": "The learning-ingest stage is executed automatically by the feedback executor; product changes remain evidence- and test-gated.",
            "lesson_tags": lesson["tags"],
        },
    }), 201

@app.get("/ima-api/growth/status")
def growth_status():
    return jsonify({
        "schema": "IMA-GLOBAL-GROWTH-1.0",
        "real_user_truth": True,
        "analytics": {
            "configured": bool(POSTHOG_API_KEY and POSTHOG_HOST),
            "provider": "PostHog" if POSTHOG_API_KEY and POSTHOG_HOST else None,
        },
        "feedback": {
            "endpoint": True,
            "runtime_archive": True,
            "daily_partitioning": True,
            "durable_provider": bool(POSTHOG_API_KEY and POSTHOG_HOST),
            "durable_provider_name": "PostHog" if POSTHOG_API_KEY and POSTHOG_HOST else None,
            "learning_queue": True,
        },
        "store_ratings": {"verified_listing": False},
        "synthetic_users": False,
        "synthetic_ratings": False,
        "note": "No user count is claimed here unless backed by verified analytics.",
    })


@app.route("/", methods=["GET", "POST"])
def home():
    msg = ""
    if request.method == "POST":
        amount = request.form.get("amount")
        if amount:
            msg = cmd_deposit(USER, amount)
    bal = cmd_balance(USER)
    return f"<h1>IMA API</h1><p>balance: {bal}</p><p>{msg}</p>"

if __name__ == "__main__":
    port = int(os.environ.get("PORT", "10000"))
    app.run(host="0.0.0.0", port=port, debug=False)