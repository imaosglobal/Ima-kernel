import React, { useEffect, useRef, useState } from 'react';
import { IMA_CHARACTER } from './imaCharacter';
import { translator } from './localization';
import {
  AVATAR_DEFAULT_PLACEMENT, classifyGesture,
  clampOffset, isDoubleTap, keyboardPlacement,
  loadPlacement, pinchStart, pinchTransform, turnFromDrag,
  savePlacement, snapOffset,
} from './imaAvatarManipulation';
import { doodleFor, applyDailyFavicon } from './imaDoodle';
import { bestTier, detectCapabilities } from './imaCharacterTech';
import { captionFor, orbitLabel, parseCharacterCommand, resolveLivingScene, wardrobeFor, FULL_BODY_STATES } from './imaFullBody';
import { IMA_CANONICAL_IMAGE, personalSceneAllowed } from './imaCanonicalPresence';
import { IMA_BODY_ASSETS } from './imaBodyAssets';
import { mountDepthMesh } from './imaDepthMesh';
import { expressionFor, gazeOffset, isAwake, motionBudget, nextBlinkMs, proactiveBubble, reactionFor, sceneFor, seasonalAdornment } from './imaAvatarAlive';

// IMA interactive character (Ori, 2026-12-22): she is a living character,
// not the campaign logo. Canonical HeyGen face from the single source
// IMA_CHARACTER; click/tap her opens the chat with her. States reflect
// live activity in real time. Manipulation (Ori 15:40): drag her
// anywhere: one finger turns her, two fingers drag her on screen +
// pinch; NO long-press settings (Ori 2026-12-26), double-tap resets. Placement persists device-local
// only (ima-avatar-placement-v1, global: one person, one placement),
// exportable/deletable via chat-computer privacy. Manipulable by
// default on hero/bar presence; small chat/brand instances stay put
// so message rows and the header never break (prop overrides).
// Honest 3D: no rigged model exists yet (duck placeholder, never
// render); interactive shell, rigged GLB drops into data-avatar-renderer.
export const IMA_AVATAR_STATES = FULL_BODY_STATES;

export function openImaChat() {
  window.dispatchEvent(new CustomEvent('ima-open-chat'));
}

export function ImaAvatar({ lang = 'he', state = 'idle', customName, onTalk, size = 'hero', activity, manipulable, mood, scene, season, seasonOptIn = false, reminderDue = false, improvedToday = false, achievement = false, distress = false, welcomeBack = false }) {
  const t = translator(lang);
  const ref = useRef(null);
  const depthCanvasRef = useRef(null);
  const depthMeshRef = useRef(null);
  const [depthReady, setDepthReady] = useState(false);
  const canMove = manipulable ?? (size === 'hero' || size === 'bar');
  const [placement, setPlacement] = useState(() => (canMove ? loadPlacement(window.localStorage) : AVATAR_DEFAULT_PLACEMENT));
  // Her face, with honest failure: one cache-bust retry, then a maternal
  // message — never the campaign logo, duck or orb in her place.
  const [faceSrc, setFaceSrc] = useState(IMA_CHARACTER.faceImageUrl);
  const [faceFailed, setFaceFailed] = useState(false);
  const onFaceError = () => {
    if (!faceSrc.includes('retry=1')) setFaceSrc(`${IMA_CHARACTER.faceImageUrl}?retry=1`);
    else setFaceFailed(true);
  };
  const [reaction, setReaction] = useState(null);
  const [blinking, setBlinking] = useState(false);
  const [awake, setAwake] = useState(false);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);
  // Waking (Ori 11:01): hero presence wakes — sleeping, stretch, greeting.
  const [wakePhase, setWakePhase] = useState(size === 'hero' ? 'sleeping' : null);
  useEffect(() => {
    if (size !== 'hero') return undefined;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) { setWakePhase(null); return undefined; }
    const a = setTimeout(() => setWakePhase('waking'), 900);
    const b = setTimeout(() => setWakePhase(null), 2600);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [size]);
  const budget = motionBudget({ reducedMotion: typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches });
  const adornment = seasonalAdornment(season, seasonOptIn);
  const sceneName = sceneFor(scene);
  const doodle = doodleFor(new Date(), lang);
  const techTier = bestTier(detectCapabilities());
  React.useEffect(()=>{ applyDailyFavicon(); },[]);
  const proactive = proactiveBubble({ hour: new Date().getHours(), dismissed: bubbleDismissed, reminderDue, improvedToday });
  useEffect(() => { // blink + gaze-follow, rAF-throttled, budget-gated
    if (!budget.animate) return undefined;
    let alive = true; let timer;
    const blink = () => { timer = setTimeout(() => { if (!alive) return; setBlinking(true); setTimeout(() => alive && setBlinking(false), 140); blink(); }, nextBlinkMs()); };
    if (budget.blink) blink();
    let raf = 0;
    const onMove = e => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      const el = ref.current; if (!el) return;
      const r = el.getBoundingClientRect(); const c = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      setAwake(isAwake({ x: e.clientX, y: e.clientY }, c));
      if (budget.gaze && !gesture.current) { const g = gazeOffset({ x: e.clientX, y: e.clientY }, c);
        el.style.setProperty('--ima-gaze-x', `${g.x}px`); el.style.setProperty('--ima-gaze-y', `${g.y}px`); }
    }); };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => { alive = false; clearTimeout(timer); cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMove); };
  }, [budget.animate, budget.blink, budget.gaze]);
  const shownReaction = reaction || reactionFor(null, { achievement, distress });
  const gesture = useRef(null);
  const pointers = useRef(new Map());
  const lastTapAt = useRef(0);
  const suppressClick = useRef(false);
  const safeState = wakePhase || (IMA_AVATAR_STATES.includes(state) ? state : 'idle');
  // No flash (Ori 2026-12-29 screenshot): a stored personal scene
  // (space/spacecraft) must never paint on the public entry and then
  // swap to canonical seconds later. First paint is canonical unless
  // a valid Google sign-in AND a chat-made personal scene both exist.
  const [living, setLiving] = useState(() => { try { const raw = JSON.parse(window.localStorage.getItem('ima-living-character-v1')||'{}');
    return personalSceneAllowed(window.localStorage) ? raw : { actionState: raw.actionState }; } catch { return {}; } });
  useEffect(() => { // chat commands change her visibly (Ori 11:05)
    const onCmd = e => { const rawPatch = e.detail?.patch || parseCharacterCommand(e.detail?.text || '');
      if (!rawPatch) return;
      // Personal scene only after Google sign-in; before that a chat
      // command may change her state, never her public image/space.
      let signedIn = false; try { signedIn = Boolean(window.localStorage.getItem('ima-google-user')); } catch {}
      const patch = signedIn ? rawPatch : { actionState: rawPatch.actionState };
      setLiving(prev => { const next = { ...prev, ...patch, props: { ...(prev.props||{}), ...(patch.props||{}) } };
        try { window.localStorage.setItem('ima-living-character-v1', JSON.stringify(next)); } catch {} return next; }); };
    window.addEventListener('ima-character-command', onCmd);
    return () => window.removeEventListener('ima-character-command', onCmd);
  }, []);
  const effectiveState = living.actionState || safeState;
  const personal = personalSceneAllowed(window.localStorage) && Boolean(living.space || living.wardrobe || living.device || living.software || living.props);
  const scene2 = resolveLivingScene(effectiveState, personal ? { wardrobe: wardrobeFor(), ...living } : {});
  const bodySrc = personal ? IMA_BODY_ASSETS[scene2.asset] : IMA_CANONICAL_IMAGE;
  // Caption = what she is truly doing now, like Muse's live state
  // (listening/thinking/working/idle) — never a stored scene label
  // such as "מתחברת לחללית" when she is simply here with you.
  const caption = activity || captionFor(living.actionState || (IMA_AVATAR_STATES.includes(state) ? state : 'idle'), lang);
  const fullBody = size === 'hero' || size === 'bar';
  // Depth mesh (Ori 2026-12-23): mount the WebGL relief of her own image
  // in the hero so drag truly turns her in 3D; photo stays as fallback
  // until the texture is ready, and forever if WebGL/texture fails.
  useEffect(() => {
    if (size !== 'hero' || !depthCanvasRef.current) return undefined;
    const mesh = mountDepthMesh(depthCanvasRef.current, bodySrc, {
      hologram: scene2.mode === 'hologram', onReady: ok => setDepthReady(!!ok),
    });
    if (!mesh.ok) { setDepthReady(false); return undefined; }
    depthMeshRef.current = mesh;
    return () => { mesh.destroy(); depthMeshRef.current = null; setDepthReady(false); };
  }, [size, bodySrc]);
  useEffect(() => { // drag yaw/pitch drives the mesh itself, not just CSS
    depthMeshRef.current?.setYawPitch((placement.yaw ?? 0) * Math.PI / 180, Math.max(-1.25,Math.min(1.25,-(placement.pitch ?? 0) * Math.PI / 180))); // whole ball turns, all directions
  }, [placement.yaw, placement.pitch, depthReady]);
  useEffect(() => { depthMeshRef.current?.setHologram(scene2.mode === 'hologram'); }, [scene2.mode, depthReady]);
  const expr = expressionFor(safeState, mood);
  const stateLabel = {
    idle: t('stateIdle'), listening: t('stateListening'), thinking: t('thinking'),
    speaking: t('stateSpeaking'), uncertain: t('stateUncertain'), acting: t('stateActing'),
    verifying: t('stateVerifying'), learning: t('stateLearning'), error: t('stateError'),
    recovery: t('stateRecovery'),
  }[safeState] || caption;
  useEffect(() => { if (canMove) savePlacement(window.localStorage, placement); }, [placement, canMove]);
  function homeRect() {
    const r = ref.current.getBoundingClientRect();
    return { left: r.left - placement.x, right: r.right - placement.x, top: r.top - placement.y, bottom: r.bottom - placement.y };
  }
  const viewport = () => ({ width: window.innerWidth, height: window.innerHeight });
  function fullParallax(nx, ny) { // Full Parallax (Ori 2026-12-29): every angle — sides, above, below — no glasses
    const el = ref.current;
    if (!el || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const cx = Math.max(-1, Math.min(1, nx)), cy = Math.max(-1, Math.min(1, ny));
    el.style.setProperty('--ima-tilt-x', `${(cy * -10).toFixed(2)}deg`);
    el.style.setProperty('--ima-tilt-y', `${(cx * 12).toFixed(2)}deg`);
    el.style.setProperty('--ima-parallax-x', `${(cx * -16).toFixed(1)}px`);
    el.style.setProperty('--ima-parallax-y', `${(cy * -16).toFixed(1)}px`);
    el.dataset.fullParallax = `${cx.toFixed(2)},${cy.toFixed(2)}`;
    if (!gesture.current) depthMeshRef.current?.setYawPitch(cx * 1.15, cy * 0.85);
  }
  function parallax(e) {
    const el = ref.current;
    if (!el || gesture.current) return;
    const r = el.getBoundingClientRect();
    fullParallax((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
  }
  useEffect(() => { // phone tilt drives full parallax on both axes
    if (size !== 'hero') return undefined;
    let baseG = null, baseB = null;
    const onOrient = e => {
      if (e.gamma == null && e.beta == null) return;
      if (baseG == null) { baseG = e.gamma || 0; baseB = e.beta || 0; }
      fullParallax(((e.gamma || 0) - baseG) / 18, ((e.beta || 0) - baseB) / 18);
    };
    window.addEventListener('deviceorientation', onOrient);
    return () => window.removeEventListener('deviceorientation', onOrient);
  }, [size]);
  function talk() {
    if (suppressClick.current) { suppressClick.current = false; return; }
    setReaction(reactionFor('tap')); setTimeout(() => setReaction(null), 900);
    if (onTalk) onTalk(); else openImaChat();
  }
  function onPointerDown(e) {
    if (!canMove) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture?.(e.pointerId);
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      gesture.current = { kind: 'pinch', start: { ...pinchStart(placement, a, b), ox: placement.x, oy: placement.y } };
      return;
    }
    gesture.current = { kind: 'pending', sx: e.clientX, sy: e.clientY, ox: placement.x, oy: placement.y, yaw: placement.yaw ?? 0, pitch: placement.pitch ?? 0 };
  }
  function onPointerMove(e) {
    parallax(e);
    if (!canMove || !pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    if (!g) return;
    if (g.kind === 'pinch' && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      setPlacement(p => ({ ...p, ...pinchTransform(g.start, a, b) }));
      suppressClick.current = true;
      return;
    }
    const dx = e.clientX - g.sx, dy = e.clientY - g.sy;
    if (classifyGesture(dx, dy) === 'drag') {
      g.kind = 'drag';
      if (e.shiftKey) setPlacement(p => ({ ...p, ...clampOffset({ x: g.ox + dx, y: g.oy + dy }, homeRect(), viewport()) }));
      else setPlacement(p => ({ ...p, ...turnFromDrag(g, dx, dy) })); // horizontal drag turns her left/right in 3D
    }
  }
  function onPointerUp(e) {
    pointers.current.delete(e.pointerId);
    const g = gesture.current;
    if (!g) return;
    if (g.kind === 'drag') {
      suppressClick.current = true;
      setPlacement(p => ({ ...p, ...clampOffset(snapOffset(p, homeRect(), viewport()), homeRect(), viewport()) }));
      // rotation reset: she returns to face you, like a living character
      /* stays at the angle Ori turned her to; double-tap/reset returns (2026-12-26) */
    } else if (g.kind === 'pending') {
      const now = Date.now();
      if (isDoubleTap(lastTapAt.current, now)) {
        suppressClick.current = true;
        setPlacement(p => ({ ...p, yaw: 0, pitch: 0 })); setReaction(reactionFor('double-tap')); setTimeout(() => setReaction(null), 1600);
        lastTapAt.current = 0;
      } else lastTapAt.current = now;
    }
    if (pointers.current.size === 0) gesture.current = null;
  }
  function onKeyDown(e) {
    if (!canMove) return;
    const next = keyboardPlacement(placement, e.key, e.shiftKey);
    if (next) {
      e.preventDefault();
      setPlacement({ ...next, ...clampOffset(next, homeRect(), viewport()) });
    }
  }
  return (
    <span className="ima-avatar-wrap" data-caption-attached="below-circle" style={canMove ? { transform: `translate(${placement.x}px, ${placement.y}px)` } : undefined}>
      <button
        ref={ref} type="button"
        className={`ima-avatar ima-avatar-${size} state-${safeState} mood-${expr.mood} scene-${sceneName}${adornment !== 'none' ? ` adorn-${adornment}` : ''}${blinking ? ' is-blinking' : ''}${awake ? ' is-awake' : ''}${shownReaction ? ` react-${shownReaction}` : ''}${expr.comfortGlow ? ' comfort-glow' : ''}${canMove ? ' ima-avatar-movable' : ''}${scene2.mode==='hologram' ? ' mode-hologram' : ''}`}
        style={{ '--ima-aura-a': expr.aura[0], '--ima-aura-b': expr.aura[1], '--ima-glow': expr.glow, '--ima-particle': expr.particle, ...(canMove ? { transform: `scale(${placement.scale})`, '--ima-yaw': '0deg' /* sphere mesh turns; flat photo must not coin-flip */, '--ima-pitch': `${placement.pitch ?? 0}deg`, '--ima-parallax': `${Math.sin((placement.yaw ?? 0) * Math.PI / 180) * -14}px`, '--ima-parallax-x': `${Math.sin((placement.yaw ?? 0) * Math.PI / 180) * -16}px`, '--ima-parallax-y': `${Math.sin((placement.pitch ?? 0) * Math.PI / 180) * -16}px` } : {}) }}
        data-character-id="ima-canonical"
        data-avatar-renderer="interactive-shell-awaiting-rigged-3d"
        data-avatar-state={safeState} data-avatar-mood={expr.mood} data-avatar-scene={sceneName}
        data-avatar-placement={canMove ? `${Math.round(placement.x)},${Math.round(placement.y)},${placement.scale.toFixed(2)},yaw${Math.round(placement.yaw ?? 0)},pitch${Math.round(placement.pitch ?? 0)}` : undefined}
        data-avatar-3d="depth-mesh-2.5d" data-lenticular="angle-views" data-full-parallax="sides-above-below-no-glasses" data-angle-view={Math.round((((placement.yaw??0)%360)+360)%360/45)%8} data-view={Math.abs(((placement.yaw ?? 0) % 360 + 360) % 360) > 135 && Math.abs(((placement.yaw ?? 0) % 360 + 360) % 360) < 225 ? 'back' : (Math.abs(placement.yaw ?? 0) > 45 ? 'side' : 'front')} data-mode={scene2.mode||'real'} data-doodle-date={doodle.date} data-doodle-space={doodle.space} data-doodle-accent={doodle.accent} data-tech-tier={techTier} data-fullbody={fullBody ? 'true' : undefined} data-headphones={scene2.headphones ? 'on' : 'off'} data-laptop={scene2.laptop ? 'open' : 'closed'} data-space={scene2.space} data-device={scene2.device||undefined} data-software={scene2.software||undefined}
        aria-label={`${customName || t('name')} — ${stateLabel}. ${t('talkToIma')}${canMove ? `. ${t('avatarMoveHint')}` : ''}`}
        title={t('talkToIma')}
        onClick={talk}
        onPointerDown={onPointerDown} onPointerMove={onPointerMove}
        onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
        onContextMenu={e => e.preventDefault()}
        onKeyDown={onKeyDown}
        onPointerLeave={() => { ref.current?.style.setProperty('--ima-tilt-x', '0deg'); ref.current?.style.setProperty('--ima-tilt-y', '0deg'); }}
      >
        <span className="ima-lenticular-strips" aria-hidden="true" style={{backgroundPositionX:`${((placement.yaw??0)%360)}px`,backgroundPositionY:`${((placement.pitch??0)%360)}px`}} /><span className="ima-avatar-aura" aria-hidden="true" /><span className="ima-avatar-shadow" aria-hidden="true" /><span className="ima-avatar-depth" aria-hidden="true" /><span className="ima-avatar-hairlight" aria-hidden="true" />
        {fullBody ? (
          <span className={`ima-fullbody${scene2.headphones ? ' has-headphones' : ''}${scene2.laptop ? ' has-laptop' : ''}${scene2.typing ? ' is-typing' : ''}${scene2.nod ? ' is-nodding' : ''}${scene2.stretch ? ' is-stretching' : ''}${scene2.asleep ? ' is-asleep' : ''}`} aria-hidden="true">
            <span className={`ima-space-backdrop space-${scene2.space} wardrobe-${scene2.wardrobe}`} aria-hidden="true" />
            <canvas ref={depthCanvasRef} className={`ima-depth-canvas${depthReady ? ' is-ready' : ''}`} width="600" height="600" aria-hidden="true" />
            <img className={`ima-body-photo${depthReady ? ' depth-covered' : ''}`} src={bodySrc} fetchPriority="high" loading="eager" decoding="async" data-body-asset={personal ? scene2.asset : 'canonical-outside-app'} data-canonical-image={personal ? 'personal-after-google-chat' : 'outside-app'} data-space={scene2.space} data-wardrobe={scene2.wardrobe} alt="" draggable="false" />
            {scene2.orbit.map((item,i)=>(<span key={item} className={`ima-orbit ima-orbit-${i}`} data-connecting={item} aria-hidden="true">{orbitLabel(item,lang)}</span>))}
            {scene2.asleep ? <span className="ima-zzz" aria-hidden="true">z z</span> : null}
          </span>
        ) : (faceFailed ? <span className="ima-avatar-face ima-avatar-face-missing" role="img" aria-label={t('name')}>{t('name')}</span> : <img className="ima-avatar-face ima-canonical-character" src={faceSrc} srcSet={`${IMA_CHARACTER.faceImageUrl} 1x, ${IMA_CHARACTER.faceImage2xUrl} 2x`} onError={onFaceError} data-face-source="heygen-canonical-face" alt="" draggable="false" />)}
        {size==='hero' ? <span className="ima-doodle-badge" data-doodle-badge={doodle.date}>{doodle.prop!=='none'?doodle.prop:doodle.accent}</span> : null}
        {activity ? <span className="ima-avatar-activity">{activity}</span> : null}
        {reminderDue ? <span className="ima-avatar-badge" aria-label={t('avatarReminder')}>●</span> : null}
        {improvedToday ? <span className="ima-avatar-sparkle" aria-label={t('avatarImprovedToday')}>✦</span> : null}
        {expr.waveform ? <span className="ima-avatar-wave" aria-hidden="true"><i /><i /><i /><i /><i /></span> : null}
        {shownReaction === 'heart' ? <span className="ima-avatar-heart" aria-hidden="true">♥</span> : null}
        {shownReaction === 'celebrate' ? <span className="ima-avatar-confetti" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</span> : null}
      </button>
      {welcomeBack && safeState === 'idle' ? <span className="ima-avatar-bubble ima-caption-below" aria-live="polite">{t('avatarWelcomeBack')}</span>
        : proactive ? <span className="ima-avatar-bubble ima-caption-below" aria-live="polite">{t(proactive === 'reminder' ? 'avatarReminder' : 'avatarImprovedToday')}<button type="button" className="ima-avatar-bubble-x" aria-label={t('avatarDismiss')} onClick={e => { e.stopPropagation(); setBubbleDismissed(true); }}>×</button></span>
         : shownReaction === 'comfort' ? <span className="ima-avatar-bubble ima-caption-below" aria-live="polite">{t('avatarComfort')}</span>
        : <span className="ima-avatar-bubble ima-live-caption ima-caption-below" aria-live="polite" data-live-caption={safeState}>{caption}</span>}
    </span>
  );
}
export default ImaAvatar;
