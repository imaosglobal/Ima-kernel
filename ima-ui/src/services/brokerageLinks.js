// Brokerage link routing — mirrors revenue/link_registry.json.
// A link is shown only when the agreement AND payout route are verified
// by Ori. Registration alone is never presented as revenue, and every
// shown link carries sponsored/nofollow rel plus a visible disclosure.
export const BROKERAGE_LINKS = [
  {
    id: 'affiracle-aliexpress',
    provider: 'Affiracle',
    program: 'AliExpress Affiliate',
    url: 'https://affiracle.com/he/aliexpress.html?AFFID=AFF9334',
    status: 'pending_verification',
    agreementVerified: false,
    payoutVerified: false,
  },
];

export function routableBrokerageLinks() {
  return BROKERAGE_LINKS.filter(
    link => link.status === 'active' && link.agreementVerified && link.payoutVerified,
  );
}
