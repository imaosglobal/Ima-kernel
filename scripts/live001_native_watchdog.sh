#!/data/data/com.termux/files/usr/bin/sh
set -u
PREFIX="/data/data/com.termux/files/usr"
LOG="$HOME/.ima_bridge/live001-watchdog.log"
mkdir -p "$HOME/.ima_bridge"
exec >>"$LOG" 2>&1

while true; do
  now="$(date -Is)"
  core="$("$PREFIX/bin/curl" -fsS --max-time 5 https://ima-universal-action-core.onrender.com/health 2>/dev/null || true)"
  bg="$("$PREFIX/bin/curl" -fsS --max-time 5 https://ima-browserglass.onrender.com/healthz 2>/dev/null || true)"
  if printf '%s' "$core" | grep -q '"ok":true'; then core_state="core=OK"; else core_state="core=DOWN"; fi
  if printf '%s' "$bg" | grep -q '"ok":true'; then bg_state="browserglass=OK"; else bg_state="browserglass=DOWN"; fi
  if "$PREFIX/bin/pgrep" -f 'tools/termux-ima-bridge/device_frame_publisher.py' >/dev/null 2>&1; then pub_state="publisher=RUNNING"; else pub_state="publisher=DOWN"; fi
  frame_state="$(printf '%s' "$bg" | "$PREFIX/bin/python" -c 'import json,sys
try:
 d=json.load(sys.stdin); f=d.get("deviceFrame",{}); print("frame=PRESENT" if f.get("present") else "frame=MISSING")
except Exception: print("frame=UNKNOWN")' 2>/dev/null)"
  echo "$now $core_state $bg_state $pub_state $frame_state transport=native-accessibility"
  sleep 15
done
