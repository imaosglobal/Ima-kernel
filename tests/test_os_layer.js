'use strict';
const assert = require('assert');
const IMAOS = require('../ima-ui/public/ima-os.js');

assert.ok(IMAOS.registry.length >= 15, 'registry covers OS families');
const ids = new Set(IMAOS.registry.map(o => o.id));
assert.strictEqual(ids.size, IMAOS.registry.length, 'unique ids');
for (const o of IMAOS.registry) {
  assert.ok(['live','wrapper','planned','advise'].includes(o.status), o.id + ' honest status');
  assert.ok(o.name && o.layer && o.learn, o.id + ' complete');
}
assert.strictEqual(IMAOS.registry.find(o => o.id === 'car').status, 'advise', 'car advise only');
assert.strictEqual(IMAOS.detect({userAgent:'Mozilla Android 14', language:'he-IL', maxTouchPoints:5}, {screen:{width:390,height:844}}).os, 'android');
assert.strictEqual(IMAOS.detect({userAgent:'iPhone Safari', language:'en'}, {screen:{width:390,height:844}}).os, 'ios');
assert.strictEqual(IMAOS.detect({userAgent:'Windows NT 10.0', language:'he'}, {screen:{width:1920,height:1080}}).os, 'windows');
assert.strictEqual(IMAOS.detect({userAgent:'CrOS x86_64', language:'he'}, {screen:{width:1366,height:768}}).os, 'chromeos');
assert.strictEqual(IMAOS.addPartner('', 'web', 'x'), null, 'empty partner rejected');
assert.strictEqual(IMAOS.addImprovement('web', '  '), null, 'empty improvement rejected');
const focus = IMAOS.dailyFocus(new Date('2027-01-01T12:00:00Z'));
assert.ok(ids.has(focus.id), 'daily focus in registry');
console.log('os layer tests passed');
