import React, { useState } from 'react';
import {
  INVENTIONS, INVENTION_CATEGORIES, inventionPriceKey, inventionText, retailEstimateUsd,
} from './services/inventions';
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
//
// Product presentation (Ori, 2027-01-01): every invention is shown
// like a product, the way the clipper mockup was shown to him — a
// full dawn scene with the device itself, never a bare line icon and
// never a fallback spark. Organized by category, sortable by the
// honest estimate. Still labeled mockup, still not for sale.

const CATEGORY_LABELS = {
  he: { all: 'הכול', body: 'גוף וטיפוח', health: 'בריאות ובטיחות', home: 'בית ומטבח', digital: 'דיגיטלי ותוכנה', concept: 'רעיונות ומחקר' },
  en: { all: 'All', body: 'Body & care', health: 'Health & safety', home: 'Home & kitchen', digital: 'Digital & software', concept: 'Ideas & research' },
};
const SORT_LABELS = {
  he: { label: 'מיון', featured: 'מומלץ', low: 'מחיר: מהנמוך לגבוה', high: 'מחיר: מהגבוה לנמוך' },
  en: { label: 'Sort', featured: 'Featured', low: 'Price: low to high', high: 'Price: high to low' },
};

// One dawn scene per invention: golden sky, ground shadow, and the
// device drawn full and colored, like a product mockup.
function Scene({ uid, children }) {
  return <>
    <defs>
      <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2e1a52" /><stop offset="0.55" stopColor="#7c4a9e" />
        <stop offset="1" stopColor="#f4a259" />
      </linearGradient>
      <radialGradient id={`${uid}-sun`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffe9b0" /><stop offset="1" stopColor="#ffe9b0" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect x="0" y="0" width="120" height="108" fill={`url(#${uid}-sky)`} />
    <circle cx="92" cy="30" r="26" fill={`url(#${uid}-sun)`} />
    <circle cx="92" cy="30" r="9" fill="#ffd97a" />
    <ellipse cx="60" cy="98" rx="42" ry="6" fill="#1d1038" opacity="0.45" />
    {children}
  </>;
}

const ART = {
  humanoid: uid => <Scene uid={uid}>
    <path d="M44 18 Q60 6 76 18 Q84 34 80 62 L72 62 Q76 34 68 24 Q60 18 52 24 Q44 34 48 62 L40 62 Q36 34 44 18 Z" fill="#6b3f22" />
    <ellipse cx="60" cy="34" rx="13" ry="15" fill="#f4c778" />
    <circle cx="55" cy="33" r="1.8" fill="#2e1a52" /><circle cx="65" cy="33" r="1.8" fill="#2e1a52" />
    <path d="M55 41 Q60 45 65 41" fill="none" stroke="#8a4b2a" strokeWidth="2" strokeLinecap="round" />
    <path d="M46 52 Q60 46 74 52 L80 88 Q60 96 40 88 Z" fill="#7c4a9e" stroke="#f4c778" strokeWidth="2" />
    <path d="M46 56 Q32 66 28 80 M74 56 Q88 66 92 80" fill="none" stroke="#f4c778" strokeWidth="7" strokeLinecap="round" />
    <circle cx="28" cy="82" r="5" fill="#f4c778" /><circle cx="92" cy="82" r="5" fill="#f4c778" />
    <path d="M60 66 C54 60 47 64 49 69 C51 74 60 78 60 78 C60 78 69 74 71 69 C73 64 66 60 60 66 Z" fill="#ffd97a" />
    <path d="M52 90 L50 102 M68 90 L70 102" stroke="#f4c778" strokeWidth="6" strokeLinecap="round" />
  </Scene>,
  clipper: (uid, chamberLabel) => <Scene uid={uid}>
    <rect x="14" y="14" width="92" height="54" rx="16" fill="#3a2166" stroke="#f4c778" strokeWidth="2" />
    {[30, 46, 62, 78].map(x => <g key={x}>
      <rect x={x - 5} y="20" width="10" height="40" rx="5" fill="#f4c778" />
      <path d={`M${x} 62 L${x} 73`} stroke="#69d8e7" strokeWidth="2.5" />
    </g>)}
    <rect x="88" y="36" width="14" height="26" rx="7" fill="#f4c778" transform="rotate(28 95 49)" />
    <rect x="28" y="76" width="64" height="20" rx="8" fill="#3f7d6b" stroke="#bfe8d8" strokeWidth="1.5" />
    <text x="60" y="89" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#fff">{chamberLabel}</text>
  </Scene>,
  pill: uid => <Scene uid={uid}>
    <rect x="30" y="22" width="60" height="66" rx="12" fill="#f7f2e7" stroke="#5b3ea8" strokeWidth="2.5" />
    <rect x="38" y="30" width="44" height="26" rx="6" fill="#2e1a52" />
    <circle cx="52" cy="43" r="7" fill="#fff" /><path d="M52 36 L52 50 M45 43 L59 43" stroke="#e2574c" strokeWidth="3" />
    <circle cx="70" cy="43" r="5" fill="#69d8e7" />
    <rect x="44" y="64" width="32" height="14" rx="7" fill="#3f7d6b" />
    <path d="M54 71 L58 75 L67 66" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    <circle cx="60" cy="88" r="4" fill="#ffd97a" />
  </Scene>,
  stove: uid => <Scene uid={uid}>
    <path d="M34 78 L86 78 L82 94 L38 94 Z" fill="#26324d" />
    <rect x="40" y="48" width="40" height="30" rx="5" fill="#8fa3bf" stroke="#e8eef7" strokeWidth="2" />
    <rect x="36" y="42" width="48" height="8" rx="4" fill="#5b6b85" />
    <path d="M48 92 Q52 82 56 92 Q60 80 64 92 Q68 82 72 92" fill="none" stroke="#f4842c" strokeWidth="4" strokeLinecap="round" />
    <path d="M28 30 Q60 12 92 30" fill="none" stroke="#69d8e7" strokeWidth="3" strokeLinecap="round" strokeDasharray="5 5" />
    <circle cx="60" cy="24" r="5" fill="#69d8e7" />
  </Scene>,
  cutter: uid => <Scene uid={uid}>
    <rect x="26" y="30" width="68" height="58" rx="14" fill="#3f7d6b" stroke="#bfe8d8" strokeWidth="2" />
    <rect x="26" y="30" width="68" height="16" rx="8" fill="#2c5c4f" />
    <circle cx="60" cy="38" r="4" fill="#ffd97a" />
    <path d="M40 66 L62 52 L66 60 L46 74 Z" fill="#f4842c" />
    <path d="M62 52 Q70 44 76 46 Q70 52 66 60" fill="#57a773" />
    <circle cx="78" cy="72" r="7" fill="#f4a259" /><circle cx="66" cy="78" r="6" fill="#f4c778" />
    <rect x="44" y="80" width="32" height="5" rx="2.5" fill="#fff" opacity="0.85" />
  </Scene>,
  foot: uid => <Scene uid={uid}>
    <path d="M24 58 L96 58 L88 92 L32 92 Z" fill="#3a7ca5" stroke="#bfe3f5" strokeWidth="2" />
    <path d="M24 58 Q42 50 60 58 Q78 66 96 58 L94 68 Q76 60 60 68 Q42 76 26 68 Z" fill="#69d8e7" opacity="0.9" />
    <path d="M52 24 Q66 24 66 40 Q66 50 74 54 Q80 58 74 62 Q60 66 50 58 Q44 44 52 24 Z" fill="#f4c778" />
    <path d="M36 34 Q40 42 36 50 M84 34 Q88 42 84 50" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    <circle cx="60" cy="82" r="6" fill="#3f7d6b" /><path d="M56 82 L59 85 L65 78" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
  </Scene>,
  tooth: uid => <Scene uid={uid}>
    <path d="M42 26 Q60 16 78 26 Q88 34 82 52 Q78 66 74 84 Q70 92 66 82 Q62 70 54 82 Q50 92 46 84 Q42 66 38 52 Q32 34 42 26 Z" fill="#ffffff" stroke="#cfe3f5" strokeWidth="2" />
    <rect x="84" y="18" width="8" height="52" rx="4" fill="#5b3ea8" transform="rotate(18 88 44)" />
    <rect x="78" y="12" width="16" height="12" rx="4" fill="#69d8e7" transform="rotate(18 86 18)" />
    <circle cx="52" cy="44" r="3" fill="#2e1a52" /><circle cx="68" cy="44" r="3" fill="#2e1a52" />
    <path d="M52 56 Q60 62 68 56" fill="none" stroke="#2e1a52" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="34" cy="78" r="7" fill="#ffd97a" /><text x="34" y="82" textAnchor="middle" fontSize="9" fontWeight="900" fill="#7a4d00">2</text>
  </Scene>,
  hologram: uid => <Scene uid={uid}>
    <path d="M60 14 L92 78 L28 78 Z" fill="#69d8e7" opacity="0.28" stroke="#bfe3f5" strokeWidth="2" />
    <circle cx="60" cy="42" r="10" fill="#f4c778" />
    <path d="M48 74 Q52 54 60 54 Q68 54 72 74 Q60 80 48 74 Z" fill="#7c4a9e" />
    <path d="M60 64 C54 58 48 62 50 67 C52 71 60 75 60 75 C60 75 68 71 70 67 C72 62 66 58 60 64 Z" fill="#ffd97a" />
    <rect x="34" y="82" width="52" height="12" rx="6" fill="#26324d" stroke="#69d8e7" strokeWidth="1.5" />
    <circle cx="60" cy="88" r="3" fill="#ffd97a" />
  </Scene>,
  path: uid => <Scene uid={uid}>
    <rect x="82" y="18" width="26" height="66" rx="4" fill="#26324d" stroke="#f4c778" strokeWidth="2" />
    <circle cx="88" cy="52" r="3" fill="#ffd97a" />
    <path d="M14 92 Q44 78 66 84 Q88 88 98 84 L98 96 L14 96 Z" fill="#1d1038" opacity="0.65" />
    {[22, 38, 54, 70, 86].map((x, i) => <g key={x}>
      <circle cx={x} cy={90 - i} r="9" fill="#ffd97a" opacity="0.35" />
      <circle cx={x} cy={90 - i} r="3.5" fill="#ffe9b0" />
    </g>)}
    <path d="M30 20 a10 10 0 1 0 8 16 a12 12 0 1 1 -8 -16 Z" fill="#f7f2e7" />
  </Scene>,
  window: uid => <Scene uid={uid}>
    <rect x="30" y="16" width="60" height="76" rx="8" fill="#f7f2e7" stroke="#5b3ea8" strokeWidth="3" />
    <path d="M60 16 L60 92 M30 54 L90 54" stroke="#5b3ea8" strokeWidth="3" />
    <circle cx="45" cy="35" r="7" fill="#ffd97a" /><path d="M66 78 Q76 66 86 78" fill="none" stroke="#3f7d6b" strokeWidth="4" strokeLinecap="round" />
  </Scene>,
  chip: uid => <Scene uid={uid}>
    <rect x="38" y="30" width="44" height="48" rx="8" fill="#26324d" stroke="#69d8e7" strokeWidth="2.5" />
    {[48, 60, 72].map(x => <path key={x} d={`M${x} 30 L${x} 16 M${x} 78 L${x} 92`} stroke="#69d8e7" strokeWidth="3" strokeLinecap="round" />)}
    <circle cx="60" cy="54" r="10" fill="none" stroke="#ffd97a" strokeWidth="3" /><circle cx="60" cy="54" r="3.5" fill="#ffd97a" />
  </Scene>,
  memory: uid => <Scene uid={uid}>
    <path d="M60 14 L92 30 L92 62 Q92 86 60 96 Q28 86 28 62 L28 30 Z" fill="#3f7d6b" stroke="#bfe8d8" strokeWidth="2.5" />
    <path d="M44 54 L56 66 L78 40" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
  </Scene>,
  bridge: uid => <Scene uid={uid}>
    <path d="M12 80 Q60 26 108 80" fill="none" stroke="#f4c778" strokeWidth="6" strokeLinecap="round" />
    <path d="M12 86 L108 86" stroke="#bfe3f5" strokeWidth="4" strokeLinecap="round" />
    {[36, 60, 84].map(x => <path key={x} d={`M${x} ${x === 60 ? 52 : 62} L${x} 86`} stroke="#f4c778" strokeWidth="3.5" />)}
    <circle cx="60" cy="46" r="6" fill="#ffd97a" />
  </Scene>,
  evidence: uid => <Scene uid={uid}>
    <path d="M36 12 L72 12 L88 28 L88 96 L36 96 Z" fill="#f7f2e7" stroke="#5b3ea8" strokeWidth="2.5" />
    <path d="M72 12 L72 28 L88 28" fill="#e3d7f7" stroke="#5b3ea8" strokeWidth="2" />
    {[44, 58, 72].map(y => <path key={y} d={`M46 ${y} L78 ${y}`} stroke="#8a76b8" strokeWidth="4" strokeLinecap="round" />)}
    <circle cx="76" cy="84" r="9" fill="#3f7d6b" /><path d="M71 84 L75 88 L82 79" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
  </Scene>,
  spark: uid => <Scene uid={uid}>
    <path d="M60 12 L68 44 L100 52 L68 60 L60 94 L52 60 L20 52 L52 44 Z" fill="#ffd97a" stroke="#f4a259" strokeWidth="2.5" strokeLinejoin="round" />
    <circle cx="60" cy="53" r="7" fill="#fff3d6" />
  </Scene>,
};

function InventionVisual({ inv, name, mockupLabel, chamberLabel }) {
  const art = ART[inv.visual] || ART.spark;
  return <div className="product-visual invention-visual" data-invention-visual={inv.visual}>
    <svg viewBox="0 0 120 108" role="img" aria-label={name}
      style={{ width: '100%', height: 'auto', display: 'block' }}>
      {art(`inv-${inv.id}`, chamberLabel)}
    </svg>
    <small>{mockupLabel}</small>
  </div>;
}

const chipStyle = active => ({
  minHeight: 44, padding: '8px 16px', borderRadius: 999, cursor: 'pointer',
  font: 'inherit', fontWeight: 800,
  border: '2px solid rgba(91,62,168,.45)',
  background: active ? 'linear-gradient(135deg,#5b3ea8,#7c4a9e)' : 'rgba(255,255,255,.9)',
  color: active ? '#fff' : '#2e1a52',
});

export function InventionsSection({ lang, user, currency, localeTag, onAsk }) {
  const t = translator(lang);
  const labels = CATEGORY_LABELS[lang] || CATEGORY_LABELS.en;
  const sortLabels = SORT_LABELS[lang] || SORT_LABELS.en;
  const [email, setEmail] = useState(user?.email || '');
  const [state, setState] = useState({}); // invention id -> busy|sent|failed
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('featured');
  const priceOpts = { language: lang, locale: localeTag, currency };
  const rangeText = ([lo, hi]) =>
    `${formatPrice(retailEstimateUsd(lo), priceOpts).text} – ${formatPrice(retailEstimateUsd(hi), priceOpts).text}`;

  const shown = INVENTIONS
    .filter(inv => category === 'all' || inv.category === category)
    .slice()
    .sort((a, b) => sort === 'low' ? inventionPriceKey(a) - inventionPriceKey(b)
      : sort === 'high' ? inventionPriceKey(b) - inventionPriceKey(a) : 0);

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
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', margin: '14px auto 4px' }}
      role="group" aria-label={labels.all}>
      {['all', ...INVENTION_CATEGORIES].map(cat =>
        <button key={cat} type="button" aria-pressed={category === cat}
          style={chipStyle(category === cat)} onClick={() => setCategory(cat)}>
          {labels[cat]} ({cat === 'all' ? INVENTIONS.length
            : INVENTIONS.filter(inv => inv.category === cat).length})
        </button>)}
    </div>
    <label style={{ display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'center', margin: '10px auto 4px', fontWeight: 700 }}>
      {sortLabels.label}
      <select value={sort} onChange={e => setSort(e.target.value)} aria-label={sortLabels.label}
        style={{ minHeight: 44, padding: '8px 12px', borderRadius: 12, font: 'inherit', maxWidth: '100%' }}>
        <option value="featured">{sortLabels.featured}</option>
        <option value="low">{sortLabels.low}</option>
        <option value="high">{sortLabels.high}</option>
      </select>
    </label>
    <label className="invention-email">{t('email')}
      <input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" />
    </label>
    <div className="product-grid">
      {shown.map(inv => {
        const name = inventionText(inv, lang, 'name');
        const st = state[inv.id];
        return <article key={inv.id} className="product-card invention-card">
          <InventionVisual inv={inv} name={name} mockupLabel={t('mockup')}
            chamberLabel={t('inventionDebrisChamber')} />
          <h3>{name}</h3>
          <span className="invention-status">{labels[inv.category] || inv.category}</span>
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
          {inv.generations && <div className="invention-design">
            <h4>{lang === 'he' ? 'דורות — עד דור 1000 וממנו הלאה' : 'Generations — to generation 1000 and beyond'}</h4>
            <ul className="invention-tiers">
              {inv.generations.map(gen => <li key={gen.id}>
                <b>{inventionText(gen, lang, 'name')}</b>
                {gen.bomUsd && <> <bdi>{rangeText(gen.bomUsd)}</bdi></>}
                {gen.priceTbd && <> — {t('inventionPriceTbd')}</>}
                <div>{inventionText(gen, lang, 'desc')}</div>
              </li>)}
            </ul>
            {inv.productPage && <p><a href={inv.productPage}>
              {lang === 'he' ? 'לראות את דור 1000 כמוצר' : 'See generation 1000 as a product'}
            </a></p>}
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
