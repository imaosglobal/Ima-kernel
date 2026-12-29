// Server fallback guard (Ori 2026-12-29: the server must not fall).
import assert from 'node:assert';
import { localBrainReply, simpleMath, detectLang } from '../src/services/imaLocalBrain.js';
import { apiBases, parseBases, normalizeBase, CANONICAL_API_BASE } from '../src/services/imaEndpoints.js';

let passed = 0;
const check = (name, fn) => { fn(); passed += 1; console.log('ok', name); };

check('hebrew greeting answered locally', () => {
  assert.match(localBrainReply('שלום'), /אני כאן איתך/);
});
check('who are you, hebrew and english', () => {
  assert.match(localBrainReply('מי את?'), /אני אמא/);
  assert.match(localBrainReply('who are you?'), /I am IMA/);
});
check('unknown question is honest, never invented', () => {
  assert.match(localBrainReply('מה דעתך על פיזיקה קוונטית מתקדמת?'), /לא אמציא/);
  assert.match(localBrainReply('explain quantum chromodynamics'), /won't invent/);
});
check('simple math, safe parser', () => {
  assert.equal(simpleMath('כמה זה 12*3+4').val, 40);
  assert.equal(simpleMath('(2+3)*4').val, 20);
  assert.equal(simpleMath('10/0'), null);
  assert.equal(simpleMath('hello'), null);
  assert.match(localBrainReply('כמה זה 7+5'), /12/);
});
check('language detection', () => {
  assert.equal(detectLang('שלום'), 'he');
  assert.equal(detectLang('مرحبا'), 'ar');
  assert.equal(detectLang('привет'), 'ru');
  assert.equal(detectLang('hello'), 'en');
});
check('endpoints: canonical first, https only, deduped', () => {
  const bases = apiBases({ windowBases: ['https://ima-fallback.example.workers.dev', 'http://evil.example', CANONICAL_API_BASE], storageBases: null });
  assert.equal(bases[0], CANONICAL_API_BASE);
  assert.deepEqual(bases, [CANONICAL_API_BASE, 'https://ima-fallback.example.workers.dev']);
});
check('parse bases from storage string', () => {
  assert.deepEqual(parseBases('["https://a.example"]'), ['https://a.example']);
  assert.deepEqual(parseBases('https://a.example, https://a.example'), ['https://a.example']);
  assert.deepEqual(parseBases('not a url'), []);
  assert.equal(normalizeBase('http://localhost:8787'), 'http://localhost:8787');
  assert.equal(normalizeBase('javascript:alert(1)'), null);
});

console.log(`server-fallback: ${passed}/7 passed`);
