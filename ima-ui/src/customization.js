// IMA rename/relook personalization (Ori, planned from the start,
// implemented 2026-12-19). Each person may give IMA their own name for
// her and choose her look; the canonical HeyGen character stays the
// default and her identity stays IMA. Persisted per device, no tracking.
export const CUSTOMIZATION_KEY = 'ima-customization-v1';
export const LOOKS = ['canonical']; // ONE look (Ori 2026-12-26): change only through chat
export const DEFAULT_CUSTOMIZATION = { name: '', look: 'canonical' };

export function loadCustomization(storage) {
  try {
    const raw = (storage || localStorage).getItem(CUSTOMIZATION_KEY);
    if (!raw) return { ...DEFAULT_CUSTOMIZATION };
    const parsed = JSON.parse(raw);
    return {
      name: typeof parsed.name === 'string' ? parsed.name.slice(0, 40) : '',
      look: LOOKS.includes(parsed.look) ? parsed.look : 'canonical',
    };
  } catch {
    return { ...DEFAULT_CUSTOMIZATION };
  }
}

export function saveCustomization(value, storage) {
  const clean = {
    name: String(value?.name || '').slice(0, 40),
    look: LOOKS.includes(value?.look) ? value.look : 'canonical',
  };
  try {
    (storage || localStorage).setItem(CUSTOMIZATION_KEY, JSON.stringify(clean));
  } catch { /* persistence is best-effort */ }
  return clean;
}

export function displayName(customization, fallback) {
  const name = String(customization?.name || '').trim();
  return name || fallback;
}
