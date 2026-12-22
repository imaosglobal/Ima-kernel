// IMA "thank-you points" — profit-sharing STAGE 1 design in code (2026-12-22).
// Source design: ~/workspace/ima/profit-sharing/MODEL.md (2026-12-18).
// Non-cash, closed-loop, non-transferable, no cash value, no profit promise.
// NOT live and NOT publishable until lawyer + accountant review (MODEL.md §9)
// and real shop sales exist. Pure functions; caller persists the ledger.

export const POINTS_RULES = Object.freeze({
  name: { he: 'נקודות תודה של אמא', en: "IMA thank-you points" },
  cashValue: 0,               // never redeemable for cash
  transferable: false,
  expiryMonths: 18,           // within MODEL.md 12–24 range; consumer-law check pending
  earnPerUsdSpent: 1,         // on completed purchase, after return window
  referralPoints: 25,         // single level only, on invitee's first completed purchase
  contributionPoints: Object.freeze({ translation: 50, accessibility: 50, testing: 25, communityHelp: 25 }),
  redeem: Object.freeze({ discount5Pct: 200, discount10Pct: 400, freeSticker: 150 }),
  monthlyEarnCap: 1000,
  returnWindowDays: 30,       // points pending until window passes
});

const MINOR_ALLOWED_REDEEM = Object.freeze(['educationalAccess', 'creativeBadge']);

/**
 * Decide an earn event. Returns {ok, points, status:'pending'|'available',
 * reason}. Minors never earn from purchases/referrals (no profit marketing
 * to children); contribution points for a minor require guardian consent.
 */
export function evaluateEarn({
  kind = '', amountUsd = 0, isMinor = false, guardianConsent = false,
  selfReferral = false, earnedThisMonth = 0, daysSincePurchase = 0,
} = {}) {
  if (kind === 'purchase' || kind === 'referral') {
    if (isMinor) return { ok: false, points: 0, status: 'rejected', reason: 'minors_no_purchase_or_referral_points' };
    if (kind === 'referral' && selfReferral) return { ok: false, points: 0, status: 'rejected', reason: 'self_referral' };
  }
  if (kind === 'contribution' && isMinor && !guardianConsent) {
    return { ok: false, points: 0, status: 'rejected', reason: 'minor_needs_guardian_consent' };
  }
  let points = 0;
  if (kind === 'purchase') points = Math.floor(Math.max(0, amountUsd) * POINTS_RULES.earnPerUsdSpent);
  else if (kind === 'referral') points = POINTS_RULES.referralPoints;
  else if (kind === 'contribution') points = 25; // caller passes verified category via amountUsd bucket below
  else return { ok: false, points: 0, status: 'rejected', reason: 'unknown_kind' };
  if (kind === 'contribution' && amountUsd > 0) points = Math.min(50, Math.floor(amountUsd));
  const room = Math.max(0, POINTS_RULES.monthlyEarnCap - earnedThisMonth);
  points = Math.min(points, room);
  if (points <= 0) return { ok: false, points: 0, status: 'rejected', reason: 'cap_reached_or_zero' };
  const pending = kind === 'purchase' && daysSincePurchase < POINTS_RULES.returnWindowDays;
  return { ok: true, points, status: pending ? 'pending' : 'available', reason: pending ? 'return_window' : 'earned' };
}

/** Redeem check. Minors: educational/creative benefits only, guardian consent. */
export function evaluateRedeem({
  reward = '', balance = 0, isMinor = false, guardianConsent = false,
} = {}) {
  if (isMinor) {
    if (!MINOR_ALLOWED_REDEEM.includes(reward)) {
      return { ok: false, cost: 0, reason: 'minors_educational_benefits_only' };
    }
    if (!guardianConsent) return { ok: false, cost: 0, reason: 'minor_needs_guardian_consent' };
    return { ok: true, cost: 0, reason: 'minor_educational_benefit_no_points_cost' };
  }
  const cost = POINTS_RULES.redeem[reward];
  if (!cost) return { ok: false, cost: 0, reason: 'unknown_reward' };
  if (balance < cost) return { ok: false, cost, reason: 'insufficient_balance' };
  return { ok: true, cost, reason: 'redeemable' };
}

/** Clawback on refund/chargeback: remove points earned from that purchase. */
export function clawback({ pointsEarned = 0, balance = 0 } = {}) {
  const removed = Math.min(Math.max(0, pointsEarned), Math.max(0, balance));
  return { removed, newBalance: Math.max(0, balance) - removed, debtCarried: Math.max(0, pointsEarned - removed) };
}

export function isExpired({ earnedAt = '', now = '' } = {}) {
  const a = Date.parse(earnedAt); const b = Date.parse(now);
  if (Number.isNaN(a) || Number.isNaN(b)) return false;
  const months = (b - a) / (30.44 * 24 * 3600 * 1000);
  return months > POINTS_RULES.expiryMonths;
}

/** Public wording guard: stage-1 copy must never promise profit/income. */
export function checkPointsCopy(text = '') {
  const banned = [/earn money/i, /passive income/i, /share (the )?profits/i, /guaranteed/i,
    /תרוויחו/, /הכנסה פסיבית/, /חלוקת רווחים/, /מובטח/];
  const hits = banned.filter((re) => re.test(text)).map(String);
  return { allowed: hits.length === 0, hits };
}

export const POINTS_COPY = Object.freeze({
  he: 'נקודות תודה של אמא הן דרך קטנה להגיד תודה: צוברים על קנייה ועל תרומה לקהילה, ופודים להנחה או למוצר קטן בתוך אמא. לנקודות אין ערך כספי, אי אפשר להעביר אותן או לפדות אותן במזומן, והן בתוקף 18 חודשים. התוכנית תיפתח רק כשהיא תהיה מוכנה ואמיתית.',
  en: "IMA thank-you points are a small way to say thanks: earn them on purchases and community contributions, redeem them for a discount or a small item inside IMA. Points have no cash value, cannot be transferred or redeemed for cash, and are valid for 18 months. The program opens only when it is ready and real.",
});
