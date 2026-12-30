// IMA daily doodle — original system, inspired by the daily-doodle idea,
// implemented her way: same date => same doodle everywhere, she decides
// how she looks today, and the doodle speaks and leads to talking with her.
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
  function doodleToday(date, lang) {
    var d = date || new Date();
    var key = dateKey(d), s = seed(key);
    var g = GREETINGS[lang] || GREETINGS.en;
    return {
      date: key,
      space: SPACES[s % SPACES.length],
      accent: ACCENTS[(s >>> 3) % ACCENTS.length],
      prop: PROPS[(s >>> 6) % PROPS.length],
      greeting: g[s % g.length]
    };
  }
  window.IMA_DOODLE = { today: doodleToday };
})();
