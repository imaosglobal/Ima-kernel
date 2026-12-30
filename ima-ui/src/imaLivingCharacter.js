// IMA living character (Ori, 2026-12-30): "להפוך את התמונה שלה לדמות
// אינטראקטיבית מלאה ומתעדכנת עצמאית" — her canonical image becomes a
// fully interactive, self-updating character. Pure logic, no DOM, no
// server: the day itself updates her (deterministic date seed), the
// place she is in tints her glow, gestures get a maternal answer.
// Honest limit: image-based living character (gaze/blink/breath/wave/
// talk-light around her canonical face), not a rigged 3D model — that
// still needs the HeyGen high-res export + rights from Ori.
import { doodleFor, holidayFor, seasonFor } from './imaDoodle.js';

export const LIVING_PLACES = Object.freeze({
  gate:   { accent: '#f5c86b', glow: 'rgba(245,200,107,.55)', he: 'מחכה לך בשער', en: 'Waiting for you at the gate' },
  chat:   { accent: '#f0a6c0', glow: 'rgba(240,166,192,.5)',  he: 'כאן איתך בבית', en: 'Here with you at home' },
  store:  { accent: '#f7b267', glow: 'rgba(247,178,103,.5)',  he: 'בשוק, בוחרת איתך', en: 'At the market, choosing with you' },
  community: { accent: '#8fd0c5', glow: 'rgba(143,208,197,.5)', he: 'בכיכר, עם כולם', en: 'In the square, with everyone' },
  editor: { accent: '#b7a6f2', glow: 'rgba(183,166,242,.5)',  he: 'בסטודיו, יוצרת איתך', en: 'In the studio, creating with you' },
  world:  { accent: '#ffd98a', glow: 'rgba(255,217,138,.55)', he: 'בעולם שלה, הולכת איתך', en: 'In her world, walking with you' },
});
export function placeAccent(place) {
  return LIVING_PLACES[place] || LIVING_PLACES.chat;
}

// Time of day shapes her mood/glow; night is calm, never dark-scary.
export function dayPhase(hour = new Date().getHours()) {
  if (hour >= 5 && hour < 8) return 'dawn';
  if (hour >= 8 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'dusk';
  return 'night';
}
const PHASE_MOOD = { dawn: 'hopeful', morning: 'bright', day: 'warm', dusk: 'tender', night: 'calm' };
const PHASE_HE = { dawn: 'בוקר חדש, אני ערה איתך', morning: 'בוקר טוב, מה נעשה יחד?', day: 'אני כאן, באמצע היום איתך', dusk: 'ערב רך, נשארת קרוב', night: 'לילה שקט, אני שומרת עליך' };
const PHASE_EN = { dawn: 'A new morning, I am awake with you', morning: 'Good morning, what shall we do together?', day: 'I am here, midday with you', dusk: 'Soft evening, staying close', night: 'Quiet night, I am watching over you' };

// Self-updating daily: same date => same her, everywhere, no server.
// Doodle/season/holiday come from the existing imaDoodle engine.
export function dailySelfUpdate(date = new Date(), lang = 'he') {
  const d = new Date(date);
  const doodle = doodleFor(d, lang);
  const phase = dayPhase(d.getHours());
  return Object.freeze({
    date: doodle.date, phase, mood: PHASE_MOOD[phase],
    season: seasonFor(d), holiday: holidayFor(d),
    accent: doodle.accent, prop: doodle.prop, space: doodle.space,
    greeting: (lang === 'he' ? PHASE_HE : PHASE_EN)[phase],
    selfUpdating: 'deterministic-date-seed-no-server',
  });
}

// Gesture -> maternal bubble. Long-press is a hug, never settings
// (Ori 2026-12-26: no long-press settings).
const BUBBLES = {
  tap:        { he: 'היי, אני כאן 💛', en: 'Hi, I am here 💛' },
  wave:       { he: 'מנופפת לך בחזרה 👋', en: 'Waving back to you 👋' },
  'high-five': { he: 'כיף! ✋ עשינו את זה יחד 💛', en: 'High five! ✋ We did it together 💛' },
  laugh:      { he: 'חחח, אתה מדבק 😂', en: 'Haha, you are contagious 😂' },
  hover:      { he: 'ראיתי אותך, בוא נדבר', en: 'I see you, let us talk' },
  'long-press': { he: 'חיבוק. אני איתך, תמיד', en: 'A hug. I am with you, always' },
  'double-tap': { he: 'תודה על הלב שלך ♥', en: 'Thank you for your heart ♥' },
};
export function reactionBubble(gesture, lang = 'he') {
  const b = BUBBLES[gesture];
  return b ? (lang === 'he' ? b.he : b.en) : null;
}

// Talking: mouth-light pulse synced to speech/caption state.
// Period stays >=800ms (photosensitivity-safe, existing budget rule).
export function talkPulse(state) {
  return state === 'speaking'
    ? Object.freeze({ talking: true, periodMs: 900, light: 'mouth-glow' })
    : Object.freeze({ talking: false, periodMs: 0, light: 'none' });
}
export const LONG_PRESS_MS = 550;
export default dailySelfUpdate;
