// IMA accessibility bridge.
//
// PublicApp.jsx (the live entry) currently ships without a skip link, a
// live region for chat replies, or programmatic labels on the composer /
// feedback fields (placeholder only). PR #197 is editing PublicApp.jsx, so
// instead of conflicting with it this module applies the missing semantics
// from main.jsx and keeps them applied across React re-renders.
//
// This is a bridge, not the destination: once PublicApp.jsx carries these
// attributes natively, delete this file and its call in main.jsx.
// It only sets attributes/text that are missing or wrong; it never moves
// focus, never intercepts keys, and is a no-op outside the browser.

const LABELS = {
  he: {
    skip: 'דילוג לתוכן העיקרי',
    nav: 'ניווט עיקרי',
    chatLog: 'השיחה עם אמא',
    composer: 'הודעה לאמא',
    feedback: 'משוב לשיפור אמא',
    language: 'שפה',
  },
  en: {
    skip: 'Skip to main content',
    nav: 'Main navigation',
    chatLog: 'Conversation with IMA',
    composer: 'Message IMA',
    feedback: 'Feedback to improve IMA',
    language: 'Language',
  },
};

function labels() {
  const lang = (document.documentElement.lang || 'he').toLowerCase();
  return lang.startsWith('he') ? LABELS.he : LABELS.en;
}

function setAttr(el, name, value) {
  if (el && el.getAttribute(name) !== value) el.setAttribute(name, value);
}

function apply() {
  const t = labels();

  // Skip link: first focusable element, targets <main id="ima-main">.
  let skip = document.querySelector('.ima-skip-link');
  if (!skip) {
    skip = document.createElement('a');
    skip.className = 'ima-skip-link';
    skip.href = '#ima-main';
    document.body.prepend(skip);
  }
  if (skip.textContent !== t.skip) skip.textContent = t.skip;

  const main = document.querySelector('main');
  if (main) {
    setAttr(main, 'id', 'ima-main');
    setAttr(main, 'tabindex', '-1');
  }

  // Landmarks / names that screen readers announce.
  setAttr(document.querySelector('.site-header nav'), 'aria-label', t.nav);
  const select = document.querySelector('.header-right select');
  if (select) setAttr(select, 'aria-label', t.language);

  // Chat replies must be announced: role=log is an implicit polite live
  // region. tabindex=0 makes the scrollable history keyboard-scrollable.
  const messages = document.querySelector('.messages, .chat-messages');
  if (messages) {
    setAttr(messages, 'role', 'log');
    setAttr(messages, 'aria-live', 'polite');
    setAttr(messages, 'aria-label', t.chatLog);
    setAttr(messages, 'tabindex', '0');
  }

  // Placeholder is not a label (WCAG 3.3.2 / 4.1.2): name both fields.
  const composer = document.querySelector('.composer textarea, .chat-composer input');
  if (composer && !composer.getAttribute('aria-label')) {
    setAttr(composer, 'aria-label', composer.getAttribute('placeholder') || t.composer);
  }
  const feedback = document.querySelector('.feedback-strip input, .feedback-box textarea');
  if (feedback && !feedback.getAttribute('aria-label')) {
    setAttr(feedback, 'aria-label', feedback.getAttribute('placeholder') || t.feedback);
  }

  // Sign-in errors and character state are status changes: announce them
  // from a small live region, not from the whole hologram stage (which
  // contains the speak button and the character image).
  document.querySelectorAll('.auth-error').forEach((el) => setAttr(el, 'role', 'alert'));
  document.querySelectorAll('.holo-state').forEach((el) => setAttr(el, 'role', 'status'));
  document.querySelectorAll('.holo-stage[aria-live]').forEach((el) => {
    el.removeAttribute('aria-live');
    el.removeAttribute('aria-label');
  });

  // Decorative only: presence dots, rings, particles, and logo images that
  // sit next to the same name in text inside the same link.
  document
    .querySelectorAll('.online-dot, .status-pulse, .holo-ring, .holo-particles')
    .forEach((el) => setAttr(el, 'aria-hidden', 'true'));
  document.querySelectorAll('.brand img, .campaign-strip img').forEach((img) => {
    if (img.getAttribute('alt') !== '') img.setAttribute('alt', '');
    setAttr(img, 'aria-hidden', 'true');
  });
}

export function enhanceAccessibility() {
  if (typeof document === 'undefined' || !document.body) return;
  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      apply();
    });
  };
  apply();
  // React re-renders replace nodes (chat, language switch): re-apply.
  // childList only — our own attribute writes must not retrigger us.
  new MutationObserver(schedule).observe(document.body, {
    childList: true,
    subtree: true,
  });
  // Language switch flips <html lang/dir> in PublicApp: relabel.
  new MutationObserver(schedule).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang'],
  });
}
