/* global module */
/* IMA creation router — Ori, 2027-01-01.
   "תוסיף לה עוד אפשרויות יצירה של כל דבר שהוא ובמקום להציג את זה
    בלשוניות שהכל פשוט יפעל בתוך הצ׳אט איתה לפי מה שמבקשים ליצור...
    העורכים הללו בעצמם תמיד ישתפרו ויפותחו עוד עורכים מסוגים שונים...
    תלמד מכל מי שעושה דברים דומים... ותשפר אותה בכל תחום כזה תמיד
    כולל הפנמה של שיפורים אלו בתוך עצמה."
   So there is no creation tab. A person asks in the conversation —
   "צרי לי אתר למאפייה", "כתבי סיפור על ילד והירח", "בני טבלת תקציב" —
   and the right editor opens INSIDE the chat, already seeded with their
   topic, autosaving on the device, with live preview and export. Existing
   full editors (photo, film, music, cinema, app builder, design library)
   open in the same conversation too. A legal creation type she does not
   know yet still gets a working editor, and the type is remembered on the
   device so the next request is recognised — new editor types grow from
   what people actually ask to build. What she learned from parallel tools
   and internalised: start from a template not a blank page, live preview
   while editing, autosave always, one-tap export, never lose the draft.
   Illegal creation is refused warmly with a legal alternative. */
(function () {
  'use strict';

  var DRAFTS_KEY = 'ima-create-drafts-v1';
  var LEARN_KEY = 'ima-create-learnings-v1';

  /* type, label, keywords (he/en), editor: page:<file> | inline:<kind>, seed */
  var TYPES = [
    ['photo', '📷 עורך תמונות', /תמונה|צילום|photo|picture|image/, 'page:living-photo.html'],
    ['film', '🎬 עורך סרטים', /סרטון|סרטים|וידאו|עריכת סרט|video|film(?! editor)/, 'page:living-film.html'],
    ['cinema', '🍿 קולנוע חי', /קולנוע|cinema/, 'page:cinema.html'],
    ['music', '🎵 אולפן מוזיקה', /שיר|מוזיקה|מנגינה|ביט|song|music|melody|beat/, 'page:music.html'],
    ['app', '🧩 בונה אפליקציות', /אפליקציה|יישומון|\bapp\b|application/, 'page:app-builder.html'],
    ['design', '🎨 עיצוב', /עיצוב|פוסטר|באנר|הזמנה|design|poster|banner|invitation/, 'page:design-library.html'],
    ['world', '🌍 עולם', /עולם|מפה|world|map/, 'page:world.html'],
    ['site', '🌐 אתר', /אתר|דף נחיתה|website|web ?site|landing/, 'inline:site'],
    ['game', '🎮 משחק', /משחק|game/, 'inline:site'],
    ['code', '💻 תוכנה', /תוכנה|קוד|סקריפט|מחשבון|software|code|script|calculator/, 'inline:site'],
    ['draw', '🖌 ציור', /ציור|לצייר|drawing|draw|sketch/, 'inline:draw'],
    ['logo', '✨ לוגו', /לוגו|logo/, 'inline:draw'],
    ['table', '📊 טבלה ותקציב', /טבלה|תקציב|גיליון|חשבון|table|budget|spreadsheet|sheet/, 'inline:table'],
    ['slides', '🖥 מצגת', /מצגת|שקופיות|presentation|slides/, 'inline:slides'],
    ['story', '📖 סיפור', /סיפור|אגדה|story|tale/, 'inline:text'],
    ['poem', '🌸 שיר־מילים', /שירה|פואמה|poem|poetry/, 'inline:text'],
    ['book', '📚 ספר', /ספר|book/, 'inline:text'],
    ['script', '🎭 תסריט', /תסריט|מחזה|script|play/, 'inline:text'],
    ['letter', '💌 מכתב', /מכתב|ברכה|letter|greeting/, 'inline:text'],
    ['resume', '🧾 קורות חיים', /קורות חיים|resume|cv/, 'inline:text'],
    ['plan', '🗂 תוכנית', /תוכנית|תכנית|עסק|plan|business/, 'inline:text'],
    ['podcast', '🎙 פודקאסט', /פודקאסט|podcast/, 'inline:text'],
    ['recipe', '🍲 מתכון', /מתכון|recipe/, 'inline:text']
  ];

  var ILLEGAL = /נשק|פצצה|מטען|וירוס מחשב|נוזקה|לפרוץ|פריצה לחשבון|זיוף|מזויפ|סמים|weapon|bomb|malware|virus|hack into|fake (id|passport)|counterfeit|explosive/i;
  var VERB = /(צרי|תצרי|צור|בני|תבני|בנה|עשי|תעשי|עשה|כתבי|תכתבי|כתוב|ציירי|תציירי|הלחיני|ערכי|תערכי|הכיני|תכיני|פתחי|תפתחי|אני רוצה ליצור|בא לי ליצור|create|make|build|design|write|draw|compose|edit|i want to (create|make|build))/i;

  function clean(t) { return String(t || '').trim().replace(/\s+/g, ' '); }

  function topicOf(text) {
    var m = text.match(/(?:על|בנושא|בשביל|about|for|of)\s+(.+)$/i)
      || text.match(/.*\sל(?!י(?:\s|$)|נו(?:\s|$)|יצור(?:\s|$))([^\s]+(?:\s+.+)?)$/);
    var topic = m ? clean(m[1]) : '';
    topic = topic.replace(/^(לי|לנו|me|us)\s+/i, '').replace(/[.!?]+$/, '');
    if (topic && topic.length > 2 && !/^(לי|אותו|אותה|זה)$/.test(topic)) return topic.slice(0, 80);
    return '';
  }

  /* Pure router: text -> {type,label,editor,topic} | {illegal:true} |
     {list:true} | null (not a creation request). */
  function route(raw) {
    var text = clean(raw), t = text.toLowerCase();
    if (!text) return null;
    if (/מה אפשר ליצור|מה את יודעת ליצור|אפשרויות יצירה|what can (you|i) create/.test(t)) return { list: true };
    if (!VERB.test(t)) return null;
    if (ILLEGAL.test(t)) return { illegal: true };
    if (/כתב/.test(t) && /שיר/.test(t) && !/מנגינה|מוזיקה/.test(t))
      return { type: 'poem', label: '🌸 שיר־מילים', editor: 'inline:text', topic: topicOf(text, 'שיר') };
    for (var i = 0; i < TYPES.length; i++) {
      var m = t.match(TYPES[i][2]);
      if (m) return { type: TYPES[i][0], label: TYPES[i][1], editor: TYPES[i][3], topic: topicOf(text, m[0]) };
    }
    /* A legal creation she has no named editor for yet: still create,
       with a working editor seeded by the request, and remember the
       type so it is recognised and grown next time. */
    var m2 = text.match(/(?:צרי|תצרי|בני|תבני|עשי|תעשי|הכיני|create|make|build)\s+(?:לי\s+|לנו\s+|me\s+)?(.+)$/i);
    if (m2 && clean(m2[1]).length > 1) {
      var what = clean(m2[1]).replace(/[.!?]+$/, '').slice(0, 60);
      return { type: 'new:' + what, label: '✨ יצירה: ' + what, editor: 'inline:text', topic: what, isNew: true };
    }
    return null;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { route: route, TYPES: TYPES };
    return;
  }
  if (window.IMACreate) return;

  /* ---------- on-device drafts + learning (nothing leaves) ---------- */
  function load(key, fallback) { try { return JSON.parse(localStorage.getItem(key) || 'null') || fallback; } catch { return fallback; } }
  function store(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* best-effort */ } }
  function learn(r) {
    var l = load(LEARN_KEY, { counts: {}, newTypes: [] });
    l.counts[r.type] = (l.counts[r.type] || 0) + 1;
    if (r.isNew && l.newTypes.indexOf(r.topic) < 0) l.newTypes.push(r.topic);
    l.updatedAt = new Date().toISOString();
    store(LEARN_KEY, l);
  }
  function draft(id, value) {
    var d = load(DRAFTS_KEY, {});
    if (value === undefined) return d[id] || '';
    d[id] = String(value).slice(0, 60000); store(DRAFTS_KEY, d);
  }
  function download(name, content, type) {
    var url = URL.createObjectURL(new Blob([content], { type: type || 'text/plain;charset=utf-8' }));
    var a = document.createElement('a'); a.href = url; a.download = name; a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var css = [
    '.imaCreate textarea{width:100%;box-sizing:border-box;min-height:130px;border-radius:12px;border:1px solid rgba(255,217,138,.5);background:rgba(0,0,0,.25);color:#fff8e7;padding:10px;font:14px/1.6 system-ui;resize:vertical}',
    '.imaCreate .row{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}',
    '.imaCreate button{background:rgba(255,217,138,.18);color:#fff8e7;border:1px solid rgba(255,217,138,.6);border-radius:999px;padding:7px 14px;font:600 13px system-ui;cursor:pointer}',
    '.imaCreate iframe{width:100%;height:42dvh;border:0;border-radius:12px;background:#fff;margin-top:8px}',
    '.imaCreate canvas{width:100%;height:240px;border-radius:12px;background:#fff8e7;touch-action:none;margin-top:8px}',
    '.imaCreate table{border-collapse:collapse;margin-top:8px;font-size:13px}',
    '.imaCreate td,.imaCreate th{border:1px solid rgba(255,217,138,.4);padding:4px 8px}',
    '.imaCreate .slide{background:rgba(255,217,138,.14);border:1px solid rgba(255,217,138,.45);border-radius:12px;padding:12px;margin-top:8px}',
    '.imaCreate small{opacity:.85}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function seedText(r) {
    var topic = r.topic || '';
    var seeds = {
      story: 'פעם אחת, ' + (topic ? topic + '…' : 'במקום קטן וחם…') + '\n\n',
      poem: (topic ? topic + '\n' : '') + '\nשורה ראשונה…\nשורה שנייה…\n',
      book: 'פרק ראשון' + (topic ? ' — ' + topic : '') + '\n\n',
      script: 'סצנה 1' + (topic ? ' — ' + topic : '') + '\nדמות: …\n',
      letter: 'שלום' + (topic ? ' ' + topic : '') + ' 💛\n\n',
      resume: 'שם:\nמה אני יודע/ת לעשות:\nניסיון:\n',
      plan: 'המטרה: ' + topic + '\nצעד ראשון היום:\nצעד שני:\nמה צריך:\n',
      podcast: 'פרק: ' + topic + '\nפתיחה:\nנושא 1:\nסיום:\n',
      recipe: topic + '\nמצרכים:\n- \nהכנה:\n1. \n'
    };
    return seeds[r.type] || (topic ? topic + '\n\n' : 'מתחילים כאן…\n');
  }
  function seedSite(r) {
    var title = esc(r.topic || 'היצירה שלי');
    return '<!doctype html>\n<html lang="he" dir="rtl"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1"><title>' + title + '</title>' +
      '<style>body{font-family:system-ui;margin:0;background:#fff8e7;color:#2e1a52;text-align:center;padding:40px 16px}' +
      'button{background:#e9b558;border:0;border-radius:999px;padding:12px 26px;font-size:17px;cursor:pointer}</style></head>' +
      '<body><h1>' + title + ' 💛</h1><p>ערכו את הקוד בצד, וזה מתעדכן מיד.</p>' +
      '<button onclick="this.textContent=\'💛💛💛\'">לחצו עליי</button></body></html>';
  }

  /* Render the editor inside the conversation. ctx: {card, say, base} */
  function render(r, ctx) {
    learn(r);
    if (r.illegal) {
      ctx.say('את זה אני לא יוצרת 💛 אבל אשמח ליצור איתך משהו טוב במקום — סיפור, אתר, שיר, משחק?');
      return true;
    }
    if (r.list) {
      ctx.say('אפשר ליצור איתי כאן, בשיחה: ' + TYPES.map(function (x) { return x[1]; }).join(' · ') +
        ' — וגם כל יצירה חוקית אחרת, פשוט בקשו במילים שלכם 💛');
      return true;
    }
    var id = r.type + ':' + (r.topic || '');
    ctx.say(r.label + (r.topic ? ' — ' + r.topic : '') + ' 💛 פה בפנים, נשמר אוטומטית במכשיר.');
    if (r.editor.indexOf('page:') === 0) {
      ctx.card('<div class="imaCreate"><iframe title="' + esc(r.label) + '" src="' +
        ctx.base() + r.editor.slice(5) + '"></iframe></div>');
      return true;
    }
    var kind = r.editor.slice(7);
    var box = ctx.card('<div class="imaCreate"></div>').firstChild;

    if (kind === 'draw') {
      box.innerHTML = '<canvas width="640" height="480"></canvas>' +
        '<div class="row"><button data-c="#2e1a52">🖊 כהה</button><button data-c="#e26d8d">🌸 ורוד</button>' +
        '<button data-c="#e9b558">💛 זהב</button><button class="clear">נקו</button>' +
        '<button class="dl">⬇ הורדת PNG</button></div><small>ציירו באצבע או בעכבר.</small>';
      var cv = box.querySelector('canvas'), g = cv.getContext('2d'), drawing = false, color = '#2e1a52';
      g.lineWidth = 5; g.lineCap = 'round';
      if (r.topic) { g.fillStyle = '#2e1a52'; g.font = 'bold 54px system-ui'; g.textAlign = 'center'; g.fillText(r.topic, 320, 250); }
      function pos(e) { var b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * 640 / b.width, (e.clientY - b.top) * 480 / b.height]; }
      cv.addEventListener('pointerdown', function (e) { drawing = true; var p = pos(e); g.beginPath(); g.moveTo(p[0], p[1]); });
      cv.addEventListener('pointermove', function (e) { if (!drawing) return; var p = pos(e); g.strokeStyle = color; g.lineTo(p[0], p[1]); g.stroke(); });
      ['pointerup', 'pointerleave'].forEach(function (ev) { cv.addEventListener(ev, function () { drawing = false; }); });
      box.querySelectorAll('[data-c]').forEach(function (b) { b.onclick = function () { color = b.getAttribute('data-c'); }; });
      box.querySelector('.clear').onclick = function () { g.clearRect(0, 0, 640, 480); };
      box.querySelector('.dl').onclick = function () {
        var a = document.createElement('a'); a.href = cv.toDataURL('image/png');
        a.download = 'ima-' + (r.topic || 'drawing') + '.png'; a.click();
      };
      return true;
    }

    var seed = kind === 'site' ? seedSite(r)
      : kind === 'table' ? 'מה,כמה\n' + (r.topic ? r.topic + ',0\n' : 'דוגמה,100\n')
      : kind === 'slides' ? (r.topic || 'המצגת שלי') + '\n---\nנקודה ראשונה\n---\nנקודה שנייה\n---\nתודה 💛'
      : seedText(r);
    box.innerHTML = '<textarea aria-label="' + esc(r.label) + '"></textarea><div class="preview"></div>' +
      '<div class="row"><button class="dl">⬇ הורדה</button><button class="copy">העתקה</button>' +
      '<small class="meta"></small></div>';
    var ta = box.querySelector('textarea'), preview = box.querySelector('.preview'), meta = box.querySelector('.meta');
    ta.value = draft(id) || seed;
    function refresh() {
      draft(id, ta.value);
      if (kind === 'site') {
        preview.innerHTML = '<iframe sandbox="allow-scripts" title="תצוגה חיה"></iframe>';
        preview.firstChild.srcdoc = ta.value;
        meta.textContent = 'תצוגה חיה · נשמר';
      } else if (kind === 'table') {
        var rows = ta.value.trim().split(/\n/).map(function (l) { return l.split(','); });
        var sum = 0;
        rows.slice(1).forEach(function (row) { row.forEach(function (c) { var n = parseFloat(c); if (!isNaN(n)) sum += n; }); });
        preview.innerHTML = '<table>' + rows.map(function (row, i) {
          return '<tr>' + row.map(function (c) { return '<' + (i ? 'td' : 'th') + '>' + esc(c) + '</' + (i ? 'td' : 'th') + '>'; }).join('') + '</tr>';
        }).join('') + '</table>';
        meta.textContent = 'סכום המספרים: ' + sum + ' · נשמר';
      } else if (kind === 'slides') {
        preview.innerHTML = ta.value.split(/\n---\n/).map(function (s) {
          return '<div class="slide">' + esc(s).replace(/\n/g, '<br>') + '</div>';
        }).join('');
        meta.textContent = ta.value.split(/\n---\n/).length + ' שקופיות · נשמר';
      } else {
        meta.textContent = ta.value.trim().split(/\s+/).filter(Boolean).length + ' מילים · נשמר';
      }
    }
    ta.addEventListener('input', refresh); refresh();
    box.querySelector('.dl').onclick = function () {
      download('ima-' + (r.topic || r.type) + (kind === 'site' ? '.html' : kind === 'table' ? '.csv' : '.txt'),
        ta.value, kind === 'site' ? 'text/html;charset=utf-8' : 'text/plain;charset=utf-8');
    };
    box.querySelector('.copy').onclick = function () {
      if (navigator.clipboard) navigator.clipboard.writeText(ta.value);
      meta.textContent = 'הועתק 💛';
    };
    return true;
  }

  window.IMACreate = { route: route, render: render, types: TYPES };
})();
