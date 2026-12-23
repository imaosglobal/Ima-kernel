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

registerContinuity();
scheduleDeviceHealth();
startImaUpdatePlane();
initializeImaAnalytics();
captureInstallPrompt();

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

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
// Skip link, chat live region and field labels until PublicApp.jsx
// carries them natively (see accessibility.js).
enhanceAccessibility();
