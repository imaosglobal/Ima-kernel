import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './PublicApp';
import './index.css';
import './App.css';
import './accessibility.css';
import './world.css';
import { enhanceAccessibility } from './accessibility';
import { registerContinuity } from './services/deviceContinuity';
import { scheduleDeviceHealth } from './services/deviceHealth';
import { startImaUpdatePlane } from './services/updateCoordinator';
import { initializeImaAnalytics } from './services/analytics';
import { captureInstallPrompt } from './imaInstall';
import { startOtaCompletion } from './imaOtaUpdate';

registerContinuity();
scheduleDeviceHealth();
startImaUpdatePlane();
initializeImaAnalytics();
captureInstallPrompt();
startOtaCompletion({ canReload: () => !document.querySelector('textarea:focus, input:focus') && !window.speechSynthesis?.speaking });

if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('/Ima-kernel/sw.js', { scope: '/Ima-kernel/', updateViaCache: 'none' });
      await registration.update();
      if (registration.waiting) registration.waiting.postMessage({ type: 'SKIP_WAITING' });
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing;
        if (!worker) return;
        worker.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) {
            worker.postMessage({ type: 'SKIP_WAITING' });
          }
        });
      });
      if (navigator.serviceWorker.controller) {
        window.dispatchEvent(new Event('ima-service-worker-ready'));
      }
    } catch (error) {
      console.warn('IMA service worker update failed', error);
    }
  });
}

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  window.__imaInstallPrompt = event;
  window.dispatchEvent(new Event('ima-install-available'));
});

window.addEventListener('appinstalled', () => {
  window.__imaInstallPrompt = null;
  window.__imaBeforeInstall = null;
  window.dispatchEvent(new Event('ima-install-completed'));
});

// If rendering ever fails, she shows a retry gate — not a blank page
// and not a brochure about her (Ori 2026-12-26). Sign-in is preserved.
class EntryBoundary extends React.Component {
  constructor(props) { super(props); this.state = { failed: false, message: '' }; }
  static getDerivedStateFromError(error) { return { failed: true, message: String(error && error.message || error) }; }
  componentDidCatch(error) {
    console.error('IMA entry render failed', error);
    // Record the real cause for diagnosis, and self-heal once: a stale
    // service worker/cache after a deploy is the known cause of a render
    // crash loop in the installed app (Ori 2026-12-26). One automatic
    // hard recovery per session; never a reload loop.
    try { localStorage.setItem('ima-last-boot-error', JSON.stringify({ at: new Date().toISOString(), message: String(error && error.message || error) })); } catch (e) { /* private mode */ }
    try {
      if (!sessionStorage.getItem('ima-boot-recovered') && window.__imaHardRetry) {
        sessionStorage.setItem('ima-boot-recovered', '1');
        window.__imaHardRetry();
      }
    } catch (e) { /* storage unavailable: manual retry below */ }
  }
  render() {
    if (!this.state.failed) return this.props.children;
    const he = (document.documentElement.lang || '').startsWith('he');
    return (
      <main style={{ maxWidth: 640, margin: '18vh auto 0', padding: '0 20px', textAlign: 'center', fontFamily: 'system-ui,sans-serif', lineHeight: 1.7, color: '#3d2c52' }}>
        <p>{he ? 'אמא לא נטענה הפעם.' : 'IMA did not load this time.'}</p>
        <p dir="ltr" style={{ fontSize: '.72rem', opacity: .75 }}>{'path=render-crash | ' + this.state.message}</p>
        <button type="button" onClick={() => (window.__imaHardRetry ? window.__imaHardRetry() : location.reload())}>{he ? 'נסו שוב' : 'Try again'}</button>
        <br />
        <button type="button" style={{ marginTop: 10 }} onClick={() => (window.__imaFullReset ? window.__imaFullReset() : location.reload())}>{he ? 'איפוס מלא (כניסה מחדש)' : 'Full reset (sign in again)'}</button>
      </main>
    );
  }
}
ReactDOM.createRoot(document.getElementById('root')).render(<EntryBoundary><App /></EntryBoundary>);
// Boot-ok only after a real paint without the loading shell — setting
// it synchronously after render() proved nothing (render is async).
requestAnimationFrame(() => requestAnimationFrame(() => {
  try {
    if (!document.getElementById('ima-entry-loading')) {
      localStorage.setItem('ima-last-boot-ok', new Date().toISOString());
      localStorage.removeItem('ima-last-boot-error');
    }
  } catch (e) { /* private mode */ }
}));
// Skip link, chat live region and field labels until PublicApp.jsx
// carries them natively (see accessibility.js).
enhanceAccessibility();
