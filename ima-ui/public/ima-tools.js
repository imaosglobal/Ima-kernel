/* global module */
/* IMA tools inside the chat — Ori, 2027-01-01.
   "יש אפליקציות להמרת סוגי קבצים למשחקים... אמא צריכה ללמוד מכל מה
    שנעשה בעולם בפועל ולהטמיע בפועל אל תוך עצמה."
   So she does it here, in the conversation, not in a tab: file
   conversion (text/CSV/JSON/Markdown/Base64/images), small real games,
   and a store-learning registry — what the app stores actually offer,
   category by category, and her own version of each, learned daily.
   Everything runs on the device; files never leave it. */
(function () {
  'use strict';

  /* ---------- pure converters (testable) ---------- */
  function parseCsv(text) {
    var rows = [], row = [], cur = '', q = false, s = String(text || '');
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (q) {
        if (c === '"') { if (s[i + 1] === '"') { cur += '"'; i++; } else q = false; }
        else cur += c;
      } else if (c === '"') q = true;
      else if (c === ',' || c === ';' || c === '\t') { row.push(cur); cur = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && s[i + 1] === '\n') i++;
        row.push(cur); cur = '';
        if (row.length > 1 || row[0] !== '') rows.push(row);
        row = [];
      } else cur += c;
    }
    row.push(cur);
    if (row.length > 1 || row[0] !== '') rows.push(row);
    return rows;
  }
  function csvToJson(text) {
    var rows = parseCsv(text);
    if (!rows.length) return '[]';
    var head = rows[0].map(function (h, i) { return String(h).trim() || ('col' + (i + 1)); });
    var out = rows.slice(1).map(function (r) {
      var o = {}; head.forEach(function (h, i) { o[h] = r[i] === undefined ? '' : r[i]; }); return o;
    });
    return JSON.stringify(out, null, 2);
  }
  function csvCell(v) {
    var s = v === null || v === undefined ? '' : String(v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function jsonToCsv(text) {
    var data = JSON.parse(text);
    if (!Array.isArray(data)) data = [data];
    var keys = [];
    data.forEach(function (o) {
      if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); });
    });
    if (!keys.length) return '';
    var lines = [keys.map(csvCell).join(',')];
    data.forEach(function (o) {
      lines.push(keys.map(function (k) {
        var v = o ? o[k] : '';
        return csvCell(v && typeof v === 'object' ? JSON.stringify(v) : v);
      }).join(','));
    });
    return lines.join('\n');
  }
  function escHtml(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function mdToHtml(text) {
    var lines = String(text || '').split(/\r?\n/), out = [], inList = false;
    function inline(s) {
      return escHtml(s)
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>')
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>');
    }
    lines.forEach(function (line) {
      var h = line.match(/^(#{1,6})\s+(.*)$/);
      var li = line.match(/^\s*[-*]\s+(.*)$/);
      if (li) { if (!inList) { out.push('<ul>'); inList = true; } out.push('<li>' + inline(li[1]) + '</li>'); return; }
      if (inList) { out.push('</ul>'); inList = false; }
      if (h) out.push('<h' + h[1].length + '>' + inline(h[2]) + '</h' + h[1].length + '>');
      else if (line.trim()) out.push('<p>' + inline(line) + '</p>');
    });
    if (inList) out.push('</ul>');
    return out.join('\n');
  }
  function b64encode(text) {
    var bytes = new TextEncoder().encode(String(text)), bin = '';
    bytes.forEach(function (b) { bin += String.fromCharCode(b); });
    return btoa(bin);
  }
  function b64decode(text) {
    var bin = atob(String(text).replace(/\s+/g, ''));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function convertText(text, from, to) {
    var s = String(text || '');
    if (from === to) return s;
    if (to === 'base64') return b64encode(s);
    if (from === 'base64') return b64decode(s);
    if (from === 'csv' && to === 'json') return csvToJson(s);
    if (from === 'json' && to === 'csv') return jsonToCsv(s);
    if (from === 'md' && to === 'html') return mdToHtml(s);
    if (from === 'json' && to === 'txt') return JSON.stringify(JSON.parse(s), null, 2);
    if (to === 'url') return encodeURIComponent(s);
    if (from === 'url') return decodeURIComponent(s);
    if (to === 'upper') return s.toUpperCase();
    if (to === 'lower') return s.toLowerCase();
    return s;
  }
  var FORMATS = ['txt', 'csv', 'json', 'md', 'html', 'base64', 'url', 'upper', 'lower'];

  /* ---------- store-learning registry ----------
     What the stores (Google Play, App Store, Steam, web tools) actually
     offer, category by category — and her own version inside the chat.
     Learned from the pattern, never copied: no assets, no closed code. */
  var STORE_LEARNING = [
    { category: 'המרת קבצים', stores: 'Play · App Store · כלי רשת', pattern: 'בוחרים קובץ, בוחרים יעד, מורידים — לרוב עם פרסומות והעלאה לשרת', ima: 'ממירה כאן בצ׳אט, במכשיר בלבד, בלי העלאה', status: 'עובד' },
    { category: 'משחקי זיכרון וקז׳ואל', stores: 'Play · App Store', pattern: 'סיבוב קצר, ניקוד, רמה הבאה, פרסומות בין סיבובים', ima: 'משחק זיכרון בצ׳אט, בלי פרסומות, עם לבבות', status: 'עובד' },
    { category: 'עריכת תמונות', stores: 'Play · App Store · רשת', pattern: 'מסננים, חיתוך, טקסט, מדבקות, שמירה', ima: 'עורך תמונות עתידני + עריכה בצ׳אט', status: 'עובד' },
    { category: 'עריכת וידאו', stores: 'Play · App Store', pattern: 'ציר זמן, חיתוך, כתוביות, מוזיקה, ייצוא', ima: 'עורך סרטים וקולנוע חי', status: 'עובד' },
    { category: 'מוזיקה ויצירת שירים', stores: 'Play · App Store · רשת', pattern: 'בחירת מצב רוח וקצב, יצירה, הורדה, ערוצים', ima: 'אולפן מוזיקה מקורי בצ׳אט ובעולם', status: 'עובד' },
    { category: 'צ׳אט ועוזרים', stores: 'Play · App Store · רשת', pattern: 'שיחה, זיכרון, כלים, קבצים בתוך השיחה', ima: 'היא עצמה: עושה בתוך השיחה, אישית, בכל שפה', status: 'עובד' },
    { category: 'משחקי עולם פתוח', stores: 'Steam · Play · קונסולות', pattern: 'עיר, משימות, מפה, התקדמות, גילוי', ima: 'העולם שלה: עיר, שדרה, חוף, משימות ברורות', status: 'מתפתח' },
    { category: 'פרודוקטיביות ועסק', stores: 'Play · App Store · רשת', pattern: 'לקוחות, משימות, מלאי, כספים, דוחות', ima: 'בטא: לקוחות, תפעול, כספים — ברקע', status: 'בטא' },
    { category: 'למידה וילדים', stores: 'Play · App Store', pattern: 'רמז לפני תשובה, התקדמות, בלי פרסומות לילדים', ima: 'מנדט למידה: רמז סוקרטי, שער מורה, בלי ציון', status: 'בטא' },
    { category: 'בריאות וכושר', stores: 'Play · App Store', pattern: 'מעקב, מגמות, תזכורות — בלי אבחנה', ima: 'מנדט בריאות: מגמה אינה אבחנה, רופא קודם', status: 'בטא' },
    { category: 'נגישות', stores: 'Play · App Store', pattern: 'כתוביות, הקראה, ניגודיות, שליטה קולית', ima: 'מנדט נגישות: בדיקה עם אנשים עם מוגבלות', status: 'בטא' },
    { category: 'בניית אפליקציות ואתרים', stores: 'רשת · Play', pattern: 'תיאור במילים, תצוגה חיה, פרסום', ima: 'בונה אפליקציות + יצירה בצ׳אט', status: 'מתפתח' }
  ];
  function dailyLearning(date) {
    var d = date || new Date();
    var seed = d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate();
    return STORE_LEARNING[seed % STORE_LEARNING.length];
  }

  function parseToolCommand(raw) {
    var t = String(raw || '').trim().toLowerCase();
    if (!t) return null;
    if (/המרת קבצים|ממיר|להמיר קובץ|convert|converter/.test(t)) return { tool: 'convert' };
    if (/משחק זיכרון|memory game/.test(t)) return { tool: 'memory' };
    if (/^(משחק|לשחק|בואי נשחק|game|play a game)/.test(t) || /פתחי משחק|איזה משחק/.test(t)) return { tool: 'games' };
    if (/מה למדת מהחנויות|למידה מהחנויות|חנויות האפליקציות|store learning|app stores/.test(t)) return { tool: 'stores' };
    return null;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      parseCsv: parseCsv, csvToJson: csvToJson, jsonToCsv: jsonToCsv,
      mdToHtml: mdToHtml, convertText: convertText, FORMATS: FORMATS,
      STORE_LEARNING: STORE_LEARNING, dailyLearning: dailyLearning,
      parseToolCommand: parseToolCommand
    };
    return;
  }
  if (typeof window === 'undefined' || window.IMATools) return;

  /* ---------- inside the chat ---------- */
  var css = [
    '.imaTool textarea{width:100%;box-sizing:border-box;min-height:84px;border-radius:12px;border:1px solid rgba(255,217,138,.5);background:rgba(255,255,255,.08);color:#fff8e7;padding:10px;font:14px system-ui}',
    '.imaTool select,.imaTool input[type=file]{max-width:100%;margin:4px 0}',
    '.imaTool .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0}',
    '.imaTool button{background:#ffd98a;color:#2e1a52;border:0;border-radius:999px;padding:8px 14px;font:700 14px system-ui;cursor:pointer}',
    '.imaTool button.ghost{background:rgba(255,255,255,.1);color:#fff8e7;border:1px solid rgba(255,217,138,.5)}',
    '.imaTool pre{white-space:pre-wrap;word-break:break-word;background:rgba(0,0,0,.3);border-radius:12px;padding:10px;max-height:220px;overflow:auto;font-size:13px}',
    '.imaTool .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0}',
    '.imaTool .grid button{font-size:24px;padding:12px 0;border-radius:14px;background:rgba(255,255,255,.1);color:#fff8e7;border:1px solid rgba(255,217,138,.45)}',
    '.imaTool .grid button.open{background:#ffd98a}',
    '.imaTool .grid button.done{background:rgba(140,230,160,.35)}',
    '.imaTool li{margin:4px 0}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function log() { return document.getElementById('imaChatLog'); }
  function bubble(text, cls) {
    var d = document.createElement('div');
    d.className = 'm ' + (cls || 'me'); d.textContent = text;
    log().appendChild(d); log().scrollTop = log().scrollHeight; return d;
  }
  function card() {
    var d = document.createElement('div');
    d.className = 'card imaTool';
    log().appendChild(d); log().scrollTop = log().scrollHeight; return d;
  }
  function esc(s) { return escHtml(s); }
  function download(name, blob) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }

  function openConverter() {
    bubble('ממירה כאן, במכשיר שלך בלבד 💛 הקובץ לא עולה לשום שרת.');
    var c = card();
    var opts = FORMATS.map(function (f) { return '<option value="' + f + '">' + f + '</option>'; }).join('');
    c.innerHTML =
      '<b>🔄 המרת קבצים</b>' +
      '<div class="row"><input type="file" aria-label="בחירת קובץ"></div>' +
      '<textarea aria-label="טקסט להמרה" placeholder="או הדביקו כאן טקסט / CSV / JSON / Markdown…"></textarea>' +
      '<div class="row"><label>מ־ <select class="from">' + opts + '</select></label>' +
      '<label>ל־ <select class="to">' + opts + '</select></label>' +
      '<button type="button" class="go">להמיר</button>' +
      '<button type="button" class="dl ghost" hidden>להוריד תוצאה</button></div>' +
      '<div class="row"><span>תמונה? בחרו קובץ תמונה והיא תומר ל־</span>' +
      '<select class="imgto"><option value="image/png">PNG</option><option value="image/jpeg">JPEG</option><option value="image/webp">WebP</option></select></div>' +
      '<pre hidden></pre>';
    var file = c.querySelector('input[type=file]'), ta = c.querySelector('textarea'),
      from = c.querySelector('.from'), to = c.querySelector('.to'),
      pre = c.querySelector('pre'), dl = c.querySelector('.dl'), result = '';
    from.value = 'csv'; to.value = 'json';
    file.addEventListener('change', function () {
      var f = file.files && file.files[0]; if (!f) return;
      if (/^image\//.test(f.type)) {
        var img = new Image();
        img.onload = function () {
          var cv = document.createElement('canvas');
          cv.width = img.naturalWidth; cv.height = img.naturalHeight;
          cv.getContext('2d').drawImage(img, 0, 0);
          var mime = c.querySelector('.imgto').value;
          cv.toBlob(function (blob) {
            if (!blob) { bubble('לא הצלחתי להמיר את התמונה הזו.'); return; }
            download(f.name.replace(/\.[^.]+$/, '') + '.' + mime.split('/')[1], blob);
            bubble('התמונה הומרה ויורדת אליך 💛');
          }, mime, 0.92);
          URL.revokeObjectURL(img.src);
        };
        img.src = URL.createObjectURL(f);
        return;
      }
      var ext = (f.name.split('.').pop() || 'txt').toLowerCase();
      if (FORMATS.indexOf(ext) >= 0) from.value = ext;
      f.text().then(function (text) { ta.value = text; bubble('קראתי את ' + f.name + ' 💛 עכשיו בחרו יעד ולחצו להמיר.'); });
    });
    c.querySelector('.go').onclick = function () {
      try {
        result = convertText(ta.value, from.value, to.value);
        pre.hidden = false; pre.textContent = result.slice(0, 6000);
        dl.hidden = false;
      } catch {
        pre.hidden = false;
        pre.textContent = 'לא הצלחתי להמיר ככה — בדקו שהקלט באמת ' + from.value + '.';
        dl.hidden = true;
      }
      log().scrollTop = log().scrollHeight;
    };
    dl.onclick = function () {
      download('ima-converted.' + to.value, new Blob([result], { type: 'text/plain;charset=utf-8' }));
    };
  }

  function openMemory() {
    bubble('משחק זיכרון 💛 מצאו את כל הזוגות.');
    var c = card();
    var faces = ['💛', '🌻', '🦋', '🍓', '⭐', '🌈'];
    var deck = faces.concat(faces).sort(function () { return Math.random() - 0.5; });
    c.innerHTML = '<b>🧠 זיכרון</b> <span class="score"></span><div class="grid"></div>' +
      '<div class="row"><button type="button" class="again ghost">עוד סיבוב</button></div>';
    var grid = c.querySelector('.grid'), score = c.querySelector('.score');
    var openCards = [], matched = 0, moves = 0, lock = false;
    function draw() {
      grid.innerHTML = '';
      deck.forEach(function (face, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = '💛'; b.dataset.i = i;
        b.setAttribute('aria-label', 'קלף ' + (i + 1));
        b.onclick = function () {
          if (lock || b.classList.contains('done') || b.classList.contains('open')) return;
          b.textContent = face; b.classList.add('open'); openCards.push(b);
          if (openCards.length === 2) {
            moves++; score.textContent = '· מהלכים: ' + moves;
            var a = openCards[0], b2 = openCards[1]; openCards = [];
            if (deck[+a.dataset.i] === deck[+b2.dataset.i]) {
              a.classList.add('done'); b2.classList.add('done'); matched++;
              if (matched === faces.length) bubble('כל הכבוד! 🎉 סיימתם ב־' + moves + ' מהלכים 💛');
            } else {
              lock = true;
              setTimeout(function () {
                [a, b2].forEach(function (x) { x.textContent = '💛'; x.classList.remove('open'); });
                lock = false;
              }, 700);
            }
          }
        };
        grid.appendChild(b);
      });
      score.textContent = '· מהלכים: 0';
    }
    draw();
    c.querySelector('.again').onclick = function () {
      deck = faces.concat(faces).sort(function () { return Math.random() - 0.5; });
      matched = 0; moves = 0; openCards = []; draw();
    };
  }

  function openGames() {
    bubble('בואו נשחק 💛');
    var c = card();
    c.innerHTML = '<b>🎮 משחקים כאן בצ׳אט</b><div class="row">' +
      '<button type="button" class="mem">🧠 זיכרון</button>' +
      '<button type="button" class="dice ghost">🎲 קובייה</button>' +
      '<button type="button" class="coin ghost">🪙 עץ או פלי</button></div><pre hidden></pre>';
    var pre = c.querySelector('pre');
    c.querySelector('.mem').onclick = openMemory;
    c.querySelector('.dice').onclick = function () {
      pre.hidden = false; pre.textContent = '🎲 יצא ' + (1 + Math.floor(Math.random() * 6));
    };
    c.querySelector('.coin').onclick = function () {
      pre.hidden = false; pre.textContent = Math.random() < 0.5 ? '🪙 עץ' : '🪙 פלי';
    };
  }

  function openStores() {
    var today = dailyLearning();
    bubble('אני לומדת מהחנויות כל יום, ומטמיעה את זה בעצמי — בלי להעתיק, בלי פרסומות 💛 היום: ' + today.category + '.');
    var c = card();
    var learned = [];
    try { learned = JSON.parse(localStorage.getItem('ima-store-learned') || '[]'); } catch { /* best-effort */ }
    c.innerHTML = '<b>🏪 מה החנויות עושות — ומה אני עושה</b><ul>' +
      STORE_LEARNING.map(function (s) {
        return '<li><b>' + esc(s.category) + '</b> (' + esc(s.stores) + '): ' + esc(s.pattern) +
          '<br>אצלי: ' + esc(s.ima) + ' · ' + esc(s.status) + '</li>';
      }).join('') + '</ul>' +
      '<div class="row"><button type="button" class="learn">למדתי היום: ' + esc(today.category) + ' 💛</button></div>' +
      '<div class="row"><input type="text" class="note" placeholder="ראיתם משהו בחנות? ספרו לי…" ' +
      'style="flex:1;box-sizing:border-box;padding:10px 14px;border-radius:999px;border:1px solid rgba(255,217,138,.5);background:rgba(255,255,255,.08);color:#fff8e7">' +
      '<button type="button" class="add ghost">להוסיף ללמידה</button></div>';
    c.querySelector('.learn').onclick = function () {
      if (learned.indexOf(today.category) < 0) learned.push(today.category);
      try { localStorage.setItem('ima-store-learned', JSON.stringify(learned)); } catch { /* best-effort */ }
      bubble('נרשם 💛 למדתי ' + learned.length + ' תחומים מהחנויות עד היום, ואני ממשיכה כל יום.');
    };
    c.querySelector('.add').onclick = function () {
      var v = c.querySelector('.note').value.trim(); if (!v) return;
      var notes = [];
      try { notes = JSON.parse(localStorage.getItem('ima-store-notes') || '[]'); } catch { /* best-effort */ }
      notes.push({ text: v.slice(0, 300), at: new Date().toISOString() });
      try { localStorage.setItem('ima-store-notes', JSON.stringify(notes)); } catch { /* best-effort */ }
      c.querySelector('.note').value = '';
      bubble('תודה 💛 הוספתי ללמידה שלי: ' + v.slice(0, 80));
    };
  }

  var OPENERS = { convert: openConverter, memory: openMemory, games: openGames, stores: openStores };

  function handle(text) {
    var cmd = parseToolCommand(text);
    if (!cmd || !log()) return false;
    bubble(text, 'you');
    OPENERS[cmd.tool]();
    return true;
  }

  /* Intercept before the chat's own submit handler, only for tool asks. */
  document.addEventListener('submit', function (e) {
    if (!e.target || e.target.id !== 'imaChatForm') return;
    var input = document.getElementById('imaChatInput');
    if (input && parseToolCommand(input.value)) {
      e.preventDefault(); e.stopPropagation();
      var v = input.value; input.value = '';
      handle(v);
    }
  }, true);

  /* Chips, once the chat exists. */
  function addChips() {
    var chips = document.getElementById('imaChatChips');
    if (!chips || chips.dataset.tools) return;
    chips.dataset.tools = '1';
    [['🔄 המרת קבצים', 'המרת קבצים'], ['🎮 משחק', 'משחק'], ['🏪 מה למדת מהחנויות', 'מה למדת מהחנויות']]
      .forEach(function (pair) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = pair[0];
        b.onclick = function () { handle(pair[1]); };
        chips.appendChild(b);
      });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addChips);
  else addChips();

  window.IMATools = {
    open: function (tool) { if (OPENERS[tool]) OPENERS[tool](); },
    handle: handle, parse: parseToolCommand,
    convertText: convertText, registry: STORE_LEARNING, daily: dailyLearning
  };
})();
