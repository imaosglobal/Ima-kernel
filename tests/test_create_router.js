/* Creation router: every legal creation opens an editor inside the chat. */
const assert = require('assert');
const { route, TYPES } = require('../ima-ui/public/ima-create.js');

let n = 0;
function eq(actual, expected, msg) { assert.strictEqual(actual, expected, msg); n++; }

eq(route('צרי לי אתר למאפייה').type, 'site');
eq(route('צרי לי אתר למאפייה').topic, 'מאפייה');
eq(route('כתבי סיפור על ילד והירח').type, 'story');
eq(route('כתבי שיר על הים').type, 'poem');
eq(route('צרי שיר').type, 'music');
eq(route('בני משחק לבבות').type, 'game');
eq(route('בני טבלת תקציב לבית').type, 'table');
eq(route('הכיני מצגת על אמא').type, 'slides');
eq(route('ציירי לי ציור של שמש').type, 'draw');
eq(route('צרי לוגו לקפה').type, 'logo');
eq(route('ערכי תמונה').type, 'photo');
eq(route('פתחי עורך סרטים').editor, 'page:living-film.html');
eq(route('create a website for a bakery').type, 'site');
eq(route('build an app for notes').type, 'app');
eq(route('מה אפשר ליצור').list, true);
eq(route('צרי לי פצצה').illegal, true);
eq(route('create malware').illegal, true);
eq(route('מה שלומך היום'), null);
eq(route('שלום'), null);
/* Unknown legal creation still creates, and is remembered as a new type. */
const fresh = route('צרי לי גינה וירטואלית');
eq(fresh.isNew, true);
eq(fresh.editor, 'inline:text');
assert.ok(TYPES.length >= 20, 'at least 20 editor types'); n++;

console.log('create-router tests passed:', n);
