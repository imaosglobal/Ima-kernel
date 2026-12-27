// OTA completion (Ori 2026-12-27): the update mechanism existed but
// only half worked. Service worker is network-first + skipWaiting +
// registration.update() on load, so a REOPENED app gets the new
// version. An app left OPEN kept the old bundle: no controllerchange
// reload, no periodic check. This closes that gap, gently: reload
// once when a new worker takes control, and check hourly + on
// visibility return. Never reload while she is speaking/typing:
// caller passes canReload; if false, retry on next visibility.
export function startOtaCompletion({ canReload = () => true } = {}) {
  if (!('serviceWorker' in navigator)) return () => {};
  let reloaded = false;
  const onControllerChange = () => {
    if (reloaded || !canReload()) return;
    reloaded = true;
    location.reload();
  };
  navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
  const check = async () => {
    try {
      const reg = await navigator.serviceWorker.getRegistration('/Ima-kernel/');
      await reg?.update();
    } catch { /* offline: next check retries */ }
  };
  const timer = setInterval(check, 60 * 60 * 1000);
  const onVisible = () => { if (document.visibilityState === 'visible') check(); };
  document.addEventListener('visibilitychange', onVisible);
  return () => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', onVisible);
    navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
  };
}
