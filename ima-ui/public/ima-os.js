/* global module */
/* IMA OS layer: one warm layer with/above every OS. Honest status per platform:
   web = works now in browser; wrapper = installable shell path; planned = not yet.
   No closed code copied; patterns learned, partners proposed, beta gate decides. */
(function (g) {
  'use strict';
  var REGISTRY = [
    { id:'web', name:'Web / PWA', family:'browser', status:'live', layer:'עובדת עכשיו בדפדפן, בלי התקנה', learn:'מהירות, אופליין, נגישות' },
    { id:'android', name:'Android', family:'phone', status:'wrapper', layer:'שכבה מעל, התקנה מהדפדפן', learn:'ווידג׳טים, שיתוף, התראות בהסכמה' },
    { id:'ios', name:'iOS / iPadOS', family:'phone', status:'wrapper', layer:'שכבה מעל, הוספה למסך הבית', learn:'מחוות, פרטיות, קיצורים' },
    { id:'windows', name:'Windows', family:'desktop', status:'wrapper', layer:'חלון שלה מעל שולחן העבודה', learn:'חלונות, קבצים, קיצורי מקלדת' },
    { id:'macos', name:'macOS', family:'desktop', status:'wrapper', layer:'חלון שלה מעל שולחן העבודה', learn:'חיפוש, מחוות, ריכוז' },
    { id:'linux', name:'Linux', family:'desktop', status:'wrapper', layer:'פתוחה, כמו שהיא אוהבת', learn:'קהילה, התאמה אישית, שקיפות' },
    { id:'chromeos', name:'ChromeOS', family:'desktop', status:'live', layer:'בדפדפן, מיד', learn:'פשטות, מהירות, בית ספר' },
    { id:'harmonyos', name:'HarmonyOS', family:'phone', status:'planned', layer:'אותה שכבה, שפה מקומית', learn:'מכשירים מחוברים' },
    { id:'kaios', name:'KaiOS', family:'phone', status:'planned', layer:'קלה במיוחד, טלפון פשוט', learn:'מעט משאבים, הרבה אדם' },
    { id:'tvos', name:'tvOS / Android TV', family:'tv', status:'planned', layer:'מסך גדול, שלט פשוט, קולנוע חי', learn:'צפייה משותפת' },
    { id:'tizen-webos', name:'Tizen / webOS', family:'tv', status:'planned', layer:'טלוויזיה חכמה, בלי חנות סגורה', learn:'שלט, שידור חי' },
    { id:'watchos', name:'watchOS / Wear OS', family:'wearable', status:'planned', layer:'מבט אחד, לב אחד', learn:'בריאות בהסכמה, התראה עדינה' },
    { id:'visionos', name:'visionOS / XR', family:'xr', status:'planned', layer:'היא במרחב, לא בחלון', learn:'ידיים, עיניים, נוכחות' },
    { id:'console', name:'Consoles', family:'game', status:'planned', layer:'העולם שלה על המסך הגדול', learn:'שלט, חברים, משחק משותף' },
    { id:'car', name:'Car', family:'vehicle', status:'advise', layer:'מייעצת בלבד, לא נוהגת', learn:'בטיחות, קול, ידיים חופשיות' },
    { id:'home', name:'Home / fridge / mirror', family:'home', status:'planned', layer:'בית שמרגיש בית', learn:'שגרה, משפחה, חיסכון' },
    { id:'future', name:'Future devices', family:'future', status:'planned', layer:'יכולות, לא שמות: מסך, קול, מגע, חיישנים', learn:'מה שעוד לא הומצא' }
  ];
  function detect(nav, win) {
    nav = nav || (typeof navigator !== 'undefined' ? navigator : {});
    win = win || (typeof window !== 'undefined' ? window : {});
    var ua = String(nav.userAgent || ''), plat = String((nav.userAgentData && nav.userAgentData.platform) || nav.platform || '');
    var id = 'web';
    if (/Android/i.test(ua)) id = 'android';
    else if (/iPhone|iPad|iPod/i.test(ua)) id = 'ios';
    else if (/CrOS/i.test(ua)) id = 'chromeos';
    else if (/Windows/i.test(ua + plat)) id = 'windows';
    else if (/Mac/i.test(ua + plat)) id = 'macos';
    else if (/Linux/i.test(ua + plat)) id = 'linux';
    return {
      os: id,
      language: nav.language || 'he',
      touch: ('ontouchstart' in win) || (nav.maxTouchPoints > 0),
      screen: (win.screen ? win.screen.width + '×' + win.screen.height : 'unknown'),
      online: nav.onLine !== false,
      standalone: !!(win.matchMedia && win.matchMedia('(display-mode: standalone)').matches),
      capabilities: {
        webgl2: !!win.WebGL2RenderingContext, webgpu: !!nav.gpu, webxr: !!nav.xr,
        gamepad: !!nav.getGamepads, share: !!nav.share, voice: !!(win.SpeechRecognition || win.webkitSpeechRecognition)
      }
    };
  }
  function store(key, fallback) {
    try { var v = g.localStorage && g.localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch { return fallback; }
  }
  function save(key, value) { try { g.localStorage && g.localStorage.setItem(key, JSON.stringify(value)); } catch { /* best-effort */ } }
  function addPartner(name, osId, offer) {
    var list = store('ima-os-partners', []);
    var item = { name: String(name || '').trim(), os: osId || 'web', offer: String(offer || '').trim(), stage: 'proposed', at: new Date().toISOString() };
    if (!item.name) return null;
    list.push(item); save('ima-os-partners', list); return item;
  }
  function addImprovement(osId, text) {
    var list = store('ima-os-improvements', []);
    var item = { os: osId || 'web', text: String(text || '').trim(), stage: 'beta', at: new Date().toISOString() };
    if (!item.text) return null;
    list.push(item); save('ima-os-improvements', list); return item;
  }
  function dailyFocus(date) {
    var d = date || new Date();
    var day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
    return REGISTRY[Math.abs(day) % REGISTRY.length];
  }
  var api = { registry: REGISTRY, detect: detect, addPartner: addPartner, addImprovement: addImprovement,
    partners: function () { return store('ima-os-partners', []); },
    improvements: function () { return store('ima-os-improvements', []); },
    dailyFocus: dailyFocus, version: '1.0.0' };
  g.IMAOS = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
