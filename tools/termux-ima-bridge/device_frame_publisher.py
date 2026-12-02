#!/data/data/com.termux/files/usr/bin/python
import json
import os
import pathlib
import time
import urllib.request

URL = os.environ.get("IMA_DEVICE_FRAME_URL", "https://ima-browserglass.onrender.com/api/device/frame")
KEY = pathlib.Path("/data/data/com.termux/files/home/Ima-kernel/.ima/device-frame-key").read_text().strip()
DOWNLOADS = pathlib.Path(os.environ.get("IMA_ANDROID_DOWNLOADS", "/storage/emulated/0/Download"))
COMMAND = DOWNLOADS / "ima_remote_command.json"
RESULT = DOWNLOADS / "ima_remote_result.json"
SCREEN = DOWNLOADS / "ima_remote_screen.png"
LOG = pathlib.Path("/data/data/com.termux/files/home/.ima_bridge/frame-publisher.log")
REQUEST_TIMEOUT = 8
CAPTURE_TIMEOUT = 12
FRAME_INTERVAL = 0.8

def log(s):
    with LOG.open("a", encoding="utf-8") as f:
        f.write(time.strftime("%H:%M:%S") + " " + s + "\n")

def request_native_screenshot():
    RESULT.unlink(missing_ok=True)
    command = {
        "session": True,
        "action": "screenshot",
        "id": "live001-" + str(int(time.time() * 1000)),
    }
    COMMAND.write_text(json.dumps(command, ensure_ascii=False), encoding="utf-8")
    deadline = time.time() + CAPTURE_TIMEOUT
    while time.time() < deadline:
        if RESULT.exists():
            try:
                data = json.loads(RESULT.read_text(encoding="utf-8"))
                RESULT.unlink(missing_ok=True)
                COMMAND.unlink(missing_ok=True)
                if not data.get("ok"):
                    raise RuntimeError(data.get("error", "native_screenshot_failed"))
                if not SCREEN.exists() or SCREEN.stat().st_size < 1000:
                    raise RuntimeError("native_screenshot_file_missing")
                return SCREEN.read_bytes()
            except (OSError, ValueError):
                pass
        time.sleep(0.15)
    COMMAND.unlink(missing_ok=True)
    raise TimeoutError("native accessibility screenshot timed out")

def upload(raw):
    req = urllib.request.Request(
        URL,
        data=raw,
        method="POST",
        headers={
            "Content-Type": "image/png",
            "Cache-Control": "no-store",
            "X-IMA-Device-Key": KEY,
            "X-IMA-Device-Serial": "native-accessibility",
        },
    )
    with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT) as r:
        return r.status, r.headers.get("x-render-origin-server", "")

last = ""
while True:
    try:
        raw = request_native_screenshot()
        code, origin = upload(raw)
        state = "native-post:" + str(code) + ":" + origin
        if state != last:
            log(state + " bytes=" + str(len(raw)))
        last = state
        time.sleep(FRAME_INTERVAL)
    except Exception as e:
        state = "native-wait:" + type(e).__name__
        if state != last:
            log(state + " " + str(e))
        last = state
        time.sleep(1.5)
