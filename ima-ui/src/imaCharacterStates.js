// IMA character states + moods — unified from every repo attempt
// (scan 2026-12-22, CHARACTER-REPOS-SCAN.md). One state machine, one
// mood layer, around the canonical HeyGen face (imaCharacter.js).
//
// Sources merged once, duplicates discarded:
// - imaCharacterDNA.js (Ima-kernel): 10 activity states — kept as-is.
// - avatar_engine/expressions/expressionEngine.js: idle/smile/listening/
//   thinking/speaking — 'smile' folded into mood, rest duplicates.
// - ima-os-evolving-home HolographicImaAvatar.tsx: 6 moods with aura/
//   gradient/particle colors + interactive mood cycle — kept as mood
//   layer AROUND her face; emoji eyes discarded (not her face).
// - ima-os-evolving-home enhancedImaPersonality.ts: age 25, warm tone —
//   recorded as character decision pending Ori confirmation, not coded
//   as visual age (HeyGen face is canonical).
// - Ima-3d-mom kernel/personality.js: personality='adaptive' — trait
//   word only, no character code.
// Never render mother_character.glb (Khronos duck) as IMA.

export const IMA_CHARACTER_STATES = Object.freeze([
  'idle', 'listening', 'thinking', 'speaking', 'acting',
  'verifying', 'learning', 'uncertain', 'error', 'recovery',
]);

// Mood = how she feels while in a state; aura/ring colors only,
// identity (HeyGen face/voice) never changes with mood.
export const IMA_CHARACTER_MOODS = Object.freeze({
  caring:       { aura: ['#f9a8d4', '#fda4af'], glow: 'rgba(244,114,182,.5)',  particle: '#f472b6' },
  wise:         { aura: ['#c084fc', '#93c5fd'], glow: 'rgba(192,132,252,.5)',  particle: '#c084fc' },
  creative:     { aura: ['#fde047', '#f9a8d4'], glow: 'rgba(250,204,21,.5)',   particle: '#facc15' },
  supportive:   { aura: ['#86efac', '#67e8f9'], glow: 'rgba(74,222,128,.5)',   particle: '#4ade80' },
  playful:      { aura: ['#a78bfa', '#e879f9'], glow: 'rgba(167,139,250,.5)',  particle: '#a78bfa' },
  professional: { aura: ['#cbd5e1', '#d4d4d8'], glow: 'rgba(148,163,184,.5)',  particle: '#94a3b8' },
});

// Default mood per state; live activity overrides in real time.
export const IMA_STATE_MOOD = Object.freeze({
  idle: 'caring', listening: 'supportive', thinking: 'wise',
  speaking: 'caring', acting: 'creative', verifying: 'professional',
  learning: 'creative', uncertain: 'wise', error: 'supportive',
  recovery: 'supportive',
});

export function imaCharacterPresentation(state = 'idle', mood) {
  const safeState = IMA_CHARACTER_STATES.includes(state) ? state : 'idle';
  const safeMood = IMA_CHARACTER_MOODS[mood] ? mood : IMA_STATE_MOOD[safeState];
  return Object.freeze({
    state: safeState,
    mood: safeMood,
    ...IMA_CHARACTER_MOODS[safeMood],
    // Honest renderer status until a rigged GLB of the HeyGen
    // character exists with rights; drop-in point, never fake 3D.
    renderer: 'interactive-shell-awaiting-rigged-3d',
    clickOpensChat: true,
  });
}

export default imaCharacterPresentation;
