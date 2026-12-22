// Consent measurement + retention/first-minute tests (Ori, 2026-12-22).
// Run: node ima-ui/scripts/test-measurement-retention.mjs
import assert from 'node:assert';
import {
  CONSENT_KEY, AGGREGATE_KEY, MIN_CELL, readConsent, setConsent,
  shouldAskConsent, mapEventName, sanitizeDimensions,
  recordAggregateEvent, aggregateCounts, flushAggregate,
  dashboardWithMeasurement, consentStrings,
} from '../src/consentMeasurement.js';
import {
  CHAT_KEY, LAST_VISIT_DAY_KEY, DAILY_GENERATION, inviteUrl, lastTopic,
  firstMinuteChips, whatImprovedToday, parseRetentionCommand,
  executeRetentionCommand, returnGreeting,
} from '../src/retentionFirstMinute.js';

let passed = 0;
function check(name, fn) { fn(); passed += 1; console.log('ok -', name); }
function memStorage(seed = {}) {
  const map = new Map(Object.entries(seed));
  return {
    getItem: k => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, v),
    removeItem: k => map.delete(k),
    map,
  };
}
const now = new Date('2026-12-22T10:00:00Z');
const granted = () => memStorage({ [CONSENT_KEY]: 'granted' });

// --- Consent gate ---
check('unasked consent counts nothing', () => {
  const st = memStorage();
  assert.equal(readConsent(st), null);
  assert.deepEqual(recordAggregateEvent(st, 'ima_visit', { language: 'he' }, now),
    { counted: false, reason: 'no-consent' });
  assert.equal(st.map.has(AGGREGATE_KEY), false);
});
check('denied consent counts nothing and erases counters', () => {
  const st = granted();
  recordAggregateEvent(st, 'ima_visit', { language: 'he' }, now);
  assert.equal(st.map.has(AGGREGATE_KEY), true);
  setConsent(st, false);
  assert.equal(readConsent(st), 'denied');
  assert.equal(st.map.has(AGGREGATE_KEY), false);
  assert.equal(recordAggregateEvent(st, 'ima_visit', {}, now).counted, false);
});
check('ask once, only after first answer, never after an answer', () => {
  assert.equal(shouldAskConsent(memStorage(), { answered: false }), false);
  assert.equal(shouldAskConsent(memStorage(), { answered: true }), true);
  assert.equal(shouldAskConsent(memStorage({ [CONSENT_KEY]: 'denied' }), { answered: true }), false);
  assert.equal(shouldAskConsent(granted(), { answered: true }), false);
});
check('consent strings he/en say no identifier, can decline', () => {
  assert.match(consentStrings('he').ask, /בלי מזהה/);
  assert.match(consentStrings('en').ask, /no identifier/i);
  assert.ok(consentStrings('he').deny.length && consentStrings('en').deny.length);
});

// --- Event mapping onto existing names (#251-253 / chat package) ---
check('existing events map to the five aggregates', () => {
  assert.equal(mapEventName('ima_visit'), 'arrival');
  assert.equal(mapEventName('ima_first_answer'), 'first_answer');
  assert.equal(mapEventName('ima_share_clicked'), 'share');
  assert.equal(mapEventName('ima_invite_family'), 'share');
  assert.equal(mapEventName('ima_feedback', { type: 'store_order_intent' }), 'order_intent');
  assert.equal(mapEventName('ima_feedback', { type: 'community_join' }), null);
  assert.equal(mapEventName('ima_login'), null);
  assert.equal(mapEventName('anything_free_form'), null);
});

// --- No PII / no identifiers, ever ---
check('sanitize strips identifiers, path, timezone, free text', () => {
  const dims = sanitizeDimensions({
    language: 'he', source: 'first-minute',
    anonymous_id: 'uuid-123', email: 'a@b.c', name: 'Someone',
    path: '/chat?q=secret', timezone: 'Asia/Jerusalem', text: 'my diary',
  });
  assert.deepEqual(dims, { language: 'he', source: 'first-minute' });
});
check('bad language/source fall to unknown, never echo input', () => {
  assert.deepEqual(sanitizeDimensions({ language: 'he-IL;drop', source: 'evil' }),
    { language: 'unknown', source: 'unknown' });
});
check('stored aggregate contains no identifier or timestamp', () => {
  const st = granted();
  recordAggregateEvent(st, 'ima_first_answer',
    { language: 'he', anonymous_id: 'uuid-123', email: 'a@b.c' }, now);
  const raw = st.map.get(AGGREGATE_KEY);
  assert.ok(!raw.includes('uuid-123') && !raw.includes('a@b.c'));
  assert.deepEqual(JSON.parse(raw), { '2026-12-22': { 'first_answer|he|unknown': 1 } });
});

// --- Aggregation + suppression + honest rates ---
check('small cells suppressed, totals/rates unknown until real', () => {
  const agg = aggregateCounts([{ '2026-12-22': { 'arrival|he|unknown': 3, 'first_answer|he|unknown': 2 } }]);
  assert.equal(agg.cells['2026-12-22|arrival|he|unknown'], null);
  assert.equal(agg.suppressed_cells, 2);
  assert.equal(agg.totals.arrival, null);
  assert.equal(agg.rates.first_answer_per_arrival, null);
});
check('aggregation sums maps and computes rates past MIN_CELL', () => {
  const a = { '2026-12-22': { 'arrival|he|family': 6, 'first_answer|he|family': 5, 'share|he|first-minute': 5 } };
  const b = { '2026-12-22': { 'arrival|he|family': 4, 'order_intent|he|store': 5, 'return|he|unknown': 5 } };
  const agg = aggregateCounts([a, b]);
  assert.equal(agg.totals.arrival, 10);
  assert.equal(agg.rates.first_answer_per_arrival, 0.5);
  assert.equal(agg.rates.share_per_first_answer, 1);
  assert.equal(agg.totals.order_intent, 5);
  assert.ok(MIN_CELL === 5);
});
check('flush needs consent, hands payload, clears counters', () => {
  assert.equal(flushAggregate(memStorage(), () => {}).flushed, false);
  const st = granted();
  recordAggregateEvent(st, 'ima_visit', { language: 'en' }, now);
  let payload = null;
  const r = flushAggregate(st, p => { payload = p; });
  assert.equal(r.flushed, true);
  assert.deepEqual(payload.counters, { '2026-12-22': { 'arrival|en|unknown': 1 } });
  assert.equal(st.map.has(AGGREGATE_KEY), false);
});

// --- Dashboard unknown -> measured, without inventing users ---
check('dashboard stays unknown with no measured cells', () => {
  const dash = { outside: { users: null, retention_d30: null } };
  const out = dashboardWithMeasurement(dash, aggregateCounts([]));
  assert.equal(out.measurement.status, 'unknown');
  assert.equal(out.outside.users, null);
});
check('dashboard measured block flips, users/retention stay null', () => {
  const agg = aggregateCounts([{ '2026-12-22': { 'arrival|he|unknown': 9, 'first_answer|he|unknown': 6 } }]);
  const out = dashboardWithMeasurement({ outside: { users: null, retention_d30: null } }, agg);
  assert.equal(out.measurement.status, 'measured');
  assert.equal(out.measurement.totals.arrival, 9);
  assert.equal(out.outside.users, null); // events are not people
  assert.equal(out.outside.retention_d30, null);
});

// --- Retention / fun first minute ---
check('invite URLs match existing ref shapes', () => {
  assert.equal(inviteUrl('he', 'family'),
    'https://imaosglobal.github.io/Ima-kernel/?lang=he&tab=chat&ref=family');
  assert.match(inviteUrl('en', 'first-minute'), /ref=first-minute&utm_campaign=ima-delight/);
});
check('share moment only after first answer', () => {
  const before = firstMinuteChips({ lang: 'he', answered: false }).map(c => c.id);
  const after = firstMinuteChips({ lang: 'he', answered: true }).map(c => c.id);
  assert.ok(!before.includes('share') && !before.includes('invite-family'));
  assert.ok(after.includes('share') && after.includes('invite-family'));
  assert.ok(before.includes('what-improved'));
});
check('continue-learning reuses existing chat key, local only', () => {
  const seed = JSON.stringify([
    { role: 'user', text: 'איך לומדים גיטרה?' }, { role: 'ima', text: 'בשמחה…' },
  ]);
  const st = memStorage({ [CHAT_KEY]: seed });
  assert.equal(CHAT_KEY, 'ima-presence-chat-v1');
  assert.equal(lastTopic(st), 'איך לומדים גיטרה?');
  const chips = firstMinuteChips({ lang: 'he', answered: true, storage: st });
  assert.match(chips[0].command, /גיטרה/);
  assert.equal(lastTopic(memStorage()), null);
});
check('what improved today he/en, truthful not-live status', () => {
  const he = whatImprovedToday('he');
  assert.match(he, /היום גדלתי קצת/);
  assert.match(he, /עוד לא עלה לאוויר/);
  assert.match(whatImprovedToday('en'), /not live yet/i);
  assert.equal(DAILY_GENERATION.version, 'ima-gen-2026-12-22.1');
  const live = { ...DAILY_GENERATION, status: 'LIVE_VERIFIED' };
  assert.match(whatImprovedToday('he', live), /כבר חי/);
  assert.match(whatImprovedToday('he', null), /עוד לא סיימתי/);
});
check('retention commands he/en parse and execute in chat', () => {
  assert.equal(parseRetentionCommand('מה השתפר אצלך היום?').action, 'what-improved');
  assert.equal(parseRetentionCommand('what improved in you today?').action, 'what-improved');
  assert.equal(parseRetentionCommand('להזמין משפחה').action, 'invite-family');
  assert.equal(parseRetentionCommand('מה שלומך?'), null); // falls to her brain
  const r = executeRetentionCommand({ action: 'invite-family' }, { lang: 'he' });
  assert.match(r.card.url, /ref=family/);
  assert.match(executeRetentionCommand({ action: 'what-improved' }, { lang: 'en' }).reply, /grew a little/);
});
check('return greeting: later day only, day stored, nothing sent', () => {
  const st = memStorage();
  assert.equal(returnGreeting(st, 'he', now), null); // first visit
  assert.equal(st.map.get(LAST_VISIT_DAY_KEY), '2026-12-22');
  assert.equal(returnGreeting(st, 'he', now), null); // same day
  const next = new Date('2026-12-24T09:00:00Z');
  assert.match(returnGreeting(st, 'he', next), /חזרת/);
  assert.match(returnGreeting(memStorage({ [LAST_VISIT_DAY_KEY]: '2026-12-20' }), 'en', now), /came back/);
});

console.log(`\n${passed} checks passed`);
