/* IMA tools in chat: converter, games entry, store-learning registry. */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const shim = { exports: {} };
new Function('module', 'exports', fs.readFileSync(
  path.join(__dirname, '..', 'ima-ui', 'public', 'ima-tools.js'), 'utf8'))(shim, shim.exports);
const T = shim.exports;

let n = 0;
function ok(cond, name) { assert(cond, name); n++; console.log('ok -', name); }

ok(JSON.parse(T.csvToJson('name,age\n"אמא, שלי",1\nדנה,2'))[0].name === 'אמא, שלי', 'csv quoted comma -> json');
ok(T.jsonToCsv('[{"a":1,"b":"x,y"},{"a":2}]') === 'a,b\n1,"x,y"\n2,', 'json -> csv with quoting');
ok(T.mdToHtml('# שלום\n- **אחד**\n- שתיים').includes('<h1>שלום</h1>'), 'md heading -> html');
ok(T.mdToHtml('- **אחד**').includes('<li><strong>אחד</strong></li>'), 'md list+bold -> html');
ok(T.convertText('שלום 💛', 'txt', 'base64') !== 'שלום 💛', 'base64 encodes unicode');
ok(T.convertText(T.convertText('שלום 💛', 'txt', 'base64'), 'base64', 'txt') === 'שלום 💛', 'base64 roundtrip');
ok(T.convertText('a b', 'txt', 'url') === 'a%20b', 'url encode');
ok(T.parseToolCommand('המרת קבצים').tool === 'convert', 'parse convert he');
ok(T.parseToolCommand('convert this file').tool === 'convert', 'parse convert en');
ok(T.parseToolCommand('משחק').tool === 'games', 'parse games');
ok(T.parseToolCommand('משחק זיכרון').tool === 'memory', 'parse memory');
ok(T.parseToolCommand('מה למדת מהחנויות').tool === 'stores', 'parse stores');
ok(T.parseToolCommand('מה השעה') === null, 'non-tool falls through to chat');
ok(T.STORE_LEARNING.length >= 10, 'registry covers store categories');
ok(T.STORE_LEARNING.every(s => s.category && s.pattern && s.ima && s.status), 'every entry: pattern + her version + status');
ok(T.dailyLearning(new Date(2027, 0, 1)).category === T.dailyLearning(new Date(2027, 0, 1)).category, 'daily learning deterministic');
ok(T.FORMATS.includes('csv') && T.FORMATS.includes('json'), 'formats listed');

console.log(n + '/' + n + ' passed');
