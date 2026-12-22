// Local tests for storeRouting + thankYouPoints. Run: node this file.
import assert from 'node:assert';
import {
  DEFAULT_STORE_CONFIG, validateStoreConfig, resolveStoreRoute,
  checkMediationLink, ISRAEL_PRICES_ILS,
} from '../src/services/storeRouting.js';
import {
  evaluateEarn, evaluateRedeem, clawback, isExpired, checkPointsCopy, POINTS_COPY,
} from '../src/services/thankYouPoints.js';

let n = 0; const ok = (c, m) => { assert.ok(c, m); n += 1; };

// Default config: nothing orderable, honest intent-only everywhere.
ok(validateStoreConfig().length === 0, 'default config valid');
let r = resolveStoreRoute({ country: 'IL' });
ok(r.route === 'intent_only' && !r.orderable && r.currency === 'ILS', 'IL intent-only ILS');
ok(r.disclosure.he.includes('לא נגבה תשלום'), 'IL honest he disclosure');
r = resolveStoreRoute({ country: 'US' });
ok(r.route === 'intent_only' && !r.orderable, 'US intent-only until published+payout');

// Published without Stripe Connect payout = still not orderable (no fake checkout).
const noPayout = structuredClone(DEFAULT_STORE_CONFIG);
noPayout.fourthwall = { storeUrl: 'https://ima.fourthwall.com', published: true, payoutReady: false, shipsToIsrael: false };
ok(!resolveStoreRoute({ country: 'US', cfg: noPayout }).orderable, 'no payout -> not orderable');
ok(validateStoreConfig(noPayout).some((p) => p.includes('stripe')), 'validator flags payout gate');

const live = structuredClone(noPayout); live.fourthwall.payoutReady = true;
r = resolveStoreRoute({ country: 'DE', cfg: live });
ok(r.route === 'fourthwall' && r.orderable && r.url.startsWith('https://'), 'world -> fourthwall when live');
r = resolveStoreRoute({ country: 'IL', cfg: live });
ok(r.route === 'intent_only', 'IL never sent to fourthwall while shipping suspended');

// Israel route needs platform + עוסק/accountant + sample + URL, all of them.
const il = structuredClone(DEFAULT_STORE_CONFIG);
il.israel = { storeUrl: 'https://ima.co.il', platformChosen: 'shopify', businessReady: true, sampleVerified: false, currency: 'ILS' };
ok(!resolveStoreRoute({ country: 'IL', cfg: il }).orderable, 'IL blocked until sample verified');
il.israel.sampleVerified = true;
r = resolveStoreRoute({ country: 'ישראל', cfg: il });
ok(r.route === 'israel' && r.orderable && r.currency === 'ILS', 'IL route ready -> shekel store');
ok(ISRAEL_PRICES_ILS.tee === 119 && ISRAEL_PRICES_ILS.hoodie === 179, 'IL prices from ROUTE.md');

// Mediation: Affiracle closed, disclosure mandatory, no earnings promise.
ok(!checkMediationLink({ program: 'affiracle', disclosed: true, disclosureText: 'x' }).allowed, 'affiracle closed');
ok(!checkMediationLink({ program: 'other' }).allowed, 'disclosure required');
ok(checkMediationLink({ program: 'other', disclosed: true, disclosureText: 'affiliate' }).allowed, 'disclosed link allowed');
ok(!checkMediationLink({ program: 'other', disclosed: true, disclosureText: 'x', promisesEarnings: true }).allowed, 'no earnings promise');

// Points stage 1: non-cash, minors protected, caps, clawback, expiry, copy.
ok(evaluateEarn({ kind: 'purchase', amountUsd: 28, daysSincePurchase: 5 }).status === 'pending', 'purchase points pending in return window');
ok(evaluateEarn({ kind: 'purchase', amountUsd: 28, daysSincePurchase: 40 }).points === 28, 'points after window');
ok(!evaluateEarn({ kind: 'purchase', amountUsd: 28, isMinor: true }).ok, 'minor no purchase points');
ok(!evaluateEarn({ kind: 'referral', selfReferral: true }).ok, 'no self referral');
ok(!evaluateEarn({ kind: 'contribution', isMinor: true }).ok, 'minor contribution needs guardian');
ok(evaluateEarn({ kind: 'contribution', isMinor: true, guardianConsent: true }).ok, 'minor contribution with guardian');
ok(evaluateEarn({ kind: 'purchase', amountUsd: 5000, daysSincePurchase: 40 }).points === 1000, 'monthly cap');
ok(!evaluateRedeem({ reward: 'discount5Pct', balance: 500, isMinor: true, guardianConsent: true }).ok, 'minor no discount redeem');
ok(evaluateRedeem({ reward: 'educationalAccess', isMinor: true, guardianConsent: true }).ok, 'minor educational benefit');
ok(evaluateRedeem({ reward: 'discount5Pct', balance: 200 }).ok, 'adult redeem');
ok(clawback({ pointsEarned: 28, balance: 10 }).newBalance === 0, 'clawback floors at zero');
ok(isExpired({ earnedAt: '2025-01-01', now: '2026-12-22' }), 'expiry 18mo');
ok(checkPointsCopy(POINTS_COPY.he).allowed && checkPointsCopy(POINTS_COPY.en).allowed, 'official copy clean');
ok(!checkPointsCopy('Earn money with IMA, passive income!').allowed, 'profit copy blocked');

console.log(`pilot-revenue tests: ${n}/${n} passed`);
