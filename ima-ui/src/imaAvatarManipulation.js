// IMA character manipulation (Ori, 2026-12-22): drag her anywhere,
// long-press to edit her size, rotate her any direction. Pure logic,
// no DOM — ImaAvatar.jsx wires pointer/keyboard events to this.
// Duplicate check: App.jsx live-window header drag (floating window)
// is a different surface; its pointer-capture pattern is reused, not
// its code. No avatar manipulation existed in Git or prior packages.

export const AVATAR_DRAG_THRESHOLD_PX = 8;      // below = tap (opens chat)
export const AVATAR_LONG_PRESS_MS = 550;
export const AVATAR_DOUBLE_TAP_MS = 350;
export const AVATAR_SIZE_MIN = 0.5;
export const AVATAR_SIZE_MAX = 2.5;
export const AVATAR_SNAP_PX = 24;               // gentle edge snap
export const AVATAR_BOTTOM_RESERVE_PX = 104;    // never park over composer/send
export const AVATAR_STORAGE_KEY = 'ima-avatar-placement-v1';
export const AVATAR_YAW_MIN = -180; export const AVATAR_YAW_MAX = 180; // full 360 turn, every angle (Ori 2026-12-26)
export const AVATAR_PITCH_MIN = -35; export const AVATAR_PITCH_MAX = 35;
export const AVATAR_DEFAULT_PLACEMENT = Object.freeze({ x: 0, y: 0, scale: 1, yaw: 0, pitch: 0 });
export const clampYaw = v => { const d = finite(v, 0) % 360; return d > 180 ? d - 360 : d < -180 ? d + 360 : d; }; // wraps: 270 -> -90, never stuck
export const clampPitch = v => clamp(finite(v, 0), AVATAR_PITCH_MIN, AVATAR_PITCH_MAX);
// Dragging horizontally turns her head/body left-right in 3D (yaw),
// vertically tilts (pitch) — never a flat 360 spin (Ori 2026-12-23).
export function turnFromDrag(start, dx, dy) {
  return { yaw: clampYaw((start.yaw ?? 0) + dx * 0.45), pitch: clampPitch((start.pitch ?? 0) - dy * 0.3) };
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const finite = (v, fallback) => (Number.isFinite(v) ? v : fallback);

export function classifyGesture(dx, dy) {
  return Math.hypot(dx, dy) >= AVATAR_DRAG_THRESHOLD_PX ? 'drag' : 'tap';
}
export function isLongPress(downAt, now, dx = 0, dy = 0) {
  return now - downAt >= AVATAR_LONG_PRESS_MS && classifyGesture(dx, dy) === 'tap';
}
export function isDoubleTap(prevTapAt, now) {
  return prevTapAt > 0 && now - prevTapAt <= AVATAR_DOUBLE_TAP_MS;
}
export function normalizeRotation(deg) {
  const d = finite(deg, 0) % 360;
  return d < 0 ? d + 360 : d;
}
export function clampScale(scale) {
  return clamp(finite(scale, 1), AVATAR_SIZE_MIN, AVATAR_SIZE_MAX);
}

// Keep her fully inside the viewport (offset from her home position),
// with a bottom reserve so she never covers the chat composer/send.
export function clampOffset(offset, rect, viewport) {
  const maxX = viewport.width - rect.right;
  const minX = -rect.left;
  const maxY = viewport.height - AVATAR_BOTTOM_RESERVE_PX - rect.bottom;
  const minY = -rect.top;
  return {
    x: clamp(finite(offset.x, 0), Math.min(minX, 0), Math.max(maxX, 0)),
    y: clamp(finite(offset.y, 0), Math.min(minY, 0), Math.max(maxY, 0)),
  };
}
export function snapOffset(offset, rect, viewport) {
  const left = rect.left + offset.x, right = rect.right + offset.x;
  const top = rect.top + offset.y;
  let { x, y } = offset;
  if (Math.abs(left) <= AVATAR_SNAP_PX) x -= left;
  else if (Math.abs(viewport.width - right) <= AVATAR_SNAP_PX) x += viewport.width - right;
  if (Math.abs(top) <= AVATAR_SNAP_PX) y -= top;
  return { x, y };
}

// Two-finger pinch (distance ratio -> scale) + rotate (angle delta).
export function pinchTransform(start, a, b) {
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  const angle = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
  return {
    scale: clampScale(start.scale * (start.dist > 0 ? dist / start.dist : 1)),
    yaw: clampYaw((start.yaw ?? 0) + ((a.x + b.x) / 2 - (start.midX ?? (a.x + b.x) / 2)) * 0.35),
    pitch: clampPitch((start.pitch ?? 0) - ((a.y + b.y) / 2 - (start.midY ?? (a.y + b.y) / 2)) * 0.25),
    x: (start.ox ?? 0) + ((a.x + b.x) / 2 - (start.midX ?? (a.x + b.x) / 2)),
    y: (start.oy ?? 0) + ((a.y + b.y) / 2 - (start.midY ?? (a.y + b.y) / 2)),
  };
}
export function pinchStart(placement, a, b) {
  return {
    scale: placement.scale, yaw: placement.yaw ?? 0, pitch: placement.pitch ?? 0, midX: (a.x + b.x) / 2, midY: (a.y + b.y) / 2,
    dist: Math.hypot(b.x - a.x, b.y - a.y),
    angle: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI,
  };
}

// Keyboard: arrows move (shift = bigger step), +/- size, [ ] rotate,
// 0 reset. Returns new placement or null when key is not ours.
export function keyboardPlacement(placement, key, shift = false) {
  const step = shift ? 40 : 10;
  const p = { ...placement };
  switch (key) {
    case 'ArrowLeft': p.x -= step; break;
    case 'ArrowRight': p.x += step; break;
    case 'ArrowUp': p.y -= step; break;
    case 'ArrowDown': p.y += step; break;
    case '+': case '=': p.scale = clampScale(p.scale + 0.1); break;
    case '-': case '_': p.scale = clampScale(p.scale - 0.1); break;
    case '[': p.yaw = clampYaw((p.yaw ?? 0) - 10); break; // turn left
    case ']': p.yaw = clampYaw((p.yaw ?? 0) + 10); break; // turn right
    case ';': p.pitch = clampPitch((p.pitch ?? 0) + 8); break;
    case "'": p.pitch = clampPitch((p.pitch ?? 0) - 8); break;
    case '0': return { ...AVATAR_DEFAULT_PLACEMENT };
    default: return null;
  }
  return p;
}

// Persistence: device-local only, global (one placement everywhere she
// is present — she is one person, not per-place copies). Export/delete
// ride the chat-computer privacy surface; nothing leaves the device.
// Old flat-spin rotation migrates to a bounded left/right yaw.
export function legacyYaw(rotation) { const r = normalizeRotation(rotation); return r > 180 ? r - 360 : r; }
export function serializePlacement(p) {
  return JSON.stringify({
    x: Math.round(finite(p.x, 0)), y: Math.round(finite(p.y, 0)),
    scale: clampScale(p.scale), yaw: clampYaw(p.yaw ?? legacyYaw(p.rotation)), pitch: clampPitch(p.pitch),
  });
}
export function parsePlacement(raw) {
  try {
    const p = JSON.parse(raw);
    if (!p || typeof p !== 'object') return { ...AVATAR_DEFAULT_PLACEMENT };
    return {
      x: finite(p.x, 0), y: finite(p.y, 0),
      scale: clampScale(p.scale), yaw: clampYaw(p.yaw ?? legacyYaw(p.rotation)), pitch: clampPitch(p.pitch),
    };
  } catch { return { ...AVATAR_DEFAULT_PLACEMENT }; }
}
export function loadPlacement(storage) {
  try { return parsePlacement(storage?.getItem(AVATAR_STORAGE_KEY)); }
  catch { return { ...AVATAR_DEFAULT_PLACEMENT }; }
}
export function savePlacement(storage, p) {
  try { storage?.setItem(AVATAR_STORAGE_KEY, serializePlacement(p)); return true; }
  catch { return false; }
}
export function clearPlacement(storage) {
  try { storage?.removeItem(AVATAR_STORAGE_KEY); return true; } catch { return false; }
}
