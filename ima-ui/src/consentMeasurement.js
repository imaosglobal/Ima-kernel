// Consent-first aggregate measurement (Ori, 2026-12-22, acceleration C).
//
// Why this exists: services/analytics.js today sends an anonymous_id,
// timezone, locale, path and GA4 events with no consent gate. That turns
// "users/installs/retention unknown" (docs/metrics/dashboard.json) into
// numbers only by tracking people. This module is the opposite route:
// explicit consent first, aggregate counters only, no identifiers ever.
//
// It does NOT replace trackImaEvent call sites (#251-#253 growth,
// chat-computer package): it gates and translates their existing event
// names into five aggregate events. Wiring = wrap the sink, see
// docs/IMA_CONSENT_MEASUREMENT_RETENTION.md. No network in this module.

export const CONSENT_KEY = 'ima-measurement-consent-v1';
export const AGGREGATE_KEY = 'ima-measurement-aggregate-v1';
export const MEASUREMENT_SCHEMA = 'ima-consent-measurement/1';
// Small groups are suppressed, never published: a count of 1 in a rare
// language+source cell can point at a person.
export const MIN_CELL = 5;

export const AGGREGATE_EVENTS = ['arrival', 'first_answer', 'return', 'share', 'order_intent'];

// Existing event names (PublicApp.jsx / StoreCommunity.jsx) -> aggregate.
// Anything unmapped is dropped, never forwarded as free-form telemetry.
const EVENT_MAP = {
  ima_visit: 'arrival',
  ima_first_answer: 'first_answer',
  ima_return: 'return',
  ima_share_clicked: 'share',
  ima_invite_family: 'share',
  ima_order_intent: 'order_intent',
};
// ima_feedback only counts when it is the store order-intent subtype.
const FEEDBACK_ORDER_TYPE = 'store_order_intent';

// Allowlisted dimensions only. Everything else — anonymous_id, email,
// name, path, timezone, locale, free text, timestamps — is stripped.
const SOURCES = new Set(['presence-home', 'first-minute', 'family', 'share', 'store', 'community', 'embed', 'unknown']);

export function mapEventName(name, properties = {}) {
  if (name === 'ima_feedback') {
    return properties?.type === FEEDBACK_ORDER_TYPE ? 'order_intent' : null;
  }
  if (AGGREGATE_EVENTS.includes(name)) return name;
  return EVENT_MAP[name] ?? null;
}

export function sanitizeDimensions(properties = {}) {
  const rawLang = String(properties.language ?? properties.lang ?? '').toLowerCase();
  const language = /^[a-z]{2,3}$/.test(rawLang) ? rawLang : 'unknown';
  const rawSource = String(properties.source ?? properties.ref ?? 'unknown');
  const source = SOURCES.has(rawSource) ? rawSource : 'unknown';
  return { language, source };
}

export function dayBucket(now = new Date()) {
  return now.toISOString().slice(0, 10); // day only, never a timestamp
}

// Consent is explicit and tri-state: 'granted' | 'denied' | null (unasked).
// Silence, sign-in, or using the chat are never consent.
export function readConsent(storage) {
  try {
    const v = storage?.getItem(CONSENT_KEY);
    return v === 'granted' || v === 'denied' ? v : null;
  } catch { return null; }
}

export function setConsent(storage, granted) {
  const value = granted ? 'granted' : 'denied';
  try {
    storage?.setItem(CONSENT_KEY, value);
    if (!granted) storage?.removeItem?.(AGGREGATE_KEY); // revoke erases local counters
  } catch { /* storage is best-effort; consent still gates in-memory */ }
  return value;
}

export const CONSENT_STRINGS = {
  he: {
    ask: 'אפשר לבקש משהו קטן? כדי לדעת אם אנשים מגיעים, חוזרים ונהנים איתי, אשמח לספור רק מספרים כלליים — הגעה, תשובה ראשונה, חזרה, שיתוף וכוונת הזמנה. בלי שם, בלי מזהה, בלי מעקב אחריך. אפשר לסרב, ואפשר לשנות בכל רגע.',
    grant: 'כן, לספור באופן כללי',
    deny: 'לא תודה',
    granted: 'תודה. אספור רק מספרים כלליים, בלי שום דבר שמזהה אותך.',
    denied: 'בסדר גמור. לא אספור כלום, ואמשיך להיות כאן בשבילך בדיוק אותו דבר.',
  },
  en: {
    ask: 'May I ask something small? To learn whether people arrive, return and enjoy being with me, I would like to count only general numbers — arrival, first answer, return, share and order intent. No name, no identifier, no tracking you. You can decline, and change your mind anytime.',
    grant: 'Yes, count in aggregate',
    deny: 'No thanks',
    granted: 'Thank you. I will count only general numbers, nothing that identifies you.',
    denied: 'Of course. I will count nothing, and be here for you exactly the same.',
  },
};
export function consentStrings(lang = 'he') {
  return CONSENT_STRINGS[lang] ?? CONSENT_STRINGS.en;
}
// Ask once, gently, after value was delivered — never at the door,
// never again after an answer either way.
export function shouldAskConsent(storage, { answered = false } = {}) {
  return answered && readConsent(storage) === null;
}

function loadAggregate(storage) {
  try {
    const raw = storage?.getItem(AGGREGATE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch { return {}; }
}

// Record one aggregate increment. Returns {counted:false, reason} unless
// consent is granted AND the event maps. The stored shape is counters
// keyed by day/event/language/source — there is no event log to leak.
export function recordAggregateEvent(storage, name, properties = {}, now = new Date()) {
  if (readConsent(storage) !== 'granted') return { counted: false, reason: 'no-consent' };
  const event = mapEventName(name, properties);
  if (!event) return { counted: false, reason: 'unmapped-event' };
  const { language, source } = sanitizeDimensions(properties);
  const day = dayBucket(now);
  const agg = loadAggregate(storage);
  agg[day] ??= {};
  const cell = `${event}|${language}|${source}`;
  agg[day][cell] = (agg[day][cell] ?? 0) + 1;
  try { storage?.setItem(AGGREGATE_KEY, JSON.stringify(agg)); } catch { /* best-effort */ }
  return { counted: true, event, language, source, day };
}

// Pure aggregation over counter maps (local flush or server-side sums).
// Cells below MIN_CELL are suppressed to null; rates need a real
// denominator or stay null (unknown, never invented — metrics rule).
export function aggregateCounts(counterMaps = []) {
  const cells = {};
  for (const map of counterMaps) {
    for (const [day, dayCells] of Object.entries(map ?? {})) {
      for (const [cell, n] of Object.entries(dayCells ?? {})) {
        if (!Number.isFinite(n) || n <= 0) continue;
        const [event, language, source] = cell.split('|');
        if (!AGGREGATE_EVENTS.includes(event)) continue;
        const key = `${day}|${event}|${language}|${source}`;
        cells[key] = (cells[key] ?? 0) + n;
      }
    }
  }
  const totals = Object.fromEntries(AGGREGATE_EVENTS.map(e => [e, 0]));
  const published = {};
  let suppressedCells = 0;
  for (const [key, n] of Object.entries(cells)) {
    const event = key.split('|')[1];
    if (n < MIN_CELL) { published[key] = null; suppressedCells += 1; continue; }
    published[key] = n;
    totals[event] += n;
  }
  const rate = (num, den) => (den >= MIN_CELL ? Math.round((num / den) * 1000) / 1000 : null);
  return {
    schema: MEASUREMENT_SCHEMA,
    min_cell: MIN_CELL,
    cells: published,
    suppressed_cells: suppressedCells,
    totals: Object.fromEntries(AGGREGATE_EVENTS.map(e => [e, totals[e] >= MIN_CELL ? totals[e] : null])),
    rates: {
      first_answer_per_arrival: rate(totals.first_answer, totals.arrival),
      return_per_arrival: rate(totals.return, totals.arrival),
      share_per_first_answer: rate(totals.share, totals.first_answer),
      order_intent_per_arrival: rate(totals.order_intent, totals.arrival),
    },
  };
}

// Flush = hand the aggregate payload to an injected sink and clear local
// counters. Without consent there is nothing to flush, by construction.
export function flushAggregate(storage, sink) {
  if (readConsent(storage) !== 'granted') return { flushed: false, reason: 'no-consent' };
  const payload = { schema: MEASUREMENT_SCHEMA, counters: loadAggregate(storage) };
  if (typeof sink === 'function') sink(payload);
  try { storage?.removeItem?.(AGGREGATE_KEY); } catch { /* best-effort */ }
  return { flushed: true, payload };
}

// Dashboard unknown -> measured, honestly: aggregate events measure
// activity, NOT people. users/installs/retention_d30 stay null until a
// method that can actually know them exists; only the new measured
// block flips from unknown to numbers once cells pass MIN_CELL.
export function dashboardWithMeasurement(dashboard, aggregated) {
  const measured = aggregated && AGGREGATE_EVENTS.some(e => aggregated.totals?.[e] != null);
  return {
    ...dashboard,
    outside: { ...(dashboard?.outside ?? {}) },
    measurement: {
      schema: MEASUREMENT_SCHEMA,
      status: measured ? 'measured' : 'unknown',
      consent: 'explicit-opt-in',
      identifiers: 'none',
      totals: aggregated?.totals ?? Object.fromEntries(AGGREGATE_EVENTS.map(e => [e, null])),
      rates: aggregated?.rates ?? {
        first_answer_per_arrival: null, return_per_arrival: null,
        share_per_first_answer: null, order_intent_per_arrival: null,
      },
      suppressed_cells: aggregated?.suppressed_cells ?? 0,
      note: 'Aggregate consented event counts, not users. null = unknown or suppressed small cell, never zero or invented.',
    },
  };
}
