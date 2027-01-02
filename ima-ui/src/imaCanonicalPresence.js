// Canonical presence (Ori 2026-12-29, screenshots): the images were not
// identical — site oval space/headphones, app icon outside, Facebook
// face. Rule now: EVERYTHING is the image outside the app (the app
// icon), always; other surfaces align that same image to their place.
// A personal scene (space etc.) exists only after a valid Google
// sign-in AND a chat change by that person — never on the public site.
// She never exceeds the circle behind her, no text inside the circle,
// drag the circle edge to float her anywhere (Android floating icon),
// drag on her to turn her in 3D by finger angle (depth shell, honest:
// no rigged model yet). Facebook: same image, upload only after Ori
// sees the exact candidate.
import './imaCanonicalPresence.css';

export const IMA_CANONICAL_IMAGE = '/Ima-kernel/icons/ima-character-20261229-512.png';
const FLOAT_KEY = 'ima-avatar-floating-v1';

export function personalSceneAllowed(storage) {
  try {
    const user = storage?.getItem('ima-google-user');
    const living = JSON.parse(storage?.getItem('ima-living-character-v1') || '{}');
    return Boolean(user && living && (living.space || living.wardrobe || living.device || living.software || living.props));
  } catch { return false; }
}

function applyCanonical(root = document) {
  const personal = personalSceneAllowed(window.localStorage);
  root.querySelectorAll('.ima-avatar-hero .ima-body-photo,.ima-avatar-bar .ima-body-photo').forEach(img => {
    if (!personal && !img.src.endsWith(IMA_CANONICAL_IMAGE)) img.src = IMA_CANONICAL_IMAGE;
    img.dataset.canonicalImage = personal ? 'personal-after-google-chat' : 'outside-app';
  });
  // Caption truth guard: a stored scene label ("מתחברת לחללית") is
  // not her live state. Public caption says only what she does now.
  if (!personal) root.querySelectorAll('.ima-live-caption').forEach(el => {
    if (/מתחברת ל|Connecting to/.test(el.textContent || '')) el.textContent = (document.documentElement.lang || '').startsWith('he') ? 'כאן איתך' : 'Here with you';
  });
  root.querySelectorAll('.ima-avatar-brand .ima-avatar-face,.ima-avatar-chat .ima-avatar-face').forEach(img => {
    if (!img.src.endsWith(IMA_CANONICAL_IMAGE)) { img.removeAttribute('srcset'); img.src = IMA_CANONICAL_IMAGE; }
    img.dataset.canonicalImage = 'outside-app';
  });
  // Angle-set full parallax lives in ImaAvatar (glued views). This guard
  // only marks containment; it must never transform her photo itself —
  // that fight caused coin/pupil flicker (Ori 2026-12-29).
  root.querySelectorAll('.ima-avatar-hero,.ima-avatar-bar').forEach(el => {
    el.dataset.canonicalCircle = 'contained';
    el.dataset.angleSet = 'glued-25-views';
  });
}

function loadFloat() { try { return JSON.parse(localStorage.getItem(FLOAT_KEY) || 'null'); } catch { return null; } }
// The drag unit is the WRAP (circle + caption under it), never the
// circle alone — moving only the button left the caption behind
// (Ori dragged it himself, 2026-12-29: "גררתי זה לא קורה").
function dragUnit(el) { return el?.closest?.('.ima-avatar-wrap') || el; }
function applyFloat(el) {
  const unit = dragUnit(el); if (!unit) return;
  if (el !== unit) el.style.translate = ''; // heal old circle-only offset
  const f = loadFloat(); if (!f) return;
  unit.style.translate = `${f.x}px ${f.y}px`;
}

export function startCanonicalPresence() {
  if (typeof document === 'undefined') return;
  const run = () => { applyCanonical(); document.querySelectorAll('.ima-avatar-hero,.ima-avatar-bar').forEach(applyFloat); };
  run();
  new MutationObserver(run).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'data-avatar-placement'] });
  // Floating drag: grab the circle edge (outer ring) and move her
  // anywhere on screen, like an Android floating icon. Dragging her
  // center keeps the existing finger turn. Position persists locally.
  document.addEventListener('pointerdown', e => {
    const el = e.target.closest?.('.ima-avatar-hero,.ima-avatar-bar');
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const dist = Math.hypot(dx, dy), radius = Math.min(r.width, r.height) / 2;
    if (dist < radius * 0.72) return; // center: turn her
    e.preventDefault(); e.stopPropagation();
    const unit = dragUnit(el);
    const ur = unit.getBoundingClientRect(); // circle + caption together
    const start = { x: e.clientX, y: e.clientY, ...(loadFloat() || { x: 0, y: 0 }) };
    el.classList.add('is-floating-drag'); unit.classList.add('is-floating-drag');
    const home = { left: ur.left - start.x, right: ur.right - start.x, top: ur.top - start.y, bottom: ur.bottom - start.y };
    const move = ev => {
      const nx = Math.max(-home.left, Math.min(window.innerWidth - home.right, start.x + ev.clientX - e.clientX));
      const ny = Math.max(-home.top, Math.min(window.innerHeight - home.bottom, start.y + ev.clientY - e.clientY));
      unit.style.translate = `${nx}px ${ny}px`;
      unit.dataset.floatX = nx; unit.dataset.floatY = ny;
    };
    const up = () => {
      document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up);
      el.classList.remove('is-floating-drag'); unit.classList.remove('is-floating-drag');
      try { localStorage.setItem(FLOAT_KEY, JSON.stringify({ x: Number(unit.dataset.floatX || 0), y: Number(unit.dataset.floatY || 0) })); } catch { /* best-effort */ }
    };
    document.addEventListener('pointermove', move); document.addEventListener('pointerup', up);
  }, true);
}
