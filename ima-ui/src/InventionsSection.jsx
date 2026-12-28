import React, { useState } from 'react';
import { INVENTIONS, inventionText, retailEstimateUsd } from './services/inventions';
import { registerInventionInterest } from './services/storeAdapter';
import { trackImaEvent } from './services/analytics';
import { formatPrice, translator } from './localization';

// Creator inventions inside the shop (Ori Cohen, 2026-12-28; spec:
// creator/inventions/SHOP_TAB_SPEC.md). Concept display + interest
// only — no checkout, no order, no payment — until a manufactured,
// safety-verified product, a signed Israeli fiscal body, real
// price/shipping, patent advice and Ori's approval all exist.
// Interest is real: it is logged locally and sent through the same
// feedback path as store order intents (registerInventionInterest).

const SHAPES = {
  window: 'M28 14 L92 14 L92 94 L28 94 Z M28 54 L92 54 M60 14 L60 94',
  chip: 'M38 30 L82 30 L82 78 L38 78 Z M48 30 L48 16 M60 30 L60 16 M72 30 L72 16 M48 92 L48 78 M60 92 L60 78 M72 92 L72 78',
  memory: 'M60 14 L92 30 L92 62 Q92 86 60 96 Q28 86 28 62 L28 30 Z M46 52 L57 63 L76 42',
  bridge: 'M16 78 Q60 30 104 78 M16 78 L104 78 M36 62 L36 78 M60 50 L60 78 M84 62 L84 78',
  evidence: 'M34 12 L74 12 L88 28 L88 96 L34 96 Z M44 40 L78 40 M44 56 L78 56 M44 72 L66 72',
  spark: 'M60 10 L68 44 L102 52 L68 60 L60 96 L52 60 L18 52 L52 44 Z',
};

// Clipper diagram: all five fingers fully inside independent channels
// (thumb in its side channel), suction arrows down into the sealed,
// removable, filtered debris chamber — labeled, so where the clipped
// nails go is visible, not just written.
function ClipperDiagram({ label, chamberLabel }) {
  const fingers = [30, 46, 62, 78];
  return <svg viewBox="0 0 120 108" role="img" aria-label={label}
    style={{ width: '100%', height: 'auto', display: 'block' }}>
    <rect x="14" y="10" width="92" height="58" rx="16" fill="#2e1a52" opacity="0.92" />
    {fingers.map(x => <g key={x}>
      <rect x={x - 5} y="18" width="10" height="42" rx="5" fill="#f4c778" />
      <path d={`M${x} 62 L${x} 74`} stroke="#69d8e7" strokeWidth="2.5" markerEnd="url(#inv-arrow)" />
    </g>)}
    <rect x="88" y="34" width="14" height="26" rx="7" fill="#f4c778" transform="rotate(28 95 47)" />
    <defs><marker id="inv-arrow" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
      <path d="M0 0 L6 3 L0 6 Z" fill="#69d8e7" /></marker></defs>
    <rect x="30" y="76" width="60" height="20" rx="8" fill="#3f7d6b" />
    <text x="60" y="89" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#fff">{chamberLabel}</text>
  </svg>;
}

function InventionVisual({ inv, name, mockupLabel, chamberLabel }) {
  return <div className="product-visual invention-visual" data-invention-visual={inv.visual}>
    {inv.visual === 'clipper'
      ? <ClipperDiagram label={name} chamberLabel={chamberLabel} />
      : <svg viewBox="0 0 120 108" role="img" aria-label={name}
          style={{ width: '100%', height: 'auto', display: 'block' }}>
          <path d={SHAPES[inv.visual] || SHAPES.spark} fill="none"
            stroke="#5b3ea8" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
        </svg>}
    <small>{mockupLabel}</small>
  </div>;
}

export function InventionsSection({ lang, user, currency, localeTag, onAsk }) {
  const t = translator(lang);
  const [email, setEmail] = useState(user?.email || '');
  const [state, setState] = useState({}); // invention id -> busy|sent|failed
  const priceOpts = { language: lang, locale: localeTag, currency };
  const rangeText = ([lo, hi]) =>
    `${formatPrice(retailEstimateUsd(lo), priceOpts).text} – ${formatPrice(retailEstimateUsd(hi), priceOpts).text}`;

  async function interest(inv, tierId) {
    setState(s => ({ ...s, [inv.id]: 'busy' }));
    try {
      await registerInventionInterest({ invention: inv, tier: tierId || '', email, lang });
      trackImaEvent('ima_feedback', { type: 'invention_interest', language: lang });
      setState(s => ({ ...s, [inv.id]: 'sent' }));
    } catch { setState(s => ({ ...s, [inv.id]: 'failed' })); }
  }

  return <div className="inventions-section">
    <h3>{t('inventionsTitle')}</h3>
    <p>{t('inventionsSub')}</p>
    <p className="honest-note">{t('inventionNotForSale')}</p>
    <label className="invention-email">{t('email')}
      <input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" />
    </label>
    <div className="product-grid">
      {INVENTIONS.map(inv => {
        const name = inventionText(inv, lang, 'name');
        const st = state[inv.id];
        return <article key={inv.id} className="product-card invention-card">
          <InventionVisual inv={inv} name={name} mockupLabel={t('mockup')}
            chamberLabel={t('inventionDebrisChamber')} />
          <h3>{name}</h3>
          <span className="invention-status">{t('inventionConcept')}</span>
          <p>{inventionText(inv, lang, 'desc')}</p>
          {inv.tiers && <ul className="invention-tiers">
            {inv.tiers.map(tier => <li key={tier.id}>
              <b>{tier.name}</b> <bdi>{rangeText(tier.bomUsd)}</bdi>
            </li>)}
          </ul>}
          {inv.designModule && <div className="invention-design">
            <h4>{inventionText(inv.designModule, lang, 'name')}</h4>
            <p>{inventionText(inv.designModule, lang, 'desc')}</p>
            <div className="product-price"><bdi>+ {rangeText(inv.designModule.bomUsd)}</bdi></div>
          </div>}
          {inv.petVariant && <div className="invention-design">
            <h4>{inventionText(inv.petVariant, lang, 'name')}</h4>
            <p>{inventionText(inv.petVariant, lang, 'desc')}</p>
            <div className="product-price"><bdi>{rangeText(inv.petVariant.bomUsd)}</bdi></div>
          </div>}
          {inv.priceTbd && <div className="product-price">{t('inventionPriceTbd')}</div>}
          {(inv.tiers || inv.designModule) && <p className="price-note">{t('inventionEstimateNote')}</p>}
          <button className="primary" disabled={st === 'busy' || st === 'sent' || !email.includes('@')}
            onClick={() => interest(inv, inv.tiers ? inv.tiers[0].id : '')}>
            {t('inventionInterest')}
          </button>
          {st === 'sent' && <p role="status">✓ {t('inventionInterestSent')}</p>}
          {st === 'failed' && <p role="alert">{t('orderFailed')}</p>}
          {onAsk && <button className="secondary" onClick={() => onAsk(name)}>{t('talkToIma')}</button>}
        </article>;
      })}
    </div>
    <p className="price-note">{t('inventionRights')}</p>
  </div>;
}
