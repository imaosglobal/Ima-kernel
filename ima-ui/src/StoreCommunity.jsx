import React, { useState } from 'react';
import { IMA_PRODUCTS, STORE_PROVIDER, createOrderIntent, joinCommunity } from './services/storeAdapter';
import { trackImaEvent } from './services/analytics';
import { IMA_CHARACTER } from './imaCharacter';
import { routableBrokerageLinks } from './services/brokerageLinks';
import {
  CURRENCY_CHOICES, CURRENCY_STORAGE_KEY, FX_AS_OF,
  countryName, deviceRegion, formatPrice, resolveCurrency, translator,
} from './localization';

const IMA_IMG = IMA_CHARACTER.referenceImageUrl; // single character source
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
    <div className="message-row ima"><img className="chat-avatar ima-canonical-character" src={IMA_IMG} alt="" /><div className="message ima">{t('storeSub')}{onAsk && <div className="chat-card-actions"><button type="button" onClick={() => onAsk(lang === 'he' ? 'החנות' : 'shop')}>{t('storeTitle')}</button></div>}</div></div>
    <label className="currency-picker">{t('currency')}
      <select value={currencyChoice} onChange={e => chooseCurrency(e.target.value)} aria-label={t('currency')}>
        <option value="auto">{t('currencyAuto')} ({currency})</option>
        {CURRENCY_CHOICES.map(code => <option key={code} value={code}>{code}</option>)}
      </select>
    </label>
    {!STORE_PROVIDER.connected && <p className="honest-note">{t('honest')}</p>}
    <div className="product-grid">
      {IMA_PRODUCTS.map(p => {
        const price = formatPrice(p.priceUsd, { language: lang, locale: localeTag, currency });
        const name = productText(t, p, 'name');
        return <article key={p.id} className="product-card">
          <div className="product-visual"><img src={IMA_IMG} alt={name} loading="lazy" /><span className="product-logo">IMA</span><small>{t('mockup')}</small></div>
          <h3>{name}</h3>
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
    <div className="message-row ima"><img className="chat-avatar ima-canonical-character" src={IMA_IMG} alt="" /><div className="message ima">{t('communitySub')}{onAsk && <div className="chat-card-actions"><button type="button" onClick={() => onAsk(lang === 'he' ? 'הקהילה' : 'community')}>{t('communityTitle')}</button></div>}</div></div>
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
