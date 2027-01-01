'use strict';
const assert = require('node:assert');
const { parseReal, weatherWords, daypart, warmLine } = require('../ima-ui/public/ima-real.js');

let n = 0;
function eq(actual, expected, label) { assert.deepStrictEqual(actual, expected, label); n++; }

eq(parseReal('מזג אוויר בתל אביב'), { action: 'weather', city: 'תל אביב' }, 'weather city');
eq(parseReal('מה מזג האוויר'), { action: 'weather', city: '' }, 'weather here');
eq(parseReal('weather in London'), { action: 'weather', city: 'London' }, 'weather en');
eq(parseReal('מה קרה היום'), { action: 'today' }, 'today');
eq(parseReal('היום בהיסטוריה'), { action: 'today' }, 'on this day');
eq(parseReal('כמה זה 100 דולר בשקלים'), { action: 'currency', amount: 100, from: 'USD' }, 'usd');
eq(parseReal('שער היורו בשקלים'), { action: 'currency', amount: 1, from: 'EUR' }, 'eur');
eq(parseReal('איך מגיעים לחוף הים'), { action: 'directions', place: 'חוף הים' }, 'directions');
eq(parseReal('אני עייף היום'), { action: 'feeling', mood: 'tired' }, 'tired');
eq(parseReal('אני עצובה'), { action: 'feeling', mood: 'sad' }, 'sad f');
eq(parseReal('אני שמחה'), { action: 'feeling', mood: 'happy' }, 'happy f');
eq(parseReal('מי זה אלברט איינשטיין'), { action: 'know', topic: 'אלברט איינשטיין' }, 'know who');
eq(parseReal('ספרי לי על הירח'), { action: 'know', topic: 'הירח' }, 'know topic');
eq(parseReal('מה השעה אצלך'), { action: 'now' }, 'now');
eq(parseReal('משימה: לקנות חלב'), null, 'tasks stay with chat computer');
eq(parseReal('כמה זה 7×8'), null, 'math stays with chat');
eq(parseReal('פתחי מוזיקה'), null, 'tools stay with chat');
eq(weatherWords(0)[1], 'שמיים נקיים', 'clear');
eq(weatherWords(61)[1], 'גשם', 'rain');
eq(daypart(new Date(2027, 0, 1, 9)), 'בוקר', 'morning');
eq(daypart(new Date(2027, 0, 1, 19)), 'ערב', 'evening');
assert.notStrictEqual(warmLine('sad', 0), warmLine('sad', 1), 'warm lines vary'); n++;
assert.ok(warmLine('lonely', 0).length > 10, 'warm lonely'); n++;

console.log('ima-real: ' + n + '/' + n + ' passed');
