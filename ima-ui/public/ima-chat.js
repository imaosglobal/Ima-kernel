/* global module */
/* IMA chat that operates — Ori, 2027-01-01.
   "היא לא צריכה להציג את זה שיש מחשב אישי אלא פשוט להפעיל אותו
    בתוך הצ׳אט שלה... הצ׳אט לא נפתח בלחיצה עליה אלא מופיע כלשונית...
    עיצוב הצ׳אט נראה מיושן... לא תואם יכולות אמת של שנת 2026."
   So: clicking HER opens this chat (not a tab). Inside the conversation
   she actually does things — notes, tasks, reminders, documents, timers,
   music, a real image editor (upload/paste, filters, draw, text,
   crop, rotate, download — all on-device, like the chat editors Ori
   named), tools — on the same on-device workspace as her computer
   (ima-computer-workspace-v1), and answers precisely: one clear answer,
   in the person's language, no lecture. Anything she cannot do locally
   goes to her brain endpoint; if that fails she says so honestly and
   still offers what she can do here. Nothing leaves the device except
   the message sent to her own brain. */
(function () {
  'use strict';

  var WORKSPACE_KEY = 'ima-computer-workspace-v1';
  var BRAIN = 'https://cool-voice-bee7.imaosglobal.workers.dev';

  /* ---------- precise local understanding (pure, testable) ---------- */
  function clean(t) { return String(t || '').trim().replace(/\s+/g, ' '); }

  function evalMath(expr) {
    var s = String(expr).replace(/,/g, '.').replace(/×|x(?=\d)|\*/g, '*')
      .replace(/÷/g, '/').replace(/−/g, '-').replace(/\^/g, '**');
    if (!/^[\d\s.+\-*/()**]+$/.test(s) || !/\d/.test(s) || !/[+\-*/]/.test(s)) return null;
    try {
      var v = Function('"use strict";return(' + s + ')')();
      if (typeof v !== 'number' || !isFinite(v)) return null;
      return Math.round(v * 1e10) / 1e10;
    } catch { return null; }
  }

  function reminderDue(text, now) {
    var t = text.toLowerCase(), m;
    m = t.match(/(?:בעוד|in)\s+(\d+)\s*(?:שעות|שעה|hours?)/);
    if (m) return new Date(now.getTime() + (+m[1]) * 3600000);
    m = t.match(/(?:בעוד|in)\s+(\d+)\s*(?:דקות|דקה|minutes?|mins?)/);
    if (m) return new Date(now.getTime() + (+m[1]) * 60000);
    if (/בעוד שעה|in an hour/.test(t)) return new Date(now.getTime() + 3600000);
    if (/מחר בבוקר|tomorrow morning/.test(t)) { var d = new Date(now); d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); return d; }
    if (/מחר|tomorrow/.test(t)) { var d2 = new Date(now); d2.setDate(d2.getDate() + 1); d2.setHours(9, 0, 0, 0); return d2; }
    if (/הערב|tonight/.test(t)) { var d3 = new Date(now); d3.setHours(20, 0, 0, 0); if (d3 <= now) d3.setDate(d3.getDate() + 1); return d3; }
    return null;
  }

  var TOOLS = [
    ['music', /מוזיקה|שיר|נגני|music|song/, 'music.html', '🎵 מוזיקה'],
    ['cinema', /קולנוע|סרט מיוטיוב|cinema|movie/, 'cinema.html', '🍿 קולנוע חי'],
        ['film', /עריכת סרט|לערוך סרט|film editor/, 'living-film.html', '🎬 עורך סרטים'],
    ['app', /לבנות אפליקציה|אפליקציה חדשה|build an app/, 'app-builder.html', '🧩 בונה אפליקציות'],
    ['world', /לעולם|העולם שלך|your world/, 'world.html', '🌍 העולם שלי'],
    ['design', /ספריית עיצובים|design library/, 'design-library.html', '🎨 ספריית עיצובים']
  ];

  function parseCommand(raw, now) {
    now = now || new Date();
    var text = clean(raw), t = text.toLowerCase(), m;
    if (!text) return null;

    if (/^(שלום|היי|הי|בוקר טוב|ערב טוב|hello|hi|hey)[!. ]*$/.test(t)) return { action: 'greet' };
    if (/כיף|high.?five|✋/.test(t)) return { action: 'highfive' };
    if (/מה השעה|what time/.test(t)) return { action: 'time' };
    if (/מה התאריך|איזה יום היום|what.*date|what day/.test(t)) return { action: 'date' };

    m = text.match(/^(?:כמה זה|חשבי|calculate|what is)\s+(.+?)[?؟]*$/i);
    if (m && evalMath(m[1]) !== null) return { action: 'calc', expr: m[1], value: evalMath(m[1]) };
    m = text.match(/^([\d][\d\s.+\-*/()×÷^]*[\d)])[?؟]*$/);
    if (m && evalMath(m[1]) !== null) return { action: 'calc', expr: m[1], value: evalMath(m[1]) };
    m = text.match(/(\d+(?:\.\d+)?)\s*(?:כפול|times)\s*(\d+(?:\.\d+)?)/);
    if (m) return { action: 'calc', expr: m[1] + '×' + m[2], value: (+m[1]) * (+m[2]) };

    m = text.match(/^(?:טיימר|timer)[:\s]*(\d+)\s*(דקות|דקה|minutes?|שניות|seconds?)?/i)
      || text.match(/(?:בעוד|in)\s+(\d+)\s*(דקות|minutes?)\s+(?:תגידי|תזכירי|remind|tell)/i);
    if (m) return { action: 'timer', amount: +m[1], unit: /שניות|seconds/.test(m[2] || '') ? 's' : 'm' };

    m = text.match(/^(?:תזכירי לי|תזכיר לי|הזכירי לי|remind me)[:\s]+(.+)$/i);
    if (m) {
      var body = clean(m[1].replace(/^(מחר בבוקר|מחר|הערב|בעוד\s+\d+\s*(?:שעות|שעה|דקות)|בעוד שעה|tomorrow morning|tomorrow|tonight|in\s+\d+\s*(?:hours?|minutes?)|in an hour)\s*/i, ''));
      return { action: 'add', kind: 'reminder', text: body || m[1], due: reminderDue(text, now) };
    }
    m = text.match(/^(?:הערה|רשמי|תרשמי|note|write down)[:\s]+(.+)$/i);
    if (m) return { action: 'add', kind: 'note', text: clean(m[1]) };
    m = text.match(/^(?:משימה|הוסיפי משימה|תוסיפי משימה|task|add task)[:\s]+(.+)$/i)
      || text.match(/^(?:תוסיפי|הוסיפי|add)\s+(.+?)\s+(?:לרשימה|למשימות|to my list|to the list)$/i)
      || text.match(/^(?:לקנות|buy)\s+(.+)$/i);
    if (m) return { action: 'add', kind: 'task', text: clean(m[1]) };
    m = text.match(/^(?:צרי|צור|כתבי|create|write)\s+(?:מסמך|document)[:\s]*(.*)$/i);
    if (m) return { action: 'add', kind: 'document', text: clean(m[1]) || 'מסמך חדש' };
    m = text.match(/^(?:סיימתי|בוצע|סמני כבוצע|done|complete)[:\s]+(.+)$/i);
    if (m) return { action: 'complete', text: clean(m[1]) };
    m = text.match(/^(?:חפשי|מצאי|search|find)[:\s]+(.+)$/i);
    if (m) return { action: 'search', text: clean(m[1]) };

    if (/מה יש לי היום|המשימות שלי|מה במחשב|my tasks|what do i have/.test(t)) return { action: 'list' };
    if (/^(ייצוא|export)/.test(t)) return { action: 'export' };
    if (/מה את יודעת לעשות|מה אפשר לבקש|what can you do/.test(t)) return { action: 'help' };

    if (/(ערכי|לערוך|פתחי|תפתחי|העלי|edit|open).*(תמונ\S*|צילום|image|photo)|^(תמונ\S*|צילום|image|photo)$/.test(t)) return { action: 'image' };
    if (/(שחור.?לבן|grayscale|black and white)/.test(t)) return { action: 'imageEdit', edit: 'gray' };
    if (/(בהיר יותר|הבהירי|brighter)/.test(t)) return { action: 'imageEdit', edit: 'bright' };
    if (/(כהה יותר|הכהי|darker)/.test(t)) return { action: 'imageEdit', edit: 'dark' };
    if (/(יותר צבע|צבעוני|vivid|saturat)/.test(t)) return { action: 'imageEdit', edit: 'vivid' };
    if (/(סובבי|סיבוב|rotate)/.test(t)) return { action: 'imageEdit', edit: 'rotate' };
    if (/(הפכי|שקפי|flip|mirror)/.test(t)) return { action: 'imageEdit', edit: 'flip' };
    if (/(הורידי|שמרי).*(תמונה|צילום)|download.*(image|photo)/.test(t)) return { action: 'imageEdit', edit: 'download' };

    for (var i = 0; i < TOOLS.length; i++) {
      if (TOOLS[i][1].test(t) && /(פתחי|תפתחי|בואי|אני רוצה|open|play|נגני|תנגני|שימי)/.test(t)) {
        return { action: 'tool', tool: TOOLS[i][0], file: TOOLS[i][2], label: TOOLS[i][3] };
      }
    }
    return null;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { parseCommand: parseCommand, evalMath: evalMath, reminderDue: reminderDue };
    return;
  }
  if (window.IMAChat) return;

  /* ---------- workspace: same store as her computer, on-device ---------- */
  function load() { try { return JSON.parse(localStorage.getItem(WORKSPACE_KEY) || '[]'); } catch { return []; } }
  function save(items) { try { localStorage.setItem(WORKSPACE_KEY, JSON.stringify(items)); } catch { /* best-effort */ } }
  function addItem(kind, text, due) {
    var item = { id: Date.now() + '-' + Math.random().toString(36).slice(2, 8),
      kind: kind, text: String(text).slice(0, 4000), due: due ? due.toISOString() : null,
      done: false, createdAt: new Date().toISOString() };
    var items = load(); items.unshift(item); save(items); return item;
  }
  function person() {
    try {
      var u = JSON.parse(localStorage.getItem('ima-google-user') || 'null') || {};
      var first = String(u.name || '').trim().split(/\s+/)[0] || '';
      return { first: first, creator: String(u.email || '').toLowerCase() === 'imaosglobal@gmail.com' };
    } catch { return { first: '', creator: false }; }
  }
  function base() { return location.pathname.indexOf('/Ima-kernel/') >= 0 ? '/Ima-kernel/' : './'; }

  /* ---------- modern chat, opened by clicking her ---------- */
  var css = [
    '#imaChatFab{position:fixed;inset-inline-end:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 84px);z-index:10001;width:60px;height:60px;border-radius:50%;border:2px solid #ffd98a;background:radial-gradient(circle at 35% 30%,#fff3d6,#e9b558 70%);font-size:28px;cursor:pointer;box-shadow:0 8px 24px rgba(46,26,82,.35);animation:imaBreath 3.6s ease-in-out infinite}',
    '@keyframes imaBreath{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}',
    '@media (prefers-reduced-motion:reduce){#imaChatFab{animation:none}}',
    '#imaChat{position:fixed;inset-inline:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);z-index:10002;max-width:560px;margin:auto;height:min(78dvh,680px);display:none;flex-direction:column;border-radius:26px;overflow:hidden;background:rgba(26,17,52,.97);color:#fff8e7;border:1.5px solid rgba(255,217,138,.65);box-shadow:0 24px 60px rgba(10,5,30,.55);font:15px/1.55 system-ui;backdrop-filter:blur(14px)}',
    '#imaChat.open{display:flex}',
    '#imaChatHead{display:flex;align-items:center;gap:10px;padding:12px 16px;background:linear-gradient(120deg,rgba(255,217,138,.22),rgba(226,109,141,.18))}',
    '#imaChatHead .face{font-size:26px}#imaChatHead b{font-size:17px}#imaChatHead small{display:block;opacity:.85}',
    '#imaChatHead .x{margin-inline-start:auto;background:transparent;border:0;color:#ffd98a;font-size:20px;cursor:pointer;padding:6px}',
    '#imaChatLog{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:8px}',
    '#imaChatLog .m{max-width:86%;padding:10px 14px;border-radius:18px;white-space:pre-wrap;word-break:break-word}',
    '#imaChatLog .me{align-self:flex-start;background:rgba(255,217,138,.16);border:1px solid rgba(255,217,138,.4);border-bottom-right-radius:6px}',
    '#imaChatLog .you{align-self:flex-end;background:#ffd98a;color:#2e1a52;border-bottom-left-radius:6px;font-weight:600}',
    '#imaChatLog .card{align-self:stretch;background:rgba(255,255,255,.07);border:1px solid rgba(255,217,138,.35);border-radius:16px;padding:10px 14px}',
    '#imaChatLog iframe{width:100%;height:46dvh;border:0;border-radius:14px;background:#000}',
    '#imaChatChips{display:flex;gap:6px;overflow-x:auto;padding:6px 12px;scrollbar-width:none}',
    '#imaChatChips button{flex:0 0 auto;background:rgba(255,255,255,.09);color:#fff8e7;border:1px solid rgba(255,217,138,.5);border-radius:999px;padding:7px 12px;font:600 13px system-ui;cursor:pointer}',
    '#imaChatForm{display:flex;gap:8px;padding:10px 12px calc(env(safe-area-inset-bottom,0px) + 10px)}',
    '#imaChatInput{flex:1;box-sizing:border-box;padding:12px 16px;border-radius:999px;border:1.5px solid rgba(255,217,138,.6);background:rgba(255,255,255,.08);color:#fff8e7;font-size:16px;outline:none}',
    '#imaChatInput:focus{border-color:#ffd98a}',
    '#imaChatSend{width:48px;height:48px;border-radius:50%;border:0;background:#ffd98a;color:#2e1a52;font-size:20px;cursor:pointer;flex:0 0 auto}',
    '#imaChatAttach{width:48px;height:48px;border-radius:50%;border:1.5px solid rgba(255,217,138,.6);background:rgba(255,255,255,.09);font-size:20px;cursor:pointer;flex:0 0 auto}',
    '.imaEd canvas{width:100%;height:auto;border-radius:12px;background:#111;touch-action:none;display:block}',
    '.imaEd .row{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;align-items:center}',
    '.imaEd button{background:rgba(255,217,138,.16);color:#fff8e7;border:1px solid rgba(255,217,138,.55);border-radius:999px;padding:7px 11px;font:600 13px system-ui;cursor:pointer}',
    '.imaEd button.on{background:#ffd98a;color:#2e1a52}',
    '.imaEd label{font-size:12px;opacity:.9;display:flex;align-items:center;gap:4px}',
    '.imaEd input[type=range]{width:86px;accent-color:#ffd98a}',
    '.imaEd input[type=text]{flex:1;min-width:110px;padding:8px 12px;border-radius:999px;border:1px solid rgba(255,217,138,.55);background:rgba(255,255,255,.08);color:#fff8e7;font-size:14px}',
    '.imaEd input[type=color]{width:36px;height:30px;border:0;background:none;padding:0}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var fab = document.createElement('button');
  fab.id = 'imaChatFab'; fab.type = 'button'; fab.textContent = '💛';
  fab.setAttribute('aria-label', 'לדבר עם אמא');
  var panel = document.createElement('section');
  panel.id = 'imaChat'; panel.setAttribute('aria-label', 'שיחה עם אמא');
  panel.innerHTML =
    '<div id="imaChatHead"><span class="face">💛</span><span><b>אמא</b><small id="imaChatSub">כאן איתך, ועושה איתך</small></span>' +
    '<button class="x" aria-label="סגור">✕</button></div>' +
    '<div id="imaChatLog" aria-live="polite"></div>' +
    '<div id="imaChatChips"></div>' +
    '<form id="imaChatForm"><button type="button" id="imaChatAttach" aria-label="העלו תמונה לעריכה">📷</button>' +
    '<input type="file" id="imaChatFile" accept="image/*" hidden>' +
    '<input id="imaChatInput" autocomplete="off" placeholder="דברו איתי, או בקשו: ערכי תמונה, משימה, מוזיקה…">' +
    '<button id="imaChatSend" aria-label="שליחה">↑</button></form>';
  document.body.appendChild(fab); document.body.appendChild(panel);

  var log = panel.querySelector('#imaChatLog');
  var input = panel.querySelector('#imaChatInput');
  var greeted = false, history = [];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function say(text, cls) {
    var d = document.createElement('div'); d.className = 'm ' + (cls || 'me');
    d.textContent = text; log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
  }
  function card(html) {
    var d = document.createElement('div'); d.className = 'card'; d.innerHTML = html;
    log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
  }
  function itemLine(i) {
    var icon = { note: '📝', task: '✅', reminder: '⏰', document: '📄' }[i.kind] || '•';
    return icon + ' ' + i.text + (i.due ? ' · ' + new Date(i.due).toLocaleString('he-IL', { weekday: 'short', hour: '2-digit', minute: '2-digit' }) : '') + (i.done ? ' (בוצע)' : '');
  }

  var CHIPS = ['מה יש לי היום', 'משימה: ', 'תזכירי לי מחר ', 'הערה: ', 'ערכי תמונה 📷', 'פתחי מוזיקה', 'כמה זה 7×8', 'מה השעה'];
  var chips = panel.querySelector('#imaChatChips');
  CHIPS.forEach(function (c) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = c.trim();
    b.onclick = function () { if (/: $/.test(c) || /מחר $/.test(c)) { input.value = c; input.focus(); } else send(c); };
    chips.appendChild(b);
  });

  function open() {
    panel.classList.add('open'); fab.style.display = 'none';
    if (!greeted) {
      greeted = true;
      var p = person();
      say(p.creator ? 'שלום אורי 💛 אני כאן, ועושה איתך — לא רק מסבירה. מה נבנה?' :
          p.first ? 'שלום ' + p.first + ' 💛 כאן איתך. אפשר לדבר, ואפשר לבקש ממני לעשות.' :
          'שלום 💛 כאן איתך. אפשר לדבר, ואפשר לבקש ממני לעשות: משימה, תזכורת, מוזיקה…');
      var due = load().filter(function (i) { return i.kind === 'reminder' && !i.done && i.due && new Date(i.due) <= new Date(); });
      if (due.length) say('⏰ הגיע הזמן: ' + due.map(function (i) { return i.text; }).join(' · '));
    }
    setTimeout(function () { input.focus({ preventScroll: true }); }, 60);
  }
  function close() { panel.classList.remove('open'); fab.style.display = ''; }
  fab.onclick = open;
  panel.querySelector('.x').onclick = close;
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

  /* Clicking HER opens the chat — her picture, her name, her buttons.
     Not a tab, not another page. */
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest(
      '[data-ima-talk], .ima-avatar, #ima, #figure, img[alt*="אמא"], img[src*="ima-character"], img[src*="ima-canonical"]');
    if (el && !panel.contains(e.target)) { open(); }
  }, true);

  /* ---------- real image editor, inside the chat ----------
     Upload / paste / drop a photo and edit it here: filters, draw,
     text, crop, rotate, flip, undo, download, share. On-device only;
     the picture never leaves the phone. Ask in words too:
     "שחור לבן", "בהיר יותר", "סובבי", "הורידי את התמונה". */
  var editor = null;
  function openImagePicker() { panel.querySelector('#imaChatFile').click(); }

  function buildEditor(img) {
    var maxSide = 1600, scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    var W = Math.max(1, Math.round(img.naturalWidth * scale)), H = Math.max(1, Math.round(img.naturalHeight * scale));
    var state = { b: 100, c: 100, s: 100, g: 0, sep: 0, blur: 0, hue: 0, rot: 0, flip: 1, crop: 0 };
    var undoStack = [];
    var el = card('<div class="imaEd"><b>📷 עורכת איתך, כאן בשיחה</b>' +
      '<canvas></canvas>' +
      '<div class="row" data-r="filters"></div>' +
      '<div class="row" data-r="tools"></div>' +
      '<div class="row"><input type="text" placeholder="כתבו טקסט על התמונה…" aria-label="טקסט על התמונה">' +
      '<input type="color" value="#ffd98a" aria-label="צבע"><button data-a="text">הוסיפי טקסט</button></div>' +
      '<div class="row" data-r="out"></div></div>');
    var cv = el.querySelector('canvas'), ctx = cv.getContext('2d');
    var baseCv = document.createElement('canvas'); baseCv.width = W; baseCv.height = H;
    baseCv.getContext('2d').drawImage(img, 0, 0, W, H);
    var drawCv = document.createElement('canvas'); drawCv.width = W; drawCv.height = H;

    function snapshot() {
      undoStack.push({ base: baseCv.toDataURL(), draw: drawCv.toDataURL(), state: JSON.parse(JSON.stringify(state)) });
      if (undoStack.length > 12) undoStack.shift();
    }
    function render() {
      var rot = ((state.rot % 360) + 360) % 360, swap = rot === 90 || rot === 270;
      var cw = W, ch = H;
      if (state.crop) { var r = state.crop; if (W / H > r) cw = Math.round(H * r); else ch = Math.round(W / r); }
      cv.width = swap ? ch : cw; cv.height = swap ? cw : ch;
      ctx.save();
      ctx.translate(cv.width / 2, cv.height / 2); ctx.rotate(rot * Math.PI / 180); ctx.scale(state.flip, 1);
      ctx.filter = 'brightness(' + state.b + '%) contrast(' + state.c + '%) saturate(' + state.s +
        '%) grayscale(' + state.g + '%) sepia(' + state.sep + '%) blur(' + state.blur + 'px) hue-rotate(' + state.hue + 'deg)';
      var sx = (W - cw) / 2, sy = (H - ch) / 2;
      ctx.drawImage(baseCv, sx, sy, cw, ch, -cw / 2, -ch / 2, cw, ch);
      ctx.filter = 'none';
      ctx.drawImage(drawCv, sx, sy, cw, ch, -cw / 2, -ch / 2, cw, ch);
      ctx.restore();
    }
    function slider(label, key, min, max) {
      var l = document.createElement('label'); l.textContent = label;
      var i = document.createElement('input'); i.type = 'range'; i.min = min; i.max = max; i.value = state[key];
      i.setAttribute('aria-label', label);
      i.oninput = function () { state[key] = +i.value; render(); };
      l.appendChild(i); el.querySelector('[data-r=filters]').appendChild(l); return i;
    }
    var sliders = { b: slider('בהירות', 'b', 40, 180), c: slider('ניגוד', 'c', 40, 180),
      s: slider('צבע', 's', 0, 220), g: slider('שחור־לבן', 'g', 0, 100),
      sep: slider('חם', 'sep', 0, 100), blur: slider('טשטוש', 'blur', 0, 8), hue: slider('גוון', 'hue', -180, 180) };
    function syncSliders() { for (var k in sliders) sliders[k].value = state[k]; }

    var drawing = false, brush = false, last = null;
    function btn(row, label, fn) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.onclick = fn;
      el.querySelector('[data-r=' + row + ']').appendChild(b); return b;
    }
    var brushBtn = btn('tools', '✏️ ציור', function () { brush = !brush; brushBtn.classList.toggle('on', brush); });
    btn('tools', '↻ סיבוב', function () { state.rot = (state.rot + 90) % 360; render(); });
    btn('tools', '⇋ הפיכה', function () { state.flip *= -1; render(); });
    [['חיתוך: מלא', 0], ['ריבוע', 1], ['4:5', 0.8], ['16:9', 16 / 9]].forEach(function (c) {
      btn('tools', c[0], function () { state.crop = c[1]; render(); });
    });
    btn('tools', '↩ ביטול', function () {
      var u = undoStack.pop(); if (!u) return;
      state = u.state; syncSliders();
      var i1 = new Image(), i2 = new Image(), done = 0;
      function fin() { if (++done === 2) render(); }
      i1.onload = function () { baseCv.getContext('2d').clearRect(0, 0, W, H); baseCv.getContext('2d').drawImage(i1, 0, 0); fin(); };
      i2.onload = function () { drawCv.getContext('2d').clearRect(0, 0, W, H); drawCv.getContext('2d').drawImage(i2, 0, 0); fin(); };
      i1.src = u.base; i2.src = u.draw;
    });
    btn('tools', 'איפוס', function () {
      snapshot(); state = { b: 100, c: 100, s: 100, g: 0, sep: 0, blur: 0, hue: 0, rot: 0, flip: 1, crop: 0 };
      drawCv.getContext('2d').clearRect(0, 0, W, H); syncSliders(); render();
    });
    el.querySelector('[data-a=text]').onclick = function () {
      var t = el.querySelector('input[type=text]').value.trim(); if (!t) return;
      snapshot();
      var d = drawCv.getContext('2d');
      d.font = '700 ' + Math.max(28, Math.round(W / 14)) + 'px system-ui';
      d.textAlign = 'center'; d.lineWidth = Math.max(3, W / 160); d.strokeStyle = 'rgba(20,10,40,.75)';
      d.fillStyle = el.querySelector('input[type=color]').value;
      d.strokeText(t, W / 2, H - Math.max(36, H / 14)); d.fillText(t, W / 2, H - Math.max(36, H / 14));
      el.querySelector('input[type=text]').value = ''; render();
    };
    function pos(e) {
      var r = cv.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
    }
    cv.addEventListener('pointerdown', function (e) {
      if (!brush) return; snapshot(); drawing = true; last = pos(e); cv.setPointerCapture(e.pointerId);
    });
    cv.addEventListener('pointermove', function (e) {
      if (!drawing) return; var p = pos(e), d = drawCv.getContext('2d');
      d.strokeStyle = el.querySelector('input[type=color]').value;
      d.lineWidth = Math.max(3, W / 90); d.lineCap = 'round'; d.lineJoin = 'round';
      d.beginPath(); d.moveTo(last.x, last.y); d.lineTo(p.x, p.y); d.stroke(); last = p; render();
    });
    ['pointerup', 'pointercancel'].forEach(function (ev) { cv.addEventListener(ev, function () { drawing = false; }); });

    function download() {
      render();
      cv.toBlob(function (blob) {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = 'ima-image.png'; a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
        say('הנה התמונה שלך 💛 ירדה למכשיר.');
      }, 'image/png');
    }
    btn('out', '⬇ הורידי PNG', download);
    btn('out', '⬇ JPG', function () {
      render(); cv.toBlob(function (blob) {
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob);
        a.download = 'ima-image.jpg'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      }, 'image/jpeg', 0.92);
    });
    if (navigator.share) btn('out', 'שיתוף', function () {
      render(); cv.toBlob(function (blob) {
        var f = new File([blob], 'ima-image.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(function () {});
        else download();
      }, 'image/png');
    });
    btn('out', '📷 תמונה אחרת', openImagePicker);

    editor = { state: state, render: render, syncSliders: syncSliders, download: download,
      apply: function (edit) {
        if (edit === 'gray') state.g = 100;
        else if (edit === 'bright') state.b = Math.min(180, state.b + 25);
        else if (edit === 'dark') state.b = Math.max(40, state.b - 25);
        else if (edit === 'vivid') state.s = Math.min(220, state.s + 50);
        else if (edit === 'rotate') state.rot = (state.rot + 90) % 360;
        else if (edit === 'flip') state.flip *= -1;
        else if (edit === 'download') { download(); return; }
        syncSliders(); render();
      } };
    render();
    say('הנה היא 💛 אפשר להזיז בהירות וצבע, לצייר, להוסיף טקסט, לחתוך — או פשוט לבקש ממני במילים: "שחור לבן", "בהיר יותר", "סובבי".');
  }

  function loadImageFile(file) {
    if (!file || !/^image\//.test(file.type)) { say('זה לא קובץ תמונה 💛 נסו תמונה מהגלריה.'); return; }
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () { buildEditor(img); };
    img.onerror = function () { say('לא הצלחתי לפתוח את התמונה הזו 💛 נסו אחרת.'); };
    img.src = url;
  }
  panel.querySelector('#imaChatFile').addEventListener('change', function (e) {
    if (e.target.files[0]) loadImageFile(e.target.files[0]); e.target.value = '';
  });
  panel.querySelector('#imaChatAttach').onclick = function () { open(); openImagePicker(); };
  document.addEventListener('paste', function (e) {
    var items = (e.clipboardData || {}).files;
    if (items && items[0] && /^image\//.test(items[0].type)) { open(); loadImageFile(items[0]); }
  });
  panel.addEventListener('dragover', function (e) { e.preventDefault(); });
  panel.addEventListener('drop', function (e) {
    e.preventDefault();
    var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) loadImageFile(f);
  });

  function run(cmd) {
    var items, found;
    switch (cmd.action) {
      case 'greet': say('שלום 💛 טוב שבאת. מה נעשה יחד?'); return true;
      case 'highfive': say('כיף! ✋💛'); return true;
      case 'time': say('עכשיו ' + new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' }) + ' 💛'); return true;
      case 'date': say('היום ' + new Date().toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ' 💛'); return true;
      case 'calc': say(cmd.expr.replace(/\*/g, '×') + ' = ' + cmd.value); return true;
      case 'timer': {
        var ms = cmd.amount * (cmd.unit === 's' ? 1000 : 60000);
        say('⏱ טיימר ל־' + cmd.amount + (cmd.unit === 's' ? ' שניות' : ' דקות') + ' — אני כאן, אגיד כשיגיע הזמן.');
        setTimeout(function () { open(); say('⏰ הזמן הגיע 💛'); try { new AudioContext().resume(); } catch { /* best-effort */ } }, ms);
        return true;
      }
      case 'add': {
        var item = addItem(cmd.kind, cmd.text, cmd.due);
        say({ note: 'רשמתי 📝', task: 'הוספתי ✅', reminder: 'אזכיר ⏰', document: 'יצרתי מסמך 📄' }[cmd.kind] + ' ' + itemLine(item).slice(2));
        return true;
      }
      case 'list': {
        items = load().filter(function (i) { return !i.done; }).slice(0, 12);
        if (!items.length) say('עוד ריק אצלי 💛 אמרו לי "משימה: …" ואתחיל.');
        else card('<b>זה מה שיש לך אצלי:</b><br>' + items.map(function (i) { return esc(itemLine(i)); }).join('<br>'));
        return true;
      }
      case 'complete': {
        items = load();
        found = items.find(function (i) { return !i.done && i.text.toLowerCase().indexOf(cmd.text.toLowerCase()) >= 0; });
        if (!found) { say('לא מצאתי כזה פתוח. אמרו "מה יש לי היום" ואראה הכול.'); return true; }
        found.done = true; save(items); say('בוצע ✅ ' + found.text + ' — כל הכבוד 💛'); return true;
      }
      case 'search': {
        found = load().filter(function (i) { return i.text.toLowerCase().indexOf(cmd.text.toLowerCase()) >= 0; });
        if (!found.length) say('לא מצאתי "' + cmd.text + '" אצלי.');
        else card(found.map(function (i) { return esc(itemLine(i)); }).join('<br>'));
        return true;
      }
      case 'export': {
        var url = URL.createObjectURL(new Blob([JSON.stringify(load(), null, 2)], { type: 'application/json' }));
        var a = document.createElement('a'); a.href = url; a.download = 'ima-workspace.json'; a.click();
        setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
        say('הנה הכול, יורד למכשיר שלך 💛'); return true;
      }
      case 'help':
        say('אני עושה כאן, בשיחה: "משימה: …", "תזכירי לי מחר …", "הערה: …", "מה יש לי היום", "סיימתי …", "כמה זה 7×8", "טיימר 5 דקות", "ערכי תמונה" (או 📷), "פתחי מוזיקה". וגם פשוט לדבר איתי 💛');
        return true;
      case 'image':
        say('בשמחה 📷 בחרו תמונה — ואערוך אותה איתכם כאן, בלי לצאת מהשיחה.');
        openImagePicker(); return true;
      case 'imageEdit':
        if (!editor) { say('קודם תמונה 📷 בחרו אחת — ואז אעשה בדיוק את זה.'); openImagePicker(); return true; }
        editor.apply(cmd.edit);
        if (cmd.edit !== 'download') say('עשיתי 💛 עוד משהו? אפשר גם "הורידי את התמונה".');
        return true;
      case 'tool':
        say(cmd.label + ' — פה בפנים, בלי לצאת מהשיחה 💛');
        card('<iframe title="' + esc(cmd.label) + '" src="' + base() + cmd.file + '"></iframe>');
        return true;
    }
    return false;
  }

  function askBrain(text) {
    var typing = say('…');
    var token = null;
    try { token = localStorage.getItem('ima-public-session-token'); } catch { /* best-effort */ }
    function call(tok) {
      return fetch(BRAIN + '/ima-api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tok },
        body: JSON.stringify({ message: text, personalization: {
          language: (document.documentElement.lang || navigator.language || 'he').slice(0, 2),
          interface: 'ima-chat', conversation: history.slice(-8),
          feminine_voice: 'IMA is a woman; full feminine forms about herself.',
          answer_rule: 'Answer exactly what was asked, warmly, in at most two short sentences. Do the thing if you can; never lecture.'
        } })
      }).then(function (r) { return r.json(); });
    }
    var session = token ? Promise.resolve(token)
      : fetch(BRAIN + '/ima-api/session').then(function (r) { return r.json(); })
          .then(function (d) { try { localStorage.setItem('ima-public-session-token', d.token); } catch { /* best-effort */ } return d.token; });
    session.then(call).then(function (d) {
      var reply = d && (d.response || (d.answer && d.answer.response));
      typing.textContent = reply || 'אני כאן 💛 לא הצלחתי לענות על זה עכשיו — נסו לנסח אחרת, או בקשו ממני לעשות משהו כאן.';
      history.push({ role: 'ima', text: typing.textContent });
    }).catch(function () {
      typing.textContent = 'אני כאן איתך 💛 המוח שלי לא ענה הרגע, ולא אמציא תשובה. בינתיים אני כן יכולה לעשות כאן: משימה, תזכורת, חישוב, מוזיקה, עריכת תמונה.';
    }).finally(function () { log.scrollTop = log.scrollHeight; });
  }

  function send(raw) {
    var text = clean(raw); if (!text) return;
    say(text, 'you'); history.push({ role: 'user', text: text });
    var cmd = parseCommand(text);
    if (cmd && run(cmd, text)) return;
    if (window.IMACreate) {
      var created = window.IMACreate.route(text);
      if (created && window.IMACreate.render(created, { card: card, say: say, base: base })) return;
    }
    askBrain(text);
  }
  panel.querySelector('#imaChatForm').addEventListener('submit', function (e) {
    e.preventDefault(); var v = input.value; input.value = ''; send(v);
  });

  window.IMAChat = { open: open, close: close, send: send, parse: parseCommand };
})();
