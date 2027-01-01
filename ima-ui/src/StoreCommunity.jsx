import React, { useState } from 'react';
import { IMA_PRODUCTS, STORE_PROVIDER, createOrderIntent, joinCommunity } from './services/storeAdapter';
import { trackImaEvent } from './services/analytics';
import { IMA_CHARACTER } from './imaCharacter';
import { ImaAvatar } from './ImaAvatar';
import { routableBrokerageLinks } from './services/brokerageLinks';
import { InventionsSection } from './InventionsSection';
import {
  CURRENCY_CHOICES, CURRENCY_STORAGE_KEY, FX_AS_OF,
  countryName, deviceRegion, formatPrice, resolveCurrency, translator,
} from './localization';

const IMA_IMG = IMA_CHARACTER.referenceImageUrl; // her face, printed ON each item
// Per-item visual (Ori 2026-12-26): every product looks like itself in the
// shop — tee is a tee, mug is a mug — never the same picture for all.
const VISUAL_SHAPES = {
  tee:'M35 18 L48 10 Q60 20 72 10 L85 18 L96 38 L82 46 L82 92 L38 92 L38 46 L24 38 Z',
  hoodie:'M42 22 Q60 6 78 22 L92 34 L98 58 L84 62 L84 94 L36 94 L36 62 L22 58 L28 34 Z',
  mug:'M30 30 L82 30 L78 90 L34 90 Z M82 42 Q102 46 96 64 Q92 78 80 76',
  tote:'M32 38 L88 38 L94 94 L26 94 Z M44 38 Q44 16 60 16 Q76 16 76 38',
  poster:'M28 10 L92 10 L92 96 L28 96 Z',
  notebook:'M34 12 L88 12 L88 94 L34 94 Z M34 12 L34 94 M42 12 L42 94',
  sticker:'M60 12 L72 40 L102 42 L79 61 L87 92 L60 75 L33 92 L41 61 L18 42 L48 40 Z',
  cap:'M24 66 Q28 34 60 32 Q92 34 96 66 L108 72 Q60 84 12 72 Z',
  bottle:'M50 12 L70 12 L70 26 Q82 34 82 50 L82 94 L38 94 L38 50 Q38 34 50 26 Z',
  phone:'M42 10 L78 10 Q86 10 86 18 L86 90 Q86 98 78 98 L42 98 Q34 98 34 90 L34 18 Q34 10 42 10 Z',
  blanket:'M20 26 Q40 16 60 26 Q80 36 100 26 L100 84 Q80 94 60 84 Q40 74 20 84 Z',
  book:'M32 16 Q46 8 60 16 Q74 8 88 16 L88 90 Q74 82 60 90 Q46 82 32 90 Z M60 16 L60 90',
};
// Product presentation (Ori, 2027-01-01): each item shown like a
// product in a dawn scene, organized by category and sortable by
// price, the way the clipper mockup was shown to him. Still a mockup.
const PRODUCT_CATEGORY_LABELS = {
  he: { all: 'הכול', apparel: 'ביגוד', kids: 'ילדים', home: 'בית', accessories: 'אביזרים', paper: 'נייר וכתיבה' },
  en: { all: 'All', apparel: 'Apparel', kids: 'Kids', home: 'Home', accessories: 'Accessories', paper: 'Paper & writing' },
};
const PRODUCT_SORT_LABELS = {
  he: { label: 'מיון', featured: 'מומלץ', low: 'מחיר: מהנמוך לגבוה', high: 'מחיר: מהגבוה לנמוך' },
  en: { label: 'Sort', featured: 'Featured', low: 'Price: low to high', high: 'Price: high to low' },
};
const categoryChipStyle = active => ({
  minHeight: 44, padding: '8px 16px', borderRadius: 999, cursor: 'pointer',
  font: 'inherit', fontWeight: 800, border: '2px solid rgba(91,62,168,.45)',
  background: active ? 'linear-gradient(135deg,#5b3ea8,#7c4a9e)' : 'rgba(255,255,255,.9)',
  color: active ? '#fff' : '#2e1a52',
});
function ProductVisual({ product, name, mockupLabel }) {
  const shape = VISUAL_SHAPES[product.visual] || VISUAL_SHAPES.poster;
  const clipId = 'pv-' + product.id;
  return <div className="product-visual" data-product-visual={product.visual}>
    <svg viewBox="0 0 120 108" role="img" aria-label={name} style={{width:'100%',height:'auto',display:'block'}}>
      <defs>
        <clipPath id={clipId}><path d={shape}/></clipPath>
        <linearGradient id={clipId + '-sky'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2e1a52" /><stop offset="0.55" stopColor="#7c4a9e" />
          <stop offset="1" stopColor="#f4a259" />
        </linearGradient>
        <radialGradient id={clipId + '-sun'} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffe9b0" /><stop offset="1" stopColor="#ffe9b0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="120" height="108" fill={`url(#${clipId}-sky)`} />
      <circle cx="94" cy="28" r="24" fill={`url(#${clipId}-sun)`} />
      <circle cx="94" cy="28" r="8" fill="#ffd97a" />
      <ellipse cx="60" cy="99" rx="40" ry="5.5" fill="#1d1038" opacity="0.45" />
      <path d={shape} fill={product.color || '#7c5cbf'} stroke="rgba(255,233,176,.75)" strokeWidth="2"/>
      <image href={IMA_IMG} x="38" y="26" width="44" height="52" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${clipId})`} opacity="0.95"/>
      <text x="60" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">IMA</text>
    </svg><small>{mockupLabel}</small></div>;
}
export const YOUTUBE_URL = 'https://www.youtube.com/@imaglobal-d4g';
export const GITHUB_URL = 'https://github.com/imaosglobal/Ima-kernel';

function deviceLanguages() {
  return navigator.languages?.length ? navigator.languages : [navigator.language || 'en'];
}
function deviceTimeZone() {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; }
}
function variantLabel(t, variant) {
  if (variant === 'Natural') return t('variantNatural');
  if (variant === 'Black') return t('variantBlack');
  return variant;
}
function productText(t, product, field) {
  return t(`product_${product.id.replaceAll('-', '_')}_${field}`);
}

export function StoreTab({ lang, user, onAsk }) {
  const t = translator(lang);
  const [shopView, setShopView] = useState('products'); // products | inventions
  const [productCategory, setProductCategory] = useState('all');
  const [productSort, setProductSort] = useState('featured');
  const [open, setOpen] = useState(null);
  const [variant, setVariant] = useState('');
  const [qty, setQty] = useState(1);
  const [country, setCountry] = useState(() => countryName(deviceRegion(deviceLanguages(), deviceTimeZone()), lang));
  const [email, setEmail] = useState(user?.email || '');
  const [state, setState] = useState('');
  const [currencyChoice, setCurrencyChoice] = useState(() => localStorage.getItem(CURRENCY_STORAGE_KEY) || 'auto');
  const currency = resolveCurrency({
    override: currencyChoice, language: lang,
    languages: deviceLanguages(), timeZone: deviceTimeZone(),
  });
  const localeTag = deviceLanguages().find(tag => tag.toLowerCase().startsWith(lang)) || lang;
  const anyConverted = formatPrice(IMA_PRODUCTS[0].priceUsd, { language: lang, locale: localeTag, currency }).converted;

  function chooseCurrency(value) {
    setCurrencyChoice(value);
    if (value === 'auto') localStorage.removeItem(CURRENCY_STORAGE_KEY);
    else localStorage.setItem(CURRENCY_STORAGE_KEY, value);
  }
  async function submit(p) {
    setState('busy');
    try {
      const r = await createOrderIntent({ product: p, variant: variant || p.variants[0], qty, country, email, lang });
      trackImaEvent('ima_feedback', { type: 'store_order_intent', language: lang });
      if (r.mode === 'hosted_checkout') { window.location.assign(r.url); return; }
      setState('sent');
    } catch { setState('failed'); }
  }
  return <section className="tab-panel store-panel" role="tabpanel" aria-label={t('storeTitle')}>
    <div className="message-row ima"><ImaAvatar lang={lang} state="idle" size="chat" /><div className="message ima">{t('storeSub')}{onAsk && <div className="chat-card-actions"><button type="button" onClick={() => onAsk(lang === 'he' ? 'החנות' : 'shop')}>{t('storeTitle')}</button></div>}</div></div>
    <p className="photo-banner"><a className="primary link-button" href={(location.pathname.includes('/Ima-kernel/')?'/Ima-kernel/living-photo.html':'./living-photo.html')+'?lang='+lang+'&use=product'}>◉ {t('tabPhoto')}</a> {t('photoSub')}</p><label className="currency-picker">{t('currency')}
      <select value={currencyChoice} onChange={e => chooseCurrency(e.target.value)} aria-label={t('currency')}>
        <option value="auto">{t('currencyAuto')} ({currency})</option>
        {CURRENCY_CHOICES.map(code => <option key={code} value={code}>{code}</option>)}
      </select>
    </label>
    <div className="shop-view-toggle" role="tablist" aria-label={t('storeTitle')}>
      <button type="button" role="tab" aria-selected={shopView === 'products'}
        className={shopView === 'products' ? 'primary' : 'secondary'}
        onClick={() => setShopView('products')}>{t('storeTitle')}</button>
      <button type="button" role="tab" aria-selected={shopView === 'inventions'}
        className={shopView === 'inventions' ? 'primary' : 'secondary'}
        onClick={() => setShopView('inventions')}>{t('inventionsTab')}</button>
    </div>
    {shopView === 'inventions'
      ? <InventionsSection lang={lang} user={user} currency={currency} localeTag={localeTag} onAsk={onAsk} />
      : <>
    {!STORE_PROVIDER.connected && <p className="honest-note">{t('honest')}</p>}
    <div style={{display:'flex',flexWrap:'wrap',gap:8,justifyContent:'center',margin:'14px auto 4px'}}
      role="group" aria-label={(PRODUCT_CATEGORY_LABELS[lang] || PRODUCT_CATEGORY_LABELS.en).all}>
      {['all', ...new Set(IMA_PRODUCTS.map(p => p.category))].map(cat =>
        <button key={cat} type="button" aria-pressed={productCategory === cat}
          style={categoryChipStyle(productCategory === cat)} onClick={() => setProductCategory(cat)}>
          {(PRODUCT_CATEGORY_LABELS[lang] || PRODUCT_CATEGORY_LABELS.en)[cat] || cat} ({cat === 'all'
            ? IMA_PRODUCTS.length : IMA_PRODUCTS.filter(p => p.category === cat).length})
        </button>)}
    </div>
    <label style={{display:'flex',gap:10,alignItems:'center',justifyContent:'center',margin:'10px auto 4px',fontWeight:700}}>
      {(PRODUCT_SORT_LABELS[lang] || PRODUCT_SORT_LABELS.en).label}
      <select value={productSort} onChange={e => setProductSort(e.target.value)}
        aria-label={(PRODUCT_SORT_LABELS[lang] || PRODUCT_SORT_LABELS.en).label}
        style={{minHeight:44,padding:'8px 12px',borderRadius:12,font:'inherit',maxWidth:'100%'}}>
        <option value="featured">{(PRODUCT_SORT_LABELS[lang] || PRODUCT_SORT_LABELS.en).featured}</option>
        <option value="low">{(PRODUCT_SORT_LABELS[lang] || PRODUCT_SORT_LABELS.en).low}</option>
        <option value="high">{(PRODUCT_SORT_LABELS[lang] || PRODUCT_SORT_LABELS.en).high}</option>
      </select>
    </label>
    <div className="product-grid">
      {IMA_PRODUCTS
        .filter(p => productCategory === 'all' || p.category === productCategory)
        .slice()
        .sort((a, b) => productSort === 'low' ? a.priceUsd - b.priceUsd
          : productSort === 'high' ? b.priceUsd - a.priceUsd : 0)
        .map(p => {
        const price = formatPrice(p.priceUsd, { language: lang, locale: localeTag, currency });
        const name = productText(t, p, 'name');
        return <article key={p.id} className="product-card">
          <ProductVisual product={p} name={name} mockupLabel={t('mockup')} />
          <h3>{name}</h3>
          <span className="invention-status">{(PRODUCT_CATEGORY_LABELS[lang] || PRODUCT_CATEGORY_LABELS.en)[p.category] || p.category}</span>
          <div className="product-price"><bdi>{price.text}</bdi></div>
          <button className="secondary" aria-expanded={open === p.id} onClick={() => { setOpen(open === p.id ? null : p.id); setVariant(p.variants[0]); setState(''); }}>{open === p.id ? t('close') : t('details')}</button>
          {open === p.id && <div className="product-detail">
            <p>{productText(t, p, 'desc')}</p>
            <label>{t('variant')}<select value={variant} onChange={e => setVariant(e.target.value)}>{p.variants.map(v => <option key={v} value={v}>{variantLabel(t, v)}</option>)}</select></label>
            <label>{t('qty')}<input type="number" min="1" max="99" value={qty} onChange={e => setQty(Math.max(1, Number(e.target.value) || 1))} /></label>
            <label>{t('country')}<input value={country} onChange={e => setCountry(e.target.value)} autoComplete="country-name" /></label>
            <label>{t('email')}<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label>
            <button className="primary" disabled={state === 'busy' || !email.includes('@')} onClick={() => submit(p)}>{t('order')}</button>
            {state === 'sent' && <p role="status">✓ {t('orderSent')}</p>}
            {state === 'failed' && <p role="alert">{t('orderFailed')}</p>}
          </div>}
        </article>;
      })}
    </div>
    <p className="price-note">{anyConverted ? t('priceNote', { date: FX_AS_OF }) : t('priceNoteUsd')}</p>
    </>}
    <div className="affiliate-box">
      <h3>{t('affiliateTitle')}</h3>
      <p className="honest-note">{t('affiliateDisclosure')}</p>
      {routableBrokerageLinks().length === 0
        ? <p className="honest-note">{t('affiliateInactive')}</p>
        : routableBrokerageLinks().map(link => (
          <p key={link.id}><a href={link.url} target="_blank" rel="sponsored nofollow noopener noreferrer">{link.provider} — {link.program} ↗</a></p>
        ))}
    </div>
  </section>;
}

export function CommunityTab({ lang, user, onShare, onAsk }) {
  const t = translator(lang);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [interests, setInterests] = useState('');
  const [state, setState] = useState('');
  async function submit() {
    setState('busy');
    try { await joinCommunity({ name, email, interests, lang }); trackImaEvent('ima_feedback', { type: 'community_join', language: lang }); setState('sent'); }
    catch { setState('failed'); }
  }
  return <section className="tab-panel community-panel" role="tabpanel" aria-label={t('communityTitle')}>
    <div className="message-row ima"><ImaAvatar lang={lang} state="idle" size="chat" /><div className="message ima">{t('communitySub')}{onAsk && <div className="chat-card-actions"><button type="button" onClick={() => onAsk(lang === 'he' ? 'הקהילה' : 'community')}>{t('communityTitle')}</button></div>}</div></div>
    {/* Community is community only (Ori 2027-01-01): no photo-editor
        banner here - the editor lives in its own dock tab. */}
    <p className="community-rules">{t('rules')}</p>
    <div className="community-links">
      <a className="primary link-button" href={YOUTUBE_URL} target="_blank" rel="noreferrer">{t('youtube')} ↗</a>
      <a className="secondary link-button" href={GITHUB_URL} target="_blank" rel="noreferrer">{t('github')} ↗</a>
      <button className="secondary" onClick={onShare}>{t('share')}</button>
    </div>
    <h3>{t('motherhoodTitle')}</h3>
    <p>{t('motherhoodSub')}</p>
    <p className="honest-note">{t('motherhoodNote')}</p>
    <h3>{t('joinTitle')}</h3>
    <div className="join-form">
      <label>{t('joinName')}<input value={name} onChange={e => setName(e.target.value)} autoComplete="name" /></label>
      <label>{t('email')}<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label>
      <label>{t('interests')}<input value={interests} onChange={e => setInterests(e.target.value)} /></label>
      <button className="primary" disabled={state === 'busy' || !email.includes('@')} onClick={submit}>{t('join')}</button>
      {state === 'sent' && <p role="status">✓ {t('joined')}</p>}
      {state === 'failed' && <p role="alert">{t('orderFailed')}</p>}
    </div>
    <p className="honest-note">{t('fbNote')}</p>
  </section>;
}
