# הטמעת אמא בכל אתר / אפליקציה / משחק — IMA Embed

ווידג'ט שיחה אחד, בלי תלויות, בלי מעקב, בלי עוגיות ובלי שמירה בדפדפן.
הוא מדבר עם ה-API החי של אמא (`/ima-api/session` → `/ima-api/chat`,
ספק `ima-native`), ואם החיבור נחסם (CORS/רשת) הוא אומר זאת בכנות ומקשר
לאתר של אמא — הוא **לעולם לא ממציא תשובה בשמה**.

- אתר אמא: https://imaosglobal.github.io/Ima-kernel/
- API: `https://ima-915m.onrender.com`
- UAC MCP (לסוכנים/כלים, לא לדפדפן): `https://ima-universal-action-core.onrender.com/mcp`

## כל אתר — שורה אחת

```html
<script src="https://imaosglobal.github.io/Ima-kernel/ima-embed.js"
        data-lang="he" data-theme="auto" data-position="bottom-end" defer></script>
```

> עד שהקובץ יפורסם בכתובת הזו, אפשר לארח את `ima-embed.js` בכל CDN/שרת
> סטטי ולהצביע אליו — אין תלויות נוספות ואין צורך בקובץ CSS נפרד
> (העיצוב מוטמע ומבודד ב־Shadow DOM, כך ש־CSS של האתר המארח לא נשבר
> ולא דולף פנימה).

### אפשרויות (`data-*`)

| מאפיין | ערכים | ברירת מחדל |
|---|---|---|
| `data-lang` | `he` `ar` `en` או כל קוד שפה; `auto` = שפת הדפדפן | `auto` |
| `data-theme` | `auto` (לפי מערכת) / `light` / `dark` | `auto` |
| `data-position` | `bottom-end` `bottom-start` `top-end` `top-start` או פיזי `bottom-right` וכו' | `bottom-end` |
| `data-accent` | `#RRGGBB` | `#7c3aed` |
| `data-greeting` | טקסט פתיחה מותאם | לפי שפה |
| `data-open` | `true` לפתיחה מיידית | סגור |
| `data-api-base` / `data-site-url` | דריסת כתובות (למשל staging) | הכתובות החיות |
| `data-manual` | `true` = לא להפעיל אוטומטית, רק `IMAEmbed.init(...)` | — |

עברית/ערבית (וגם פרסית/אורדו) מקבלות RTL אוטומטי, ו־`bottom-end`
מתהפך בהתאם לכיוון הכתיבה. נגישות: `role=dialog`, `aria-live` לתשובות,
`Esc` סוגר ומחזיר פוקוס, `Tab` נשאר בתוך הפאנל, וכיבוד
`prefers-reduced-motion`. הודעת הסכמה קצרה מוצגת בתוך הפאנל.

### שליטה מקוד

```js
const ima = window.IMAEmbed.init({ lang: 'he', theme: 'dark' });
ima.open(); ima.close(); ima.destroy();
```

## React

```jsx
import { useEffect } from 'react';
export function ImaWidget({ lang = 'he' }) {
  useEffect(() => {
    const s = document.createElement('script');
    s.src = 'https://imaosglobal.github.io/Ima-kernel/ima-embed.js';
    s.dataset.lang = lang; s.defer = true;
    document.body.appendChild(s);
    return () => { document.querySelector('[data-ima-embed]')?.remove(); s.remove(); };
  }, [lang]);
  return null;
}
```

## Vue 3

```vue
<script setup>
import { onMounted, onBeforeUnmount } from 'vue';
let s;
onMounted(() => { s = document.createElement('script');
  s.src = 'https://imaosglobal.github.io/Ima-kernel/ima-embed.js';
  s.dataset.lang = 'he'; document.body.appendChild(s); });
onBeforeUnmount(() => { document.querySelector('[data-ima-embed]')?.remove(); s?.remove(); });
</script>
<template><span hidden /></template>
```

## WordPress

הוסיפו ב־`footer.php` של ערכת־הבת, או דרך תוסף "Insert Headers and Footers":

```html
<script src="https://imaosglobal.github.io/Ima-kernel/ima-embed.js" data-lang="he" defer></script>
```

או בקוד: `wp_enqueue_script('ima-embed', '…/ima-embed.js', [], '1.0.0', true);`
ולהוסיף את מאפייני ה־`data-*` עם מסנן `script_loader_tag`.

## Unity WebGL / Unreal (Web)

המשחק רץ ב־canvas; הווידג'ט חי ב־DOM מעליו — זה היתרון: מקלדת, נגישות
ו־RTL עובדים בחינם. ב־`index.html` של הבילד (Unity: תבנית WebGL;
Unreal: עמוד ה־HTML של ה־HTML5/Pixel Streaming):

```html
<script src="ima-embed.js" data-lang="he" data-position="bottom-end" defer></script>
```

הערות HUD: שמרו פינה אחת של ה־HUD פנויה (הכפתור ~140×48px, הפאנל עד
380×560px); `data-z-index` אם ה־canvas/overlay שלכם גבוה במיוחד;
במצב pointer-lock (FPS) פתחו את אמא רק בתפריט/הפסקה — הדפדפן לא ייתן
פוקוס לקלט בזמן נעילה. למשחק נייטיב (לא Web) השתמשו ב־API ישירות:
`GET /ima-api/session` לקבלת טוקן ציבורי, ואז
`POST /ima-api/chat` עם `Authorization: Bearer <token>` וגוף
`{"message":"…","personalization":{"language":"he"}}`.

## אבטחה ו־CSP

הווידג'ט צריך רק שני מקורות חיצוניים. אם לאתר המארח יש CSP, הוסיפו:

```
script-src https://imaosglobal.github.io;
connect-src https://ima-915m.onrender.com;
```

- אין `eval`, אין HTML מהשרת (תשובות מוכנסות כ־`textContent` בלבד — בלי XSS).
- הטוקן הוא טוקן ציבורי אנונימי, נשמר בזיכרון בלבד, ומתחדש פעם אחת ב־401.
- אם ה־CSP/CORS חוסם — המשתמש רואה הסבר כנה וקישור לאתר אמא, לא שגיאה שקטה.
- מומלץ להגיש עם `integrity` (SRI) כשמפרסמים גרסה קבועה, ולעדכן במכוון.

## ⚠️ מצב חי שנבדק (2026-12-18): חסר CORS בשרת

`GET /ima-api/session` ו־`POST /ima-api/chat` עובדים חיים (200,
`provider: ima-native`), אבל **אין כותרת `Access-Control-Allow-Origin`** —
לכן דפדפן באתר זר יחסום את הקריאה, והווידג'ט יציג את הנפילה הכנה עם
קישור לאתר אמא. כדי שההטמעה תעבוד באמת בכל אתר, השרת צריך לאפשר CORS
לשני הנתיבים הציבוריים האלה (הטוקן אנונימי ואין עוגיות, לכן `*` בטוח):

```
Access-Control-Allow-Origin: *
Access-Control-Allow-Headers: Content-Type, Authorization, X-IMA-Client
Access-Control-Allow-Methods: GET, POST, OPTIONS
```

זו התיקון היחיד שנדרש בצד השרת; הווידג'ט עצמו מוכן וייכנס לפעולה מיד
כשהכותרות יופיעו, בלי שינוי אצל המטמיעים.

## בדיקות

```bash
node --test ima-embed.test.mjs   # לוגיקת config/שפה/RTL/נפילה — בלי רשת
# פתיחה ידנית: ima-embed-test.html (עברית/אנגלית/ערבית + מצב API חסום)
```
