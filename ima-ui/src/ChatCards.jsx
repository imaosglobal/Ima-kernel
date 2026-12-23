import React from 'react';
import { IMA_CHARACTER } from './imaCharacter';
import { ImaAvatar } from './ImaAvatar';
import { IMA_PRODUCTS } from './services/storeAdapter';
import { computerStrings } from './computerHome';
import { chatComputerStrings } from './chatComputer';
import {
  CURRENCY_STORAGE_KEY, deviceRegion, formatPrice, resolveCurrency, translator,
} from './localization';

// Inline cards she acts with inside the chat (Ori, 2026-12-22): her
// computer, market and plaza operate conversationally, like Muse's
// cards — not as presentation tabs. Character: single source only.
const IMA_IMG = IMA_CHARACTER.campaignEmblemUrl; // merchandise artwork, not her face

function priceFor(product, lang) {
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language || 'en'];
  let timeZone = '';
  try { timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* honest fallback */ }
  const currency = resolveCurrency({
    override: localStorage.getItem(CURRENCY_STORAGE_KEY) || 'auto',
    language: lang, languages, timeZone,
  });
  const localeTag = languages.find(tag => tag.toLowerCase().startsWith(lang)) || lang;
  return formatPrice(product.priceUsd, { language: lang, locale: localeTag, currency }).text;
}

export function ChatCard({ card, lang, campaignHref, onComplete, onConfirmDelete, onCancel, onOrder, onJoin, onShare }) {
  const s = chatComputerStrings(lang);
  const c = computerStrings(lang);
  const t = translator(lang);
  if (!card) return null;

  if (card.type === 'items') {
    return <ul className="chat-card-list">{card.items.map(i => (
      <li key={i.id} className={i.done ? 'done' : ''}>
        <span className="computer-kind">{c[i.kind]}</span>
        <span className="computer-text">{i.text}</span>
        {i.due && <time>{new Date(i.due).toLocaleString(lang)}</time>}
        {!i.done && (i.kind === 'task' || i.kind === 'reminder') &&
          <button type="button" onClick={() => onComplete?.(i)}>{c.done}</button>}
      </li>))}</ul>;
  }
  if (card.type === 'confirm-delete') {
    return <div className="chat-card-actions">
      <button type="button" className="primary" onClick={() => onConfirmDelete?.()}>{s.confirmDelete}</button>
      <button type="button" onClick={() => onCancel?.()}>{s.cancel}</button>
    </div>;
  }
  if (card.type === 'shop' || card.type === 'order') {
    const products = card.type === 'order'
      ? IMA_PRODUCTS.filter(p => p.id === card.productId)
      : IMA_PRODUCTS;
    return <div className="chat-card-products">{products.map(p => (
      <article key={p.id} className="chat-product">
        <img src={IMA_IMG} alt="" loading="lazy" />
        <div>
          <b>{t(`product_${p.id.replaceAll('-', '_')}_name`)}</b>
          <span className="product-price"><bdi>{priceFor(p, lang)}</bdi></span>
        </div>
        <button type="button" className="primary" onClick={() => onOrder?.(p)}>{s.orderButton}</button>
      </article>))}</div>;
  }
  if (card.type === 'community') {
    return <div className="chat-card-actions">
      <button type="button" className="primary" onClick={() => onJoin?.()}>{s.joinButton}</button>
      <button type="button" onClick={() => onShare?.()}>{s.shareButton}</button>
    </div>;
  }
  if (card.type === 'explain') {
    const href = card.topic === 'campaign' ? campaignHref : card.href;
    return href ? <div className="chat-card-actions">
      <a className="primary link-button" href={href}>{s.openButton} ↗</a>
    </div> : null;
  }
  return null;
}

// Her persistent presence across places: canonical face + name + voice,
// so store/plaza are places she is in, not pages about her.
export function PresenceBar({ lang, imaName, onSpeak }) {
  const t = translator(lang);
  return <div className="presence-bar" data-character-id="ima-canonical">
    <ImaAvatar lang={lang} state="idle" size="bar" customName={imaName} />
    <b>{imaName}</b>
    <button type="button" className="ghost-button" onClick={onSpeak}>◉ {t('speak')}</button>
  </div>;
}

export { deviceRegion };
