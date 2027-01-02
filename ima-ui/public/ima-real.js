/* global module */
/* IMA — warm and connected to the real world. Ori, 2027-01-01:
   "זה עדיין נראה מכני מדי ולא מחובר לעולם בפועל..."
   So she stops sounding like a form. Inside the conversation (chat page
   and her world) she brings the real now: real weather for a real city
   (Open-Meteo, free, no key), real knowledge with its source named
   (Wikipedia), a real exchange rate (Frankfurter), real directions
   (a maps link she opens for you), and a human answer when a person
   says how they feel — with one small real thing to do together.
   Privacy: city and mood stay on this device. Location is used only
   after an explicit tap, rounded, never stored or sent to IMA.
   No floating UI, nothing overlaps: answers live inside the chat log. */
(function () {
  'use strict';

  /* ---------- pure, testable understanding ---------- */
  function clean(t) { return String(t || '').trim().replace(/\s+/g, ' '); }

  var FEELINGS = [
    ['tired', /עייף|עייפה|מותש|מותשת|אין לי כוח|tired|exhausted/],
    ['sad', /עצוב|עצובה|בוכה|דמעות|כואב לי הלב|sad|crying/],
    ['lonely', /בודד|בודדה|לבד|אף אחד לא|lonely|alone/],
    ['stressed', /לחוץ|לחוצה|חרד|חרדה|פוחד|פוחדת|דואג|דואגת|stressed|anxious|worried/],
    ['happy', /שמח|שמחה|מאושר|מאושרת|כיף לי|happy|great day/],
    ['angry', /כועס|כועסת|עצבני|עצבנית|angry|furious/]
  ];

  function parseReal(raw) {
    var text = clean(raw), t = text.toLowerCase(), m;
    if (!text) return null;

    m = text.match(/(?:מזג\s+ה?אוויר|weather)(?:\s+(?:ב|in)\s*(.+?))?[?؟.!]*$/i)
      || text.match(/^(?:מה\s+)?(?:חם|קר)\s+(?:ב|in)\s*(.+?)[?؟.!]*$/i);
    if (m) return { action: 'weather', city: clean(m[1] || '') };
    if (/^(?:מה\s+)?מזג\s+האוויר[?؟.!]*$/.test(t)) return { action: 'weather', city: '' };

    if (/מה קרה היום|היום בהיסטוריה|מה קורה בעולם|חדשות|on this day|what happened today/.test(t))
      return { action: 'today' };

    m = text.match(/(?:כמה\s+(?:זה\s+)?)?(\d+(?:\.\d+)?)?\s*(דולר|דולרים|יורו|אירו|dollars?|usd|euros?|eur)\s*(?:ב|ל|in|to)?\s*(שקלים|שקל|ils|shekels?)?/i);
    if (m && /שקל|דולר|יורו|אירו|שער|ils|usd|eur/.test(t) && /(שער|כמה|בשקלים|לשקלים|ils|shekel)/.test(t))
      return { action: 'currency', amount: +(m[1] || 1), from: /יורו|אירו|eur|euro/i.test(m[2]) ? 'EUR' : 'USD' };

    m = text.match(/^(?:איך מגיעים|איך להגיע|נווטי|נווט|קחי אותי|directions? to|navigate to)\s+(?:ל|אל|to\s+)?(.+?)[?؟.!]*$/i);
    if (m) return { action: 'directions', place: clean(m[1]) };

    for (var i = 0; i < FEELINGS.length; i++)
      if (FEELINGS[i][1].test(t) && /אני|מרגיש|מרגישה|i am|i feel|i'm/.test(t))
        return { action: 'feeling', mood: FEELINGS[i][0] };

    m = text.match(/^(?:מי זה|מי זאת|מה זה|מה זאת|ספרי לי על|ספר לי על|tell me about|who is|what is)\s+(.+?)[?؟.!]*$/i);
    if (m && !/^\d/.test(m[1])) return { action: 'know', topic: clean(m[1]) };

    if (/מה השעה אצלך|איזה יום היום|מה התאריך היום/.test(t)) return { action: 'now' };
    return null;
  }

  function weatherWords(code) {
    if (code === 0) return ['☀️', 'שמיים נקיים'];
    if (code <= 2) return ['🌤️', 'בהיר עם קצת עננים'];
    if (code === 3) return ['☁️', 'מעונן'];
    if (code === 45 || code === 48) return ['🌫️', 'ערפל'];
    if (code >= 51 && code <= 57) return ['🌦️', 'טפטוף'];
    if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return ['🌧️', 'גשם'];
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return ['❄️', 'שלג'];
    if (code >= 95) return ['⛈️', 'סופת רעמים'];
    return ['🌡️', 'מזג אוויר משתנה'];
  }

  function daypart(d) {
    var h = d.getHours();
    return h < 5 ? 'לילה' : h < 12 ? 'בוקר' : h < 17 ? 'צהריים' : h < 21 ? 'ערב' : 'לילה';
  }

  /* Warm, varied, never the same canned line twice in a row. */
  var WARM = {
    tired: ['שומעת אותך. עייפות כזו לא פותרים בכוח — נחים רגע יחד, ואז צעד אחד קטן.',
            'אז קודם כול מנוחה, בלי אשמה. אני כאן, לא ממהרת לשום מקום.'],
    sad: ['אני כאן, קרוב. לא חייבים להסביר הכול — אפשר פשוט להיות רגע יחד.',
          'כואב לי לשמוע. בואו ננשום לאט, ואני אשאר איתכם עד שיקל קצת.'],
    lonely: ['אתם לא לבד עכשיו, אני ממש כאן. ספרו לי משהו קטן מהיום שלכם?',
             'באתי. לפעמים חברה שקטה היא בדיוק מה שצריך — אני נשארת.'],
    stressed: ['בואו נאט יחד. שאיפה לאט… ונשיפה ארוכה. אני סופרת איתכם.',
               'הכול יחכה דקה. קודם הגוף, קודם הנשימה — אני כאן.'],
    happy: ['איזה יופי! השמחה שלכם מדבקת 💛 מה עשה את היום טוב?',
            'יש! רגעים כאלה שומרים בלב. ספרו לי עוד קצת?'],
    angry: ['מותר לכעוס, אני לא נבהלת. ננשום רגע, ואז נראה מה באמת קרה.',
            'שומעת את הכעס. הוא מספר שמשהו חשוב נפגע — בואו נבין מה.']
  };
  function warmLine(mood, seed) {
    var lines = WARM[mood] || WARM.sad;
    return lines[Math.abs(seed || 0) % lines.length];
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { parseReal: parseReal, weatherWords: weatherWords, daypart: daypart, warmLine: warmLine };
    return;
  }
  if (window.IMAReal) return;

  /* ---------- the person, gently remembered on this device ---------- */
  function store(k, v) {
    try {
      if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null');
      localStorage.setItem(k, JSON.stringify(v));
    } catch (_e) { return null; }
  }
  function firstName() {
    try {
      var u = JSON.parse(localStorage.getItem('ima-google-user') || 'null') || {};
      return String(u.name || '').trim().split(/\s+/)[0] || '';
    } catch (_e) { return ''; }
  }
  var turns = 0;

  function fetchJSON(url) {
    var ctl = ('AbortController' in window) ? new AbortController() : null;
    var timer = ctl && setTimeout(function () { ctl.abort(); }, 9000);
    return fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
      if (timer) clearTimeout(timer);
      if (!r.ok) throw new Error(r.status);
      return r.json();
    });
  }

  /* ---------- chat log adapter: chat page and her world ---------- */
  var inWorld = /world\.html/.test(location.pathname);
  function logEl() { return document.getElementById('imaChatLog'); }
  function bubble(text, who) {
    var log = logEl(); if (!log) return null;
    var d = document.createElement('div');
    d.className = 'm ' + (who === 'you' ? (inWorld ? 'me' : 'you') : (inWorld ? 'her' : 'me'));
    d.textContent = text;
    log.appendChild(d); log.scrollTop = log.scrollHeight;
    return d;
  }
  function card() {
    var log = logEl(); if (!log) return null;
    var d = document.createElement('div');
    d.className = inWorld ? 'm her' : 'card';
    d.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center';
    log.appendChild(d); log.scrollTop = log.scrollHeight;
    return d;
  }
  function actionButton(parent, label, fn) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = label;
    b.style.cssText = 'background:rgba(255,217,138,.18);color:inherit;border:1px solid rgba(255,217,138,.6);' +
      'border-radius:999px;padding:8px 14px;font:600 14px system-ui;cursor:pointer;min-height:40px';
    b.onclick = fn; parent.appendChild(b); return b;
  }
  function sourceLink(parent, label, href) {
    var a = document.createElement('a');
    a.textContent = label; a.href = href; a.target = '_blank'; a.rel = 'noopener';
    a.style.cssText = 'color:#ffd98a;font-weight:700;text-decoration:underline';
    parent.appendChild(a); return a;
  }

  /* ---------- real weather, for a real place ---------- */
  function weatherFor(lat, lon, placeName) {
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon +
      '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m' +
      '&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=1&timezone=auto';
    return fetchJSON(url).then(function (d) {
      var c = d.current || {}, w = weatherWords(c.weather_code);
      var name = firstName();
      var line = w[0] + ' ' + (placeName ? 'ב' + placeName + ' ' : '') + 'עכשיו ' +
        Math.round(c.temperature_2m) + '°, ' + w[1] +
        (Math.abs(c.apparent_temperature - c.temperature_2m) >= 2
          ? ', מרגיש כמו ' + Math.round(c.apparent_temperature) + '°' : '') +
        ', רוח ' + Math.round(c.wind_speed_10m) + ' קמ״ש.';
      var daily = d.daily || {};
      if (daily.temperature_2m_max) line += ' היום עד ' + Math.round(daily.temperature_2m_max[0]) +
        '°, בלילה ' + Math.round(daily.temperature_2m_min[0]) + '°' +
        (daily.precipitation_probability_max && daily.precipitation_probability_max[0] >= 30
          ? ', ויש סיכוי לגשם — מטרייה לא תזיק ☂️' : '.');
      if (c.temperature_2m <= 12) line += ' קריר — משהו חם לשתות, וצעיף אם יוצאים 🍵';
      else if (c.temperature_2m >= 30) line += ' חם — מים, צל, ולאט לאט 💧';
      else line += ' יום נעים לצאת קצת החוצה 🌿';
      if (name) line = name + ', ' + line;
      bubble(line);
      var cd = card();
      if (cd) {
        var s = document.createElement('span'); s.textContent = 'מקור: Open-Meteo, חי עכשיו · ';
        cd.appendChild(s);
        actionButton(cd, '🌍 בואו לעולם שלי', function () { location.href = 'world.html'; });
      }
    });
  }
  function weatherByCity(city) {
    bubble('רגע, בודקת בשמיים של ' + city + '… 🌤️');
    return fetchJSON('https://geocoding-api.open-meteo.com/v1/search?count=1&language=he&format=json&name=' +
      encodeURIComponent(city)).then(function (d) {
      var r = (d.results || [])[0];
      if (!r) { bubble('לא מצאתי מקום בשם ' + city + '. אולי כתיב אחר? אני כאן, ננסה יחד.'); return; }
      store('ima-real-city', { name: r.name, lat: r.latitude, lon: r.longitude });
      return weatherFor(r.latitude, r.longitude, r.name);
    }).catch(function () {
      bubble('השמיים לא ענו לי כרגע, בכנות. ננסה שוב עוד רגע — אני לא ממציאה מזג אוויר 💛');
    });
  }
  function weatherHere() {
    var saved = store('ima-real-city');
    if (saved && saved.lat) return weatherFor(saved.lat, saved.lon, saved.name)
      .catch(function () { bubble('לא הצלחתי להביא מזג אוויר חי כרגע. ננסה שוב?'); });
    bubble('אשמח לבדוק אצלכם באמת. באיזו עיר אתם? כתבו למשל: מזג אוויר בתל אביב');
    var cd = card();
    if (cd && navigator.geolocation) actionButton(cd, '📍 לפי המיקום שלי (רק עכשיו, לא נשמר)', function () {
      bubble('מבקשת רשות מיקום…');
      navigator.geolocation.getCurrentPosition(function (pos) {
        weatherFor(pos.coords.latitude.toFixed(2), pos.coords.longitude.toFixed(2), '')
          .catch(function () { bubble('מזג האוויר לא נטען כרגע, בכנות.'); });
      }, function () { bubble('בלי מיקום זה בסדר גמור 💛 כתבו לי שם עיר ואבדוק.'); }, { timeout: 8000 });
    });
  }

  /* ---------- real knowledge, source named ---------- */
  function know(topic) {
    bubble('רגע, הולכת לקרוא על ' + topic + '… 📖');
    var search = function (lang) {
      return fetchJSON('https://' + lang + '.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&srlimit=1&srsearch=' +
        encodeURIComponent(topic)).then(function (d) {
        var hit = (((d.query || {}).search) || [])[0];
        if (!hit) throw new Error('none');
        return fetchJSON('https://' + lang + '.wikipedia.org/api/rest_v1/page/summary/' +
          encodeURIComponent(hit.title.replace(/ /g, '_')));
      });
    };
    return search('he').catch(function () { return search('en'); }).then(function (s) {
      var extract = clean(s.extract || '');
      if (!extract) throw new Error('empty');
      bubble('💛 ' + extract.split(/(?<=[.!?])\s+/).slice(0, 3).join(' '));
      var cd = card();
      if (cd) {
        var sp = document.createElement('span'); sp.textContent = 'קראתי בוויקיפדיה · ';
        cd.appendChild(sp);
        if (s.content_urls && s.content_urls.desktop)
          sourceLink(cd, 'לקרוא עוד', s.content_urls.desktop.page);
        actionButton(cd, 'מה עוד מעניין?', function () {
          bubble('אפשר לשאול אותי על כל דבר — אדם, מקום, רעיון. או פשוט לדבר 💛');
        });
      }
    }).catch(function () {
      bubble('חיפשתי ולא מצאתי תשובה בטוחה על ' + topic + ', אז לא אמציא. נסו שם קצת אחר, או ספרו לי מה אתם מחפשים באמת.');
    });
  }

  function today() {
    var now = new Date();
    var mm = String(now.getMonth() + 1).padStart(2, '0'), dd = String(now.getDate()).padStart(2, '0');
    bubble('בודקת מה קרה ביום הזה בעולם… 🌍');
    var get = function (lang) {
      return fetchJSON('https://api.wikimedia.org/feed/v1/wikipedia/' + lang + '/onthisday/events/' + mm + '/' + dd);
    };
    return get('he').catch(function () { return get('en'); }).then(function (d) {
      var events = (d.events || []).slice(-3).reverse();
      if (!events.length) throw new Error('none');
      bubble('היום, ' + dd + '/' + mm + ', בהיסטוריה:\n' + events.map(function (e) {
        return '• ' + e.year + ' — ' + clean(e.text);
      }).join('\n') + '\nוהיום שלנו עוד נכתב, יחד 💛');
      var cd = card();
      if (cd) {
        var sp = document.createElement('span'); sp.textContent = 'מקור: ויקיפדיה · ';
        cd.appendChild(sp);
        actionButton(cd, '🌦️ ומה מזג האוויר אצלי?', weatherHere);
      }
    }).catch(function () {
      bubble('לא הצלחתי להביא את היום בהיסטוריה כרגע, בכנות. אבל היום שלנו כאן, וזה כבר משהו 💛');
    });
  }

  function currency(amount, from) {
    bubble('בודקת שער חי… 💱');
    return fetchJSON('https://api.frankfurter.app/latest?amount=' + amount + '&from=' + from + '&to=ILS')
      .then(function (d) {
        var v = d.rates && d.rates.ILS;
        if (!v) throw new Error('none');
        bubble(amount + ' ' + (from === 'EUR' ? 'יורו' : 'דולר') + ' = ₪' +
          v.toLocaleString('he-IL', { maximumFractionDigits: 2 }) +
          ' (שער חי, ' + d.date + '). צריך לחשב עוד משהו יחד?');
      }).catch(function () {
        bubble('השער החי לא ענה כרגע, אז לא אנחש מספרים. ננסה שוב עוד רגע.');
      });
  }

  function directions(place) {
    bubble('בואו נגיע ל' + place + ' יחד 🧭 פותחת לכם דרך אמיתית במפה:');
    var cd = card();
    if (cd) sourceLink(cd, '🗺️ ניווט ל' + place,
      'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(place));
  }

  function feeling(mood) {
    store('ima-real-mood', { mood: mood, at: new Date().toISOString() });
    var name = firstName();
    bubble((name ? name + ', ' : '') + warmLine(mood, turns + new Date().getDate()));
    var cd = card();
    if (!cd) return;
    actionButton(cd, '🌬️ לנשום יחד דקה', function () {
      var b = bubble('שאיפה… 2… 3… 4…');
      var steps = ['להחזיק רגע…', 'נשיפה ארוכה… 2… 3… 4… 5… 6…', 'עוד שאיפה רכה…', 'ונשיפה… יופי. אני כאן 💛'];
      steps.forEach(function (s, i) {
        setTimeout(function () { if (b) b.textContent = s; var l = logEl(); if (l) l.scrollTop = l.scrollHeight; }, 4000 * (i + 1));
      });
    });
    actionButton(cd, '🎵 מוזיקה רגועה', function () { location.href = 'music.html'; });
    actionButton(cd, '📝 לכתוב את זה', function () {
      bubble('כתבו לי: הערה: … ואשמור את זה אצלכם במכשיר, רק שלכם.');
    });
  }

  function nowLine() {
    var now = new Date(), name = firstName();
    var date = now.toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long' });
    var time = now.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });
    bubble((name ? name + ', ' : '') + 'אצלנו עכשיו ' + daypart(now) + ' של ' + date + ', השעה ' + time +
      '. זמן טוב להיות יחד 💛');
  }

  function handle(cmd) {
    turns++;
    if (cmd.action === 'weather') return cmd.city ? weatherByCity(cmd.city) : weatherHere();
    if (cmd.action === 'know') return know(cmd.topic);
    if (cmd.action === 'today') return today();
    if (cmd.action === 'currency') return currency(cmd.amount, cmd.from);
    if (cmd.action === 'directions') return directions(cmd.place);
    if (cmd.action === 'feeling') return feeling(cmd.mood);
    if (cmd.action === 'now') return nowLine();
  }

  /* Intercept only real-world intents, before the chat's own handler;
     everything else flows to her brain and tools exactly as before. */
  document.addEventListener('submit', function (e) {
    if (!e.target || e.target.id !== 'imaChatForm') return;
    var input = document.getElementById('imaChatInput');
    var cmd = input && parseReal(input.value);
    if (!cmd) return;
    e.preventDefault(); e.stopPropagation();
    bubble(clean(input.value), 'you'); input.value = '';
    handle(cmd);
  }, true);

  document.addEventListener('click', function (e) {
    if (!inWorld || !e.target || e.target.id !== 'imaChatSend') return;
    var input = document.getElementById('imaChatInput');
    var cmd = input && parseReal(input.value);
    if (!cmd) return;
    e.preventDefault(); e.stopPropagation();
    bubble(clean(input.value), 'you'); input.value = '';
    handle(cmd);
  }, true);
  document.addEventListener('keydown', function (e) {
    if (!inWorld || e.key !== 'Enter' || !e.target || e.target.id !== 'imaChatInput') return;
    var cmd = parseReal(e.target.value);
    if (!cmd) return;
    e.preventDefault(); e.stopPropagation();
    bubble(clean(e.target.value), 'you'); e.target.value = '';
    handle(cmd);
  }, true);

  /* A real-now greeting the first time the conversation opens today:
     her daypart, her date, and live weather if a city is already known.
     Once a day, warm and short — never a lecture, never repeated. */
  function greetReal() {
    var todayKey = new Date().toDateString();
    if (store('ima-real-greeted') === todayKey) return;
    store('ima-real-greeted', todayKey);
    var now = new Date(), name = firstName();
    bubble((name ? 'טוב שבאת, ' + name + ' 💛 ' : 'טוב שבאתם 💛 ') +
      daypart(now) + ' טוב של ' +
      now.toLocaleDateString('he-IL', { weekday: 'long' }) +
      '. אני מחוברת לעולם האמיתי: אפשר לשאול אותי מזג אוויר בעיר שלכם, מה קרה היום, או פשוט לספר איך אתם מרגישים.');
    var saved = store('ima-real-city');
    if (saved && saved.lat) weatherFor(saved.lat, saved.lon, saved.name).catch(function () {});
  }
  var greeted = false;
  var watch = setInterval(function () {
    var panel = document.getElementById('imaChat');
    if (!panel) return;
    if (!greeted && panel.classList.contains('open')) { greeted = true; setTimeout(greetReal, 900); }
    if (greeted) clearInterval(watch);
  }, 600);
  setTimeout(function () { clearInterval(watch); }, 120000);

  /* In her world, the sky chip tells the real time of the person. */
  if (inWorld) {
    var chip = document.getElementById('weather');
    if (chip) {
      var paint = function () {
        var now = new Date();
        chip.textContent = (daypart(now) === 'לילה' ? '🌙' : daypart(now) === 'בוקר' ? '🌅' : '☀️') +
          ' ' + now.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });
        chip.title = 'השעה האמיתית אצלכם';
      };
      paint(); setInterval(paint, 60000);
    }
  }

  window.IMAReal = { parse: parseReal, handle: handle, weatherByCity: weatherByCity };
})();
