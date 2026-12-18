// IMA device & future adaptation layer.
// One IMA, every surface: the same identity, memory, language and currency
// follow the person; only the presentation tier adapts to the device in
// front of them — phone, tablet, desktop, TV, watch, foldable, XR glasses,
// car (voice-first), low-bandwidth/offline, and accessibility devices.
// See docs/IMA_DEVICE_FUTURE.md for the matrix and truth status per tier.
export const TIERS = ['watch', 'phone', 'tablet', 'desktop', 'tv', 'xr', 'voice'];

const TIER_BUDGETS = {
  // Performance budgets per tier (initial JS+CSS gzip target, image cap,
  // ambient motion). Budgets are guardrails for future work, measured in CI
  // where possible; they are not claims about the current bundle.
  watch: { jsCssGzipKb: 120, imageKb: 60, motion: 'none', targetsPx: 48 },
  phone: { jsCssGzipKb: 350, imageKb: 250, motion: 'subtle', targetsPx: 44 },
  tablet: { jsCssGzipKb: 450, imageKb: 400, motion: 'subtle', targetsPx: 44 },
  desktop: { jsCssGzipKb: 600, imageKb: 600, motion: 'full', targetsPx: 40 },
  tv: { jsCssGzipKb: 600, imageKb: 800, motion: 'subtle', targetsPx: 64 },
  xr: { jsCssGzipKb: 500, imageKb: 500, motion: 'spatial', targetsPx: 64 },
  voice: { jsCssGzipKb: 120, imageKb: 0, motion: 'none', targetsPx: 72 },
};

// Pure classification, unit-tested across the viewport matrix.
// caps: { width, height, pointerCoarse, hoverNone, segments, xr, voiceFirst }
export function classifyTier(caps = {}) {
  const width = Number(caps.width) || 0;
  if (caps.voiceFirst) return 'voice';
  if (caps.xr) return 'xr';
  if (width > 0 && width <= 320) return 'watch';
  if (width <= 600) return 'phone';
  if (width <= 1024) return 'tablet';
  // Large screen with no hover / coarse-or-remote pointer reads as TV.
  if (width >= 1600 && (caps.hoverNone || caps.pointerCoarse)) return 'tv';
  if (width >= 1920) return 'tv';
  return 'desktop';
}

export function tierBudget(tier) {
  return TIER_BUDGETS[tier] || TIER_BUDGETS.phone;
}

function readOverride() {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('ima_tier');
    if (TIERS.includes(fromUrl)) {
      localStorage.setItem('ima-tier-override', fromUrl);
      return fromUrl;
    }
    const stored = localStorage.getItem('ima-tier-override');
    return TIERS.includes(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function detectCapabilities() {
  const mq = (q) => window.matchMedia?.(q).matches === true;
  const connection = navigator.connection || {};
  return {
    width: window.innerWidth,
    height: window.innerHeight,
    dpr: window.devicePixelRatio || 1,
    pointerCoarse: mq('(pointer: coarse)'),
    pointerFine: mq('(pointer: fine)'),
    hoverNone: mq('(hover: none)'),
    reducedMotion: mq('(prefers-reduced-motion: reduce)'),
    reducedData: mq('(prefers-reduced-data: reduce)') || connection.saveData === true,
    forcedColors: mq('(forced-colors: active)'),
    segments: mq('(horizontal-viewport-segments: 2)') ? 2 : 1,
    foldable: mq('(horizontal-viewport-segments: 2)') || mq('(vertical-viewport-segments: 2)'),
    standalone: mq('(display-mode: standalone)'),
    online: navigator.onLine !== false,
    effectiveType: connection.effectiveType || null,
    voiceInput: Boolean(window.SpeechRecognition || window.webkitSpeechRecognition),
    voiceOutput: Boolean(window.speechSynthesis),
    touch: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
    // Gaze/eye-tracking has no standard web API yet; XR input covers it
    // where present. Reported honestly as unknown, never faked.
    gaze: 'unknown',
    language: navigator.language || null,
    languages: navigator.languages || [],
  };
}

// Presence continuity: language/currency/session choices made on one device
// are the same IMA on the next. Keys shared with localization + chat.
export function readContinuityPrefs() {
  const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  return {
    language: get('ima-language') || navigator.language || null,
    currency: get('ima-currency') || null,
    session: get('ima-session') || null,
    place: get('ima-place') || null, // last world place: chat/store/community
  };
}

let current = null;

export function applyDeviceExperience() {
  const caps = detectCapabilities();
  const override = readOverride();
  const tier = override || classifyTier(caps);
  const root = document.documentElement;
  root.dataset.imaTier = tier;
  root.dataset.imaPointer = caps.pointerCoarse ? 'coarse' : 'fine';
  root.dataset.imaMotion = caps.reducedMotion ? 'reduced' : tierBudget(tier).motion;
  root.dataset.imaData = caps.reducedData || ['slow-2g', '2g'].includes(caps.effectiveType) ? 'saver' : 'full';
  root.dataset.imaOnline = caps.online ? 'online' : 'offline';
  if (caps.foldable) root.dataset.imaFoldable = 'true';
  if (caps.forcedColors) root.dataset.imaForcedColors = 'true';
  root.style.setProperty('--ima-target-px', `${tierBudget(tier).targetsPx}px`);
  current = { tier, caps, budget: tierBudget(tier), prefs: readContinuityPrefs() };
  window.__imaDeviceExperience = current;
  window.dispatchEvent(new CustomEvent('ima-device-experience', { detail: current }));

  // WebXR is async and permission-gated; probe support without entering XR.
  // Until a spatial scene ships, XR tier = spatial-ready layout fallback.
  if (navigator.xr?.isSessionSupported) {
    navigator.xr.isSessionSupported('immersive-ar')
      .then((ar) => { root.dataset.imaXr = ar ? 'ar' : 'none'; })
      .catch(() => { root.dataset.imaXr = 'none'; });
  } else {
    root.dataset.imaXr = 'none';
  }
  // Battery saver: calm the world when the device is nearly empty.
  navigator.getBattery?.().then((battery) => {
    const update = () => {
      root.dataset.imaBattery = !battery.charging && battery.level <= 0.2 ? 'low' : 'ok';
    };
    battery.addEventListener?.('levelchange', update);
    update();
  }).catch(() => {});
  return current;
}

export function registerDeviceExperience() {
  applyDeviceExperience();
  let raf = 0;
  const reapply = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(applyDeviceExperience);
  };
  window.addEventListener('resize', reapply);
  window.addEventListener('orientationchange', reapply);
  window.addEventListener('online', reapply);
  window.addEventListener('offline', reapply);
  return current;
}

export function getDeviceExperience() {
  return current;
}
