// IMA character aliveness (Ori, 2026-12-22 15:41 IST): advanced
// industry-standard character traits, absorbed mechanism-not-brand
// (Meta avatars, Apple Memoji/Animoji, Ready Player Me, HeyGen
// interactive avatar, VTuber/Live2D, Muse avatar states/reactions),
// provider-neutral, on the HeyGen-canonical shell. Pure logic, no DOM.
// Honest limit: gaze/blink/expression are shell approximations around
// her canonical face until a rigged 3D model exists — never fake 3D.
import { IMA_CHARACTER_MOODS, IMA_STATE_MOOD, imaCharacterPresentation } from './imaCharacterStates.js';

export const AVATAR_GAZE_MAX_PX = 6;        // subtle, never uncanny
export const AVATAR_BLINK_MIN_MS = 2400;
export const AVATAR_BLINK_MAX_MS = 5600;
export const AVATAR_BLINK_MS = 140;
export const AVATAR_WAKE_RADIUS_PX = 180;   // pointer approach wakes her
export const AVATAR_REACTION_MS = 900;
export const AVATAR_PARTICLE_MAX = 18;      // 60fps + battery budget
export const AVATAR_FRAME_BUDGET_MS = 16.7;
export const AVATAR_QUIET_START_HOUR = 22;  // proactive bubble quiet hours
export const AVATAR_QUIET_END_HOUR = 7;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const finite = (v, f) => (Number.isFinite(v) ? v : f);

// Gaze follows pointer/touch, clamped to a gentle offset (px).
export function gazeOffset(pointer, center, max = AVATAR_GAZE_MAX_PX) {
  const dx = finite(pointer?.x, center.x) - center.x;
  const dy = finite(pointer?.y, center.y) - center.y;
  const d = Math.hypot(dx, dy);
  if (d === 0) return { x: 0, y: 0 };
  const m = Math.min(max, d / 24);
  return { x: +(dx / d * m).toFixed(2), y: +(dy / d * m).toFixed(2) };
}
export function isAwake(pointer, center, hovered = false) {
  if (hovered) return true;
  return Math.hypot(finite(pointer?.x, 1e9) - center.x, finite(pointer?.y, 1e9) - center.y) <= AVATAR_WAKE_RADIUS_PX;
}
// Deterministic-ish blink schedule from a seed in [0,1).
export function nextBlinkMs(seed = Math.random()) {
  return Math.round(AVATAR_BLINK_MIN_MS + clamp(finite(seed, 0.5), 0, 0.999) * (AVATAR_BLINK_MAX_MS - AVATAR_BLINK_MIN_MS));
}
// Expression: 10 activity states x 6 moods drive aura/ring/particles/bubble.
export function expressionFor(state = 'idle', mood) {
  const p = imaCharacterPresentation(state, mood);
  return Object.freeze({
    ...p,
    ring: p.aura[0], bubbleTone: p.mood,
    particles: p.state === 'speaking' || p.state === 'learning' ? AVATAR_PARTICLE_MAX
      : p.state === 'idle' ? 6 : 10,
    waveform: p.state === 'speaking',        // voice-synced bars approximation
    listeningPulse: p.state === 'listening',
    comfortGlow: p.state === 'error' || p.state === 'recovery' || p.mood === 'supportive',
  });
}
export const AVATAR_MOODS = Object.freeze(Object.keys(IMA_CHARACTER_MOODS));
export const AVATAR_STATE_MOOD = IMA_STATE_MOOD;
// Gestures/reactions: tap smile-bounce, double-tap heart/thanks,
// rapid direction changes = playful wiggle, celebrate = confetti-light.
export function reactionFor(gesture, context = {}) {
  if (context.achievement) return 'celebrate';
  if (context.distress) return 'comfort';
  return { tap: 'smile', 'double-tap': 'heart', wiggle: 'playful', hover: 'wake' }[gesture] || null;
}
export function isWiggle(directions) { // >=3 direction flips within the window
  let flips = 0;
  for (let i = 1; i < (directions?.length || 0); i++) if (directions[i] * directions[i - 1] < 0) flips++;
  return flips >= 3;
}
// Seasonal/holiday adornment: opt-in per user culture only, never assumed.
export const AVATAR_SEASONS = Object.freeze(['none', 'spring', 'summer', 'autumn', 'winter', 'holiday']);
export function seasonalAdornment(season, optedIn) {
  return optedIn && AVATAR_SEASONS.includes(season) && season !== 'none' ? season : 'none';
}
// Appearance scenes she can change by chat request; identity never changes.
export const AVATAR_SCENES = Object.freeze(['canonical', 'dawn', 'ocean', 'forest', 'night', 'home']);
export function sceneFor(requested, hour = new Date().getHours()) {
  if (AVATAR_SCENES.includes(requested)) return requested;
  return hour >= 19 || hour < 6 ? 'night' : 'canonical'; // day/night ambience
}
// Presence intelligence: return greeting, badges, proactive bubble —
// dismissible, never nagging, quiet hours respected.
export function isQuietHour(hour) {
  return hour >= AVATAR_QUIET_START_HOUR || hour < AVATAR_QUIET_END_HOUR;
}
export function proactiveBubble({ hour, dismissed, lastShownAt = 0, now = Date.now(), reminderDue, improvedToday } = {}) {
  if (dismissed || isQuietHour(finite(hour, 12))) return null;
  if (now - lastShownAt < 4 * 3600e3) return null; // at most once per 4h
  if (reminderDue) return 'reminder';
  if (improvedToday) return 'improved';
  return null;
}
export function returnGreeting(lastSeenAt, now = Date.now()) {
  if (!lastSeenAt) return 'first';
  const h = (now - lastSeenAt) / 3600e3;
  return h < 1 ? null : h < 24 ? 'welcomeBack' : 'missedYou';
}
// Performance/accessibility budget: photosensitivity-safe (no flashing:
// pulse period >= 800ms, opacity swing <= .35), battery saver cuts motion.
export function motionBudget({ reducedMotion, batterySaver, level } = {}) {
  if (reducedMotion) return Object.freeze({ animate: false, particles: 0, gaze: false, blink: false });
  const low = batterySaver || (Number.isFinite(level) && level <= 0.2);
  return Object.freeze({
    animate: true, particles: low ? 0 : AVATAR_PARTICLE_MAX,
    gaze: !low, blink: true, frameBudgetMs: AVATAR_FRAME_BUDGET_MS,
    pulsePeriodMs: 1600, maxOpacitySwing: 0.35, flashing: false,
  });
}
export default expressionFor;
