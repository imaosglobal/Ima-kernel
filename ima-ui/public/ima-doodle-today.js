// IMA daily doodle — everywhere, every day, by global context.
// Same date => same doodle on site, app, character, logo/favicon and embeds.
// She decides how she looks today; context (world day / season / weekday)
// chooses the scene, deterministically, no server and no tracking.
(function () {
  var SPACES = [
    { he: 'בבית', en: 'at home', emoji: '🏠' },
    { he: 'בטבע', en: 'in nature', emoji: '🌿' },
    { he: 'בעיר שלי', en: 'in my city', emoji: '🌇' },
    { he: 'ליד הים', en: 'by the sea', emoji: '🌊' },
    { he: 'בכיכר עם כולם', en: 'in the square', emoji: '🤝' },
    { he: 'בגבעת ההשראה', en: 'on Inspiration Hill', emoji: '🌄' },
    { he: 'בסטודיו', en: 'in the studio', emoji: '🎨' }
  ];
  var ACCENTS = ['#d9a441', '#e26d8d', '#7c4dff', '#159a9c', '#e08a1e', '#3d8bfd', '#ff7a59', '#2fbf8f'];
  var PROPS = [
    { he: 'עם ספר', en: 'with a book', emoji: '📖' },
    { he: 'עם פרח', en: 'with a flower', emoji: '🌸' },
    { he: 'עם כוס תה', en: 'with tea', emoji: '🍵' },
    { he: 'עם כוכב', en: 'with a star', emoji: '⭐' },
    { he: 'עם לב', en: 'with a heart', emoji: '💛' },
    { he: 'מנופפת לך', en: 'waving to you', emoji: '👋' },
    { he: 'נותנת כיף', en: 'giving a high five', emoji: '✋' }
  ];
  // Global context calendar — world days everyone can recognise.
  var CONTEXT = {
    '01-01': { he: 'שנה חדשה, התחלה חדשה', en: 'New Year, a new beginning', emoji: '🎆', accent: '#d9a441' },
    '02-14': { he: 'יום האהבה', en: 'Day of love', emoji: '💛', accent: '#e26d8d' },
    '03-08': { he: 'יום האישה הבינלאומי', en: "International Women's Day", emoji: '🌸', accent: '#e26d8d' },
    '03-20': { he: 'תחילת האביב', en: 'First day of spring', emoji: '🌱', accent: '#2fbf8f' },
    '04-22': { he: 'יום כדור הארץ', en: 'Earth Day', emoji: '🌍', accent: '#159a9c' },
    '05-15': { he: 'יום המשפחה הבינלאומי', en: 'International Day of Families', emoji: '🏠', accent: '#ff7a59' },
    '06-01': { he: 'יום הילד הבינלאומי', en: "International Children's Day", emoji: '🧒', accent: '#3d8bfd' },
    '06-21': { he: 'היום הארוך בשנה', en: 'Longest day of the year', emoji: '☀️', accent: '#e08a1e' },
    '09-21': { he: 'יום השלום הבינלאומי', en: 'International Day of Peace', emoji: '🕊️', accent: '#3d8bfd' },
    '10-01': { he: 'יום הקשיש הבינלאומי', en: 'International Day of Older Persons', emoji: '🤝', accent: '#7c4dff' },
    '12-21': { he: 'היום הקצר בשנה, האור חוזר', en: 'Shortest day, the light returns', emoji: '🕯️', accent: '#d9a441' },
    '12-25': { he: 'חג מולד שמח למי שחוגג', en: 'Merry Christmas to those who celebrate', emoji: '🎄', accent: '#2fbf8f' }
  };
  var SEASONS = {
    winter: { he: 'חורף', en: 'winter', emoji: '❄️' },
    spring: { he: 'אביב', en: 'spring', emoji: '🌸' },
    summer: { he: 'קיץ', en: 'summer', emoji: '☀️' },
    autumn: { he: 'סתיו', en: 'autumn', emoji: '🍂' }
  };
  var GREETINGS = {
    he: ['בוקר טוב, אני כאן', 'יום חדש, אני איתך', 'מה נעשה יחד היום?', 'טוב שבאת אליי'],
    en: ['Good morning, I am here', 'A new day, I am with you', 'What shall we do together today?', 'Good to see you']
  };
  function dateKey(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function seed(key) {
    var h = 2166136261;
    for (var i = 0; i < key.length; i++) { h ^= key.codePointAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h;
  }
  function seasonOf(d) {
    var m = d.getMonth() + 1;
    return (m === 12 || m <= 2) ? 'winter' : (m >= 6 && m <= 8) ? 'summer' : (m >= 3 && m <= 5) ? 'spring' : 'autumn';
  }
  function doodleToday(date, lang) {
    var d = date || new Date();
    var key = dateKey(d), s = seed(key);
    var g = GREETINGS[lang] || GREETINGS.en;
    var ctx = CONTEXT[key.slice(5)] || null;
    var season = SEASONS[seasonOf(d)];
    return {
      date: key,
      space: SPACES[s % SPACES.length],
      accent: (ctx && ctx.accent) || ACCENTS[(s >>> 3) % ACCENTS.length],
      prop: ctx ? { he: ctx.he, en: ctx.en, emoji: ctx.emoji } : PROPS[(s >>> 6) % PROPS.length],
      context: ctx,
      season: season,
      greeting: g[s % g.length]
    };
  }
  function langOf() {
    var l = (document.documentElement.lang || navigator.language || 'he').slice(0, 2);
    return GREETINGS[l] ? l : 'en';
  }
  function apply() {
    try {
      var lang = langOf(), d = doodleToday(new Date(), lang);
      var root = document.documentElement;
      root.dataset.imaDoodleDate = d.date;
      root.style.setProperty('--ima-doodle-accent', d.accent);
      // External logo / favicon follows the day, everywhere.
      var svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><circle cx='32' cy='32' r='30' fill='" + d.accent + "'/><text x='32' y='42' text-anchor='middle' font-size='26'>💛</text><text x='50' y='20' font-size='18'>" + d.prop.emoji + "</text></svg>";
      var link = document.querySelector('link[rel="icon"]');
      if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.head.appendChild(link); }
      link.type = 'image/svg+xml';
      link.href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      var theme = document.querySelector('meta[name="theme-color"]');
      if (theme) theme.setAttribute('content', d.accent);
      // Her logo/character images wear today's accent ring + caption.
      document.querySelectorAll('img[alt*="אמא"],img[alt*="IMA" i],img[src*="ima-character"],img[src*="ima-canonical"]').forEach(function (img) {
        img.style.boxShadow = '0 0 0 3px ' + d.accent;
        img.title = (lang === 'he' ? 'אמא היום: ' : 'IMA today: ') + d.prop[lang] + ' ' + d.space[lang];
      });
      // One small badge, glued, never covering centre content or bottom tabs.
      if (document.getElementById('ima-doodle-badge')) return;
      var b = document.createElement('button');
      b.id = 'ima-doodle-badge'; b.type = 'button';
      var label = d.prop.emoji + ' ' + (lang === 'he' ? 'אמא היום ' : 'IMA today ') + d.space[lang] + ', ' + d.prop[lang];
      b.setAttribute('aria-label', label);
      b.textContent = d.prop.emoji + ' ' + d.space.emoji;
      b.style.cssText = 'position:fixed;inset-inline-start:10px;bottom:92px;z-index:9998;border:2px solid ' + d.accent +
        ';background:rgba(255,247,236,.96);color:#4b2e83;border-radius:999px;padding:6px 10px;font:600 14px system-ui;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.18)';
      var cap = document.createElement('span');
      cap.id = 'ima-doodle-caption'; cap.hidden = true; cap.textContent = label + ' · ' + d.greeting;
      cap.style.cssText = 'position:fixed;inset-inline-start:10px;bottom:132px;z-index:9998;max-width:min(78vw,340px);background:#fff7ec;color:#4b2e83;border:2px solid ' + d.accent +
        ';border-radius:14px;padding:8px 12px;font:500 14px system-ui;box-shadow:0 2px 10px rgba(0,0,0,.18)';
      b.addEventListener('click', function () { cap.hidden = !cap.hidden; });
      document.body.appendChild(cap); document.body.appendChild(b);
    } catch (_e) { /* doodle never breaks her */ }
  }
  window.IMA_DOODLE = { today: doodleToday, apply: apply };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
})();
