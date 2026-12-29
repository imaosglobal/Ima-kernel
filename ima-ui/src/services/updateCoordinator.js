const ROOT = '/Ima-kernel/';
const VERSION_URL = ROOT + 'ota/manifest.json';

function currentVersion() {
  return document.querySelector('meta[name="ima-build-version"]')?.content || '';
}

function reloadToVersion(version) {
  if (!version || !currentVersion() || version === currentVersion()) return false;
  const target = ROOT + '?v=' + encodeURIComponent(version);
  if (location.href === target) return false;
  // Guard prevents a reload loop, but only briefly: if the CDN had not
  // served the new index yet (Ori 2026-12-29, fix merged but his phone
  // kept the old bundle), retry after a minute instead of giving up
  // for the whole session.
  const key = 'ima-last-auto-update';
  try {
    const prev = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (prev?.version === version && Date.now() - (prev.at || 0) < 60000) return false;
    sessionStorage.setItem(key, JSON.stringify({ version, at: Date.now() }));
  } catch { /* storage unavailable: still update */ }
  location.replace(target);
  return true;
}

export async function checkForImaUpdate() {
  try {
    const response = await fetch(VERSION_URL + '?ts=' + Date.now(), {
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache' },
    });
    if (!response.ok) return { updated: false, checked: false };
    const payload = await response.json();
    return { updated: reloadToVersion(payload?.webVersion), checked: true, version: payload?.webVersion || '' };
  } catch {
    return { updated: false, checked: false };
  }
}

export function startImaUpdatePlane() {
  const run = () => { void checkForImaUpdate(); };
  window.addEventListener('load', run, { once: true });
  // Keep installed/open IMA clients current without asking the user to reinstall.
  const interval = window.setInterval(run, 5 * 60 * 1000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') run();
  });
  return () => window.clearInterval(interval);
}
