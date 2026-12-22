import React, { useRef } from 'react';
import { IMA_CHARACTER } from './imaCharacter';
import { translator } from './localization';

// IMA interactive character (Ori, 2026-12-22): she is a living character,
// not the campaign logo. Canonical HeyGen face from the single source
// IMA_CHARACTER; click/tap her opens the chat with her. States reflect
// live activity in real time (idle/listening/thinking/speaking/acting/
// verifying/learning/uncertain/error/recovery, plus reminder/generation
// badges passed as `activity`).
//
// Honest 3D status: no rigged 3D model of her exists in the repo today
// (mother_character.glb is the Khronos duck placeholder — never render).
// This is an interactive avatar shell (canonical image/video, depth and
// pointer parallax, live states) architected so a real rigged GLB of the
// HeyGen character drops into `data-avatar-renderer` when Ori/HeyGen
// supply it with rights. Never claim 3D before that asset exists.
const IMA_AVATAR_STATES = ['idle', 'listening', 'thinking', 'speaking', 'acting', 'verifying', 'learning', 'uncertain', 'error', 'recovery'];

function openImaChat() {
  window.dispatchEvent(new CustomEvent('ima-open-chat'));
}

export function ImaAvatar({ lang = 'he', state = 'idle', customName, onTalk, size = 'hero', activity }) {
  const t = translator(lang);
  const ref = useRef(null);
  const safeState = IMA_AVATAR_STATES.includes(state) ? state : 'idle';
  const stateLabel = {
    idle: t('stateIdle'), listening: t('stateListening'), thinking: t('thinking'),
    speaking: t('stateSpeaking'), uncertain: t('stateUncertain'), acting: t('stateActing'),
    verifying: t('stateVerifying'), learning: t('stateLearning'), error: t('stateError'),
    recovery: t('stateRecovery'),
  }[safeState];
  function parallax(e) {
    const el = ref.current;
    if (!el || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 10;
    const y = ((e.clientY - r.top) / r.height - 0.5) * -8;
    el.style.setProperty('--ima-tilt-x', `${y.toFixed(2)}deg`);
    el.style.setProperty('--ima-tilt-y', `${x.toFixed(2)}deg`);
  }
  function talk() {
    if (onTalk) onTalk();
    else openImaChat();
  }
  return (
    <button
      ref={ref}
      type="button"
      className={`ima-avatar ima-avatar-${size} state-${safeState}`}
      data-character-id="ima-canonical"
      data-avatar-renderer="interactive-shell-awaiting-rigged-3d"
      data-avatar-state={safeState}
      aria-label={`${customName || t('name')} — ${stateLabel}. ${t('talkToIma')}`}
      title={t('talkToIma')}
      onClick={talk}
      onPointerMove={parallax}
      onPointerLeave={() => { ref.current?.style.setProperty('--ima-tilt-x', '0deg'); ref.current?.style.setProperty('--ima-tilt-y', '0deg'); }}
    >
      <span className="ima-avatar-depth" aria-hidden="true" />
      <img className="ima-avatar-face ima-canonical-character" src={IMA_CHARACTER.referenceImageUrl} alt="" draggable="false" />
      <span className="ima-avatar-ring" aria-hidden="true" />
      {activity ? <span className="ima-avatar-activity">{activity}</span> : null}
      <span className="ima-avatar-bubble" aria-live="polite">{stateLabel}</span>
    </button>
  );
}

export default ImaAvatar;
