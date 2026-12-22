// IMA store routing + mediation disclosure gate (prepared 2026-12-22, local).
// Pure functions, no network, no checkout. Truth before announcement:
// a route is only "orderable" when every human/money gate behind it is
// explicitly marked ready by Ori. Anything else is honest order-intent only.
//
// Gates (all Ori-owned, none settable by code alone):
//  - fourthwall.payoutReady   : Stripe Connect payout setup completed by Ori
//  - fourthwall.published     : store set Live in Fourthwall admin by Ori
//  - israel.platformChosen    : 'shopify' | 'woocommerce' (Ori decision)
//  - israel.businessReady     : עוסק/חברה + accountant check done (Ori)
//  - israel.sampleVerified    : sample order to Israel checked (Ori budget)
//  - mediation.affiracleOpen  : stays false until Ori says ready (2026-12-19)

export const DEFAULT_STORE_CONFIG = Object.freeze({
  fourthwall: Object.freeze({
    storeUrl: '',            // e.g. https://<handle>.fourthwall.com — Ori supplies
    published: false,
    payoutReady: false,      // Stripe Connect — money gate, Ori only
    shipsToIsrael: false,    // temporarily suspended, checked 2026-12-18/19
  }),
  israel: Object.freeze({
    storeUrl: '',
    platformChosen: '',      // '' | 'shopify' | 'woocommerce'
    businessReady: false,    // עוסק + invoices + accountant — Ori only
    sampleVerified: false,
    currency: 'ILS',
  }),
  mediation: Object.freeze({
    affiracleOpen: false,    // "עדיין לא, נשאיר סגור" — Ori, 2026-12-19
  }),
});

// Proposed Israel prices (₪, incl. shipping) from israel-store/ROUTE.md
// 2026-12-19 — estimates before sample-order cost verification, NOT live.
export const ISRAEL_PRICES_ILS = Object.freeze({
  tee: 119, hoodie: 179, mug: 79, tote: 119,
  poster: 99, kidsTee: 99, sticker: 39,
});

function isHttpsUrl(u) {
  try { return new URL(u).protocol === 'https:'; } catch { return false; }
}

/** Validate a config; returns list of problems. Never throws. */
export function validateStoreConfig(cfg = DEFAULT_STORE_CONFIG) {
  const problems = [];
  const fw = cfg.fourthwall || {};
  const il = cfg.israel || {};
  if (fw.published && !isHttpsUrl(fw.storeUrl)) problems.push('fourthwall.published_without_https_storeUrl');
  if (fw.published && !fw.payoutReady) problems.push('fourthwall.published_without_payoutReady_stripe_connect');
  if (il.storeUrl && !isHttpsUrl(il.storeUrl)) problems.push('israel.storeUrl_not_https');
  if (il.storeUrl && !il.platformChosen) problems.push('israel.storeUrl_without_platform_decision');
  if (il.storeUrl && !il.businessReady) problems.push('israel.storeUrl_without_osek_accountant_gate');
  if (il.platformChosen && !['shopify', 'woocommerce'].includes(il.platformChosen)) {
    problems.push('israel.platformChosen_invalid');
  }
  return problems;
}

export function fourthwallOrderable(cfg = DEFAULT_STORE_CONFIG) {
  const fw = cfg.fourthwall || {};
  return Boolean(fw.published && fw.payoutReady && isHttpsUrl(fw.storeUrl));
}

export function israelOrderable(cfg = DEFAULT_STORE_CONFIG) {
  const il = cfg.israel || {};
  return Boolean(
    il.platformChosen && il.businessReady && il.sampleVerified && isHttpsUrl(il.storeUrl),
  );
}

/**
 * Decide the honest order path for a visitor.
 * Returns { route: 'fourthwall'|'israel'|'intent_only', orderable, url,
 *           currency, reason, disclosure: {he, en} }
 * Israel visitors never get sent to Fourthwall checkout while shipping to
 * Israel is suspended — they get the ILS route or honest intent-only.
 */
export function resolveStoreRoute({ country = '', cfg = DEFAULT_STORE_CONFIG } = {}) {
  const cc = String(country).trim().toUpperCase();
  const isIsrael = cc === 'IL' || cc === 'ISRAEL' || cc === 'ישראל';
  if (isIsrael) {
    if (israelOrderable(cfg)) {
      return {
        route: 'israel', orderable: true, url: cfg.israel.storeUrl, currency: 'ILS',
        reason: 'israel_route_ready',
        disclosure: {
          he: 'הזמנה בחנות ישראל, בשקלים. ייצור ומשלוח לפי המוצר; פרטים מלאים בתשלום.',
          en: 'Ordering in the Israel store, in shekels. Production and shipping details at checkout.',
        },
      };
    }
    return {
      route: 'intent_only', orderable: false, url: '', currency: 'ILS',
      reason: cfg.fourthwall?.shipsToIsrael ? 'israel_route_not_ready' : 'fourthwall_shipping_to_israel_suspended_israel_route_not_ready',
      disclosure: {
        he: 'החנות לישראל עדיין לא פתוחה להזמנות — משלוח Fourthwall לישראל מושעה זמנית, והחנות הישראלית בשקלים בהכנה. אפשר להשאיר כוונת הזמנה ונעדכן כשהיא תיפתח. לא נגבה תשלום עכשיו.',
        en: 'The Israel store is not open for orders yet — Fourthwall shipping to Israel is temporarily suspended, and the shekel store is in preparation. You can leave an order intention and we will update you. No payment is taken now.',
      },
    };
  }
  if (fourthwallOrderable(cfg)) {
    return {
      route: 'fourthwall', orderable: true, url: cfg.fourthwall.storeUrl, currency: 'USD',
      reason: 'fourthwall_live',
      disclosure: {
        he: 'הזמנה דרך Fourthwall: ייצור לפי הזמנה, משלוח מחושב בתשלום, בדרך כלל 1–4 שבועות לפי יעד. החזרה על פגם ייצור בלבד.',
        en: 'Ordering via Fourthwall: made to order, shipping calculated at checkout, typically 1–4 weeks by destination. Returns for production defects only.',
      },
    };
  }
  return {
    route: 'intent_only', orderable: false, url: '', currency: 'USD',
    reason: 'fourthwall_not_published_or_payout_not_ready',
    disclosure: {
      he: 'החנות עדיין לא פתוחה להזמנות. אפשר להשאיר כוונת הזמנה ונעדכן כשהיא תיפתח. לא נגבה תשלום עכשיו.',
      en: 'The store is not open for orders yet. You can leave an order intention and we will update you. No payment is taken now.',
    },
  };
}

/**
 * Mediation/affiliate disclosure check. A mediated link may be shown only
 * when: the program is open (Affiracle stays closed until Ori opens it),
 * the relationship is disclosed in the visitor's language next to the link,
 * and no earnings/profit promise is made. Returns {allowed, problems[]}.
 */
export function checkMediationLink({
  program = '', disclosed = false, disclosureText = '',
  promisesEarnings = false, cfg = DEFAULT_STORE_CONFIG,
} = {}) {
  const problems = [];
  if (String(program).toLowerCase() === 'affiracle' && !cfg.mediation?.affiracleOpen) {
    problems.push('affiracle_closed_by_ori');
  }
  if (!disclosed || !String(disclosureText).trim()) problems.push('missing_affiliate_disclosure');
  if (promisesEarnings) problems.push('earnings_promise_forbidden');
  return { allowed: problems.length === 0, problems };
}

export const MEDIATION_DISCLOSURE = Object.freeze({
  he: 'קישור שותפים: אם תקנו דרכו, אמא עשויה לקבל עמלה — בלי תוספת מחיר עבורכם. ההמלצה ניתנת כי היא מתאימה לכם, לא בגלל העמלה.',
  en: 'Affiliate link: if you buy through it, IMA may earn a commission at no extra cost to you. The recommendation is made because it fits you, not because of the commission.',
});
