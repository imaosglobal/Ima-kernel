// Angle-set full parallax (Ori 2026-12-29): one image becomes a SET of
// angle views glued seamlessly on top of each other. Drag/tilt angle
// crossfades between the nearest views (bilinear weights), so she truly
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

function axisWeights(value, stops) {
  const v = clamp(value, stops[0], stops[stops.length - 1]);
  for (let i = 0; i < stops.length - 1; i++) {
    if (v <= stops[i + 1]) {
      const f = (v - stops[i]) / (stops[i + 1] - stops[i]);
      return [[stops[i], 1 - f], [stops[i + 1], f]];
    }
  }
  return [[stops[stops.length - 1], 1]];
}

// Bilinear blend: at most 4 neighbouring views, weights sum to 1,
// so the glued set is seamless at every angle between views.
export function blendWeights(yawDeg = 0, pitchDeg = 0) {
  const { yaw, pitch } = displayAngle(yawDeg, pitchDeg);
  const out = [];
  for (const [fy, wy] of axisWeights(yaw, ANGLE_YAWS)) {
    for (const [fp, wp] of axisWeights(pitch, ANGLE_PITCHES)) {
      const w = wy * wp;
      if (w > 0.001) out.push({ yaw: fy, pitch: fp, weight: w });
    }
  }
  const total = out.reduce((a, w) => a + w.weight, 0) || 1;
  return out.map(w => ({ ...w, weight: w.weight / total }));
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

// Apply the glued set to DOM layers (data-angle-yaw/pitch). Base photo
// underneath always stays fully visible: even mid-blend she is there.
export function applyAngleSet(root, yawDeg = 0, pitchDeg = 0) {
  if (!root) return;
  const weights = new Map(blendWeights(yawDeg, pitchDeg).map(w => [`${w.yaw},${w.pitch}`, w.weight]));
  root.querySelectorAll('.ima-angle-frame').forEach(el => {
    const w = weights.get(`${el.dataset.angleYaw},${el.dataset.anglePitch}`) || 0;
    el.style.opacity = w.toFixed(3);
    el.style.visibility = w > 0.001 ? 'visible' : 'hidden';
  });
  root.dataset.angleSet = 'glued-25-views';
}
