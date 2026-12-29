// Angle-set full parallax (Ori 2026-12-29): one image becomes a SET of
// angle views glued seamlessly on top of each other. Drag/tilt angle
// shows ONE sharp view at a time (nearest view, full opacity), so she truly
// changes with viewing angle — stable, no WebGL canvas to clear into a
// white circle, no spherical-cap "pupil". Automatic for the existing
// canonical image, every future image, and every editor upload
// (editor generates the set in the background on load).
// Honest: views are approximated from one image; sides/back are not a
// rigged 3D model until a real model exists.
export const ANGLE_YAWS = [-60, -30, 0, 30, 60];
export const ANGLE_PITCHES = [-40, -20, 0, 20, 40];

export function angleFrames() {
  const frames = [];
  for (const pitch of ANGLE_PITCHES) for (const yaw of ANGLE_YAWS) frames.push({ yaw, pitch });
  return frames;
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Soft clamp so endless dragging eases toward the edge view, never flips.
export function displayAngle(yawDeg = 0, pitchDeg = 0) {
  return {
    yaw: 60 * Math.tanh((yawDeg || 0) / 60),
    pitch: 40 * Math.tanh((pitchDeg || 0) / 40),
  };
}

function nearestStop(value, stops) {
  const v = clamp(value, stops[0], stops[stops.length - 1]);
  return stops.reduce((best, stop) => Math.abs(stop - v) < Math.abs(best - v) ? stop : best, stops[0]);
}

// Sharp single view (Ori 2026-12-29): crossfading several shifted views
// made her blurred with ghosts of the other angles. Exactly ONE view is
// shown, at full opacity; smoothness comes from moving that one view's
// transform continuously to the exact angle (see applyAngleSet).
export function blendWeights(yawDeg = 0, pitchDeg = 0) {
  const { yaw, pitch } = displayAngle(yawDeg, pitchDeg);
  return [{ yaw: nearestStop(yaw, ANGLE_YAWS), pitch: nearestStop(pitch, ANGLE_PITCHES), weight: 1 }];
}

// One glued view: turned toward its angle, subject shifted opposite
// the turn (parallax), scaled so the circle stays full at every angle,
// side shading so the turn reads as depth. No white, ever.
export function frameStyle({ yaw, pitch }) {
  const sy = Math.sin(yaw * Math.PI / 180);
  const sp = Math.sin(pitch * Math.PI / 180);
  return {
    transform: `perspective(760px) rotateY(${(yaw * 0.52).toFixed(2)}deg) rotateX(${(-pitch * 0.52).toFixed(2)}deg) translate(${(-sy * 5.5).toFixed(2)}%, ${(-sp * 4.5).toFixed(2)}%) scale(1.24)`,
    filter: `brightness(${(1 - Math.abs(sy) * 0.16 - Math.abs(sp) * 0.08).toFixed(3)}) saturate(${(1 - Math.abs(sy) * 0.08).toFixed(3)})`,
  };
}

// Apply the set to DOM layers (data-angle-yaw/pitch): one sharp view,
// full opacity, moved continuously. Base photo underneath is only a
// never-blank fallback behind the opaque active view.
export function applyAngleSet(root, yawDeg = 0, pitchDeg = 0) {
  if (!root) return;
  const [only] = blendWeights(yawDeg, pitchDeg);
  const exact = displayAngle(yawDeg, pitchDeg);
  root.querySelectorAll('.ima-angle-frame').forEach(el => {
    const active = Number(el.dataset.angleYaw) === only.yaw && Number(el.dataset.anglePitch) === only.pitch;
    el.style.opacity = active ? '1' : '0';
    el.style.visibility = active ? 'visible' : 'hidden';
    if (active) {
      const st = frameStyle(exact);
      el.style.transform = st.transform;
      el.style.filter = st.filter;
    }
  });
  root.dataset.angleSet = 'sharp-single-view';
}
