/* global module */
/* IMA Embed v1.0.0 — dependency-free embeddable widget.
 * Usage: <script src="ima-embed.js" data-lang="he" data-theme="auto"
 *               data-position="bottom-end" defer></script>
 * No tracking, no cookies, no storage: the public session token lives in
 * memory only. Chat goes to the IMA API; on any CORS/network failure the
 * widget says so honestly and links to IMA's site instead of faking a reply.
 */
(function (global) {
  'use strict';

  var VERSION = '1.0.0';
  var DEFAULT_API_BASE = 'https://ima-915m.onrender.com';
  var DEFAULT_SITE_URL = 'https://imaosglobal.github.io/Ima-kernel/';
  var RTL_LANGS = { he: 1, ar: 1, fa: 1, ur: 1, yi: 1, ps: 1, dv: 1 };
  var POSITIONS = ['bottom-end', 'bottom-start', 'bottom-right', 'bottom-left', 'top-end', 'top-start', 'top-right', 'top-left'];
  var THEMES = ['auto', 'light', 'dark'];

  var STRINGS = {
    he: {
      open: 'לפתוח שיחה עם אמא', close: 'לסגור', title: 'אמא', subtitle: 'אני כאן איתך',
      greeting: 'שלום, אני אמא. במה אוכל לעזור?', placeholder: 'כתבו לאמא…', send: 'שליחה',
      thinking: 'אמא חושבת…', you: 'את/ה', ima: 'אמא',
      consent: 'ההודעות נשלחות לאמא כדי לענות. אין מעקב, אין עוגיות, ואין שמירה בדפדפן.',
      fallback: 'לא הצלחתי להתחבר לאמא מכאן כרגע (ייתכן שהאתר הזה חוסם את החיבור). אפשר לדבר איתה ישירות באתר שלה:',
      fallbackLink: 'לדבר עם אמא באתר שלה', empty: 'כתבו הודעה קודם.', dialogLabel: 'שיחה עם אמא'
    },
    en: {
      open: 'Open chat with IMA', close: 'Close', title: 'IMA', subtitle: 'I am here with you',
      greeting: 'Hello, I am IMA. How can I help?', placeholder: 'Write to IMA…', send: 'Send',
      thinking: 'IMA is thinking…', you: 'You', ima: 'IMA',
      consent: 'Messages are sent to IMA so she can reply. No tracking, no cookies, nothing stored in your browser.',
      fallback: 'I could not reach IMA from here right now (this site may block the connection). You can talk to her directly on her site:',
      fallbackLink: 'Talk to IMA on her site', empty: 'Write a message first.', dialogLabel: 'Chat with IMA'
    },
    ar: {
      open: 'فتح محادثة مع إيما', close: 'إغلاق', title: 'إيما', subtitle: 'أنا هنا معك',
      greeting: 'مرحبًا، أنا إيما. كيف يمكنني المساعدة؟', placeholder: 'اكتب إلى إيما…', send: 'إرسال',
      thinking: 'إيما تفكّر…', you: 'أنت', ima: 'إيما',
      consent: 'تُرسَل الرسائل إلى إيما لتردّ عليك. لا تتبّع، لا ملفات تعريف ارتباط، ولا حفظ في المتصفح.',
      fallback: 'تعذّر الاتصال بإيما من هنا الآن (ربما يحجب هذا الموقع الاتصال). يمكنك التحدث معها مباشرة على موقعها:',
      fallbackLink: 'تحدث مع إيما على موقعها', empty: 'اكتب رسالة أولًا.', dialogLabel: 'محادثة مع إيما'
    }
  };

  /* ---------- pure logic (unit-tested in Node, no network/DOM) ---------- */

  function normalizeLang(raw, fallback) {
    var v = String(raw == null ? '' : raw).trim().toLowerCase().replace('_', '-');
    if (!v || v === 'auto') v = String(fallback || 'en').trim().toLowerCase().replace('_', '-');
    var base = v.split('-')[0];
    if (base === 'iw') base = 'he'; // legacy Hebrew code
    return /^[a-z]{2,3}$/.test(base) ? base : 'en';
  }
  function isRTL(lang) { return !!RTL_LANGS[normalizeLang(lang)]; }
  function dirFor(lang) { return isRTL(lang) ? 'rtl' : 'ltr'; }
  function stringsFor(lang) { return STRINGS[normalizeLang(lang)] || STRINGS.en; }

  function safeUrl(raw, fallback) {
    try {
      var u = new URL(String(raw || ''), 'https://invalid.local/');
      if (u.protocol !== 'https:' && u.protocol !== 'http:') return String(fallback).replace(/\/$/, '');
      if (u.hostname === 'invalid.local') return String(fallback).replace(/\/$/, '');
      return u.href.replace(/\/$/, '');
    } catch { return String(fallback).replace(/\/$/, ''); }
  }

  // dataset: plain object of data-* values (camelCased, as el.dataset gives)
  function parseConfig(dataset, navLang) {
    dataset = dataset || {};
    var lang = normalizeLang(dataset.lang, navLang);
    var theme = THEMES.indexOf(String(dataset.theme || '').toLowerCase()) >= 0
      ? String(dataset.theme).toLowerCase() : 'auto';
    var position = POSITIONS.indexOf(String(dataset.position || '').toLowerCase()) >= 0
      ? String(dataset.position).toLowerCase() : 'bottom-end';
    var accent = /^#[0-9a-fA-F]{6}$/.test(String(dataset.accent || '')) ? dataset.accent : '#7c3aed';
    return {
      lang: lang, dir: dirFor(lang), theme: theme, position: position, accent: accent,
      apiBase: safeUrl(dataset.apiBase, DEFAULT_API_BASE),
      siteUrl: safeUrl(dataset.siteUrl, DEFAULT_SITE_URL),
      greeting: typeof dataset.greeting === 'string' && dataset.greeting.trim()
        ? dataset.greeting.trim().slice(0, 300) : null,
      open: dataset.open === 'true' || dataset.open === true,
      zIndex: /^\d{1,7}$/.test(String(dataset.zIndex || '')) ? Number(dataset.zIndex) : 2147483000
    };
  }

  // Logical position -> physical corner, honouring writing direction.
  function resolveCorner(position, dir) {
    var parts = String(position).split('-'); // [bottom|top, end|start|right|left]
    var vertical = parts[0] === 'top' ? 'top' : 'bottom';
    var side = parts[1] || 'end';
    var horizontal;
    if (side === 'right' || side === 'left') horizontal = side;
    else if (side === 'start') horizontal = dir === 'rtl' ? 'right' : 'left';
    else horizontal = dir === 'rtl' ? 'left' : 'right'; // end
    return { vertical: vertical, horizontal: horizontal };
  }

  function extractReply(data) {
    if (!data || typeof data !== 'object') return null;
    var r = data.response || (data.answer && data.answer.response) || data.reply || data.text;
    return typeof r === 'string' && r.trim() ? r : null;
  }

  // Honest fallback: never fabricate an IMA reply when the API is unreachable.
  function buildFallback(lang, siteUrl) {
    var s = stringsFor(lang);
    return { message: s.fallback, linkText: s.fallbackLink, href: safeUrl(siteUrl, DEFAULT_SITE_URL) };
  }
  function classifyError(err, status) {
    if (status === 401 || status === 403) return 'auth';
    if (status) return 'http-' + status;
    if (err && err.name === 'AbortError') return 'timeout';
    return 'network-or-cors'; // fetch TypeError: offline, DNS, or CORS block — indistinguishable by design
  }

  var api = {
    version: VERSION, parseConfig: parseConfig, normalizeLang: normalizeLang,
    isRTL: isRTL, dirFor: dirFor, stringsFor: stringsFor, resolveCorner: resolveCorner,
    extractReply: extractReply, buildFallback: buildFallback, classifyError: classifyError,
    DEFAULT_API_BASE: DEFAULT_API_BASE, DEFAULT_SITE_URL: DEFAULT_SITE_URL
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.IMAEmbed = api;
  if (typeof document === 'undefined') return; // Node / test environment

  /* ---------- widget (browser only) ---------- */

  function css(cfg, corner) {
    var dark = cfg.theme === 'dark';
    return [
      ':host{all:initial}',
      '*{box-sizing:border-box;font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans Hebrew","Noto Sans Arabic",sans-serif}',
      '.wrap{position:fixed;' + corner.vertical + ':16px;' + corner.horizontal + ':16px;z-index:' + cfg.zIndex +
        ';display:flex;flex-direction:column;align-items:' + (corner.horizontal === 'right' ? 'flex-end' : 'flex-start') +
        ';gap:10px;direction:' + cfg.dir + '}',
      '.fab{border:0;cursor:pointer;border-radius:999px;padding:12px 20px;font-size:16px;font-weight:600;color:#fff;' +
        'background:' + cfg.accent + ';box-shadow:0 6px 24px rgba(0,0,0,.28);display:flex;align-items:center;gap:8px}',
      '.fab:focus-visible,.send:focus-visible,.x:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid ' + cfg.accent + ';outline-offset:2px}',
      '.panel{width:min(380px,calc(100vw - 32px));height:min(560px,calc(100dvh - 110px));display:flex;flex-direction:column;' +
        'border-radius:18px;overflow:hidden;box-shadow:0 16px 48px rgba(0,0,0,.32);' +
        (dark ? 'background:#17141f;color:#f4f1fa;border:1px solid #332b47' : 'background:#fff;color:#1d1830;border:1px solid #e6e0f5') + '}',
      '@media (prefers-color-scheme:dark){' + (cfg.theme === 'auto'
        ? '.panel{background:#17141f;color:#f4f1fa;border-color:#332b47}.msg.ima{background:#262040}.consent{color:#b7aed6}input{background:#201a33;color:#f4f1fa;border-color:#3a3157}'
        : '') + '}',
      '.head{display:flex;align-items:center;gap:10px;padding:14px 16px;background:' + cfg.accent + ';color:#fff}',
      '.head b{font-size:18px}.head small{display:block;opacity:.9;font-size:13px}',
      '.x{margin-inline-start:auto;border:0;background:transparent;color:#fff;font-size:22px;cursor:pointer;line-height:1;padding:6px}',
      '.log{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}',
      '.msg{max-width:85%;padding:10px 13px;border-radius:14px;line-height:1.5;font-size:15px;white-space:pre-wrap;overflow-wrap:anywhere}',
      '.msg.ima{align-self:flex-start;' + (dark ? 'background:#262040' : 'background:#f1ecfd') + ';border-end-start-radius:4px}',
      '.msg.me{align-self:flex-end;background:' + cfg.accent + ';color:#fff;border-end-end-radius:4px}',
      '.msg a{color:inherit;font-weight:700}',
      '.consent{padding:0 14px 8px;font-size:12px;line-height:1.45;' + (dark ? 'color:#b7aed6' : 'color:#6b6390') + '}',
      '.row{display:flex;gap:8px;padding:10px 12px 12px;border-top:1px solid ' + (dark ? '#332b47' : '#ece6fa') + '}',
      'input{flex:1;min-width:0;border:1px solid ' + (dark ? '#3a3157' : '#d9d0f2') + ';border-radius:999px;padding:11px 15px;font-size:15px;' +
        (dark ? 'background:#201a33;color:#f4f1fa' : 'background:#fff;color:#1d1830') + '}',
      '.send{border:0;border-radius:999px;padding:11px 18px;background:' + cfg.accent + ';color:#fff;font-weight:600;cursor:pointer;font-size:15px}',
      '.send[disabled]{opacity:.55;cursor:wait}',
      '.panel[hidden]{display:none}',
      '@media (prefers-reduced-motion:no-preference){.panel{animation:ima-in .22s ease-out}.fab{transition:transform .15s}.fab:hover{transform:translateY(-1px)}' +
        '@keyframes ima-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}}',
      '@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}'
    ].join('\n');
  }

  function init(options) {
    options = options || {};
    var cfg = parseConfig(options, (global.navigator && navigator.language) || 'en');
    var s = stringsFor(cfg.lang);
    var corner = resolveCorner(cfg.position, cfg.dir);
    var host = document.createElement('div');
    host.setAttribute('data-ima-embed', VERSION);
    var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    (options.mount && options.mount.appendChild ? options.mount : document.body).appendChild(host);

    var style = document.createElement('style'); style.textContent = css(cfg, corner); root.appendChild(style);
    var wrap = document.createElement('div'); wrap.className = 'wrap';
    wrap.setAttribute('dir', cfg.dir); wrap.setAttribute('lang', cfg.lang);
    wrap.innerHTML =
      '<section class="panel" role="dialog" aria-modal="false" aria-label="" hidden>' +
      ' <div class="head"><div><b></b><small></small></div>' +
      ' <button type="button" class="x" aria-label="">×</button></div>' +
      ' <div class="log" role="log" aria-live="polite" aria-atomic="false"></div>' +
      ' <p class="consent"></p>' +
      ' <form class="row"><input type="text" autocomplete="off" enterkeyhint="send" maxlength="4000">' +
      ' <button type="submit" class="send"></button></form></section>' +
      '<button type="button" class="fab" aria-haspopup="dialog" aria-expanded="false"><span aria-hidden="true">♥</span><span class="fab-t"></span></button>';
    root.appendChild(wrap);

    var panel = wrap.querySelector('.panel'), log = wrap.querySelector('.log'),
        form = wrap.querySelector('form'), input = wrap.querySelector('input'),
        sendBtn = wrap.querySelector('.send'), fab = wrap.querySelector('.fab'),
        closeBtn = wrap.querySelector('.x');
    panel.setAttribute('aria-label', s.dialogLabel);
    wrap.querySelector('.head b').textContent = s.title;
    wrap.querySelector('.head small').textContent = s.subtitle;
    wrap.querySelector('.consent').textContent = s.consent;
    wrap.querySelector('.fab-t').textContent = s.title;
    fab.setAttribute('aria-label', s.open);
    closeBtn.setAttribute('aria-label', s.close);
    input.placeholder = s.placeholder; input.setAttribute('aria-label', s.placeholder);
    sendBtn.textContent = s.send;

    var token = null, busy = false, greeted = false; // memory only — no storage
    function addMsg(text, who, fallback) {
      var d = document.createElement('div');
      d.className = 'msg ' + who;
      d.setAttribute('aria-label', (who === 'me' ? s.you : s.ima) + ': ' + text);
      d.textContent = text;
      if (fallback) {
        d.appendChild(document.createTextNode(' '));
        var a = document.createElement('a');
        a.href = fallback.href; a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.textContent = fallback.linkText;
        d.appendChild(a);
      }
      log.appendChild(d); log.scrollTop = log.scrollHeight;
      return d;
    }
    function setOpen(open) {
      panel.hidden = !open;
      fab.setAttribute('aria-expanded', String(open));
      if (open) {
        if (!greeted) { greeted = true; addMsg(cfg.greeting || s.greeting, 'ima'); }
        input.focus();
      } else fab.focus();
    }
    fab.addEventListener('click', function () { setOpen(panel.hidden); });
    closeBtn.addEventListener('click', function () { setOpen(false); });
    wrap.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) { e.preventDefault(); setOpen(false); }
      if (e.key === 'Tab' && !panel.hidden) { // keep focus inside the panel
        var f = [closeBtn, input, sendBtn].filter(function (el) { return !el.disabled; });
        var i = f.indexOf(root.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });

    function fetchTimeout(url, opts) {
      var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var t = ctl ? setTimeout(function () { ctl.abort(); }, 30000) : null;
      if (ctl) opts.signal = ctl.signal;
      return fetch(url, opts).then(function (r) { if (t) clearTimeout(t); return r; },
        function (e) { if (t) clearTimeout(t); throw e; });
    }
    function getToken(force) {
      if (token && !force) return Promise.resolve(token);
      return fetchTimeout(cfg.apiBase + '/ima-api/session', { cache: 'no-store' })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) {
          if (!r.ok || !d.token) { var e = new Error('session'); e.status = r.status; throw e; }
          token = d.token; return token;
        }); });
    }
    function ask(message, retried) {
      return getToken(retried).then(function (tok) {
        return fetchTimeout(cfg.apiBase + '/ima-api/chat', {
          method: 'POST', cache: 'no-store',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tok, 'X-IMA-Client': 'ima-embed-' + VERSION },
          body: JSON.stringify({ message: message, personalization: { language: cfg.lang, source: 'ima-embed' } })
        });
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) {
          if (r.status === 401 && !retried) { token = null; return ask(message, true); }
          var reply = extractReply(d);
          if (!r.ok || !reply) { var e = new Error('chat'); e.status = r.status; throw e; }
          return reply;
        });
      });
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = input.value.trim();
      if (!text || busy) { if (!text) input.focus(); return; }
      busy = true; sendBtn.disabled = true; input.value = '';
      addMsg(text, 'me');
      var pending = addMsg(s.thinking, 'ima');
      ask(text, false).then(function (reply) {
        pending.textContent = reply;
        pending.setAttribute('aria-label', s.ima + ': ' + reply);
      }).catch(function (err) {
        var fb = buildFallback(cfg.lang, cfg.siteUrl); // honest fallback, no fake reply
        pending.textContent = fb.message + ' ';
        var a = document.createElement('a');
        a.href = fb.href; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = fb.linkText;
        pending.appendChild(a);
        if (global.console) console.warn('[IMA embed] ' + classifyError(err, err && err.status));
      }).then(function () {
        busy = false; sendBtn.disabled = false; log.scrollTop = log.scrollHeight; input.focus();
      });
    });

    if (cfg.open) setOpen(true);
    return {
      open: function () { setOpen(true); }, close: function () { setOpen(false); },
      destroy: function () { host.remove(); }, config: cfg, host: host
    };
  }
  api.init = init;

  // Auto-init from the including <script> tag (unless data-manual="true").
  var script = document.currentScript;
  function boot() {
    if (!script || script.dataset.manual === 'true') return;
    if (document.querySelector('[data-ima-embed]')) return; // one auto widget per page
    init(script.dataset);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(typeof window !== 'undefined' ? window : globalThis);
