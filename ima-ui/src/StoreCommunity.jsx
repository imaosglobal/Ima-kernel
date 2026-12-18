import React, { useState } from 'react';
import { IMA_PRODUCTS, STORE_PROVIDER, createOrderIntent, joinCommunity } from './services/storeAdapter';
import { trackImaEvent } from './services/analytics';

const IMA_IMG = 'https://dynamic.heygen.ai/image/f057cd08143342f2994f85d847572fa8/original.png';
export const YOUTUBE_URL = 'https://www.youtube.com/@imaglobal-d4g';
export const GITHUB_URL = 'https://github.com/imaosglobal/Ima-kernel';

const S = {
  he: {
    storeTitle: 'החנות של אמא',
    storeSub: 'מוצרים עם דמות אמא והלוגו שלה. כל מוצר נוצר לפי הזמנה, נארז ונשלח אליך אוטומטית — בלי מלאי ובלי מגע יד אדם.',
    mockup: 'הדמיה', priceNote: 'המחיר בדולרים, לפני משלוח. משלוח לישראל לחולצה כ־$10–13, 2–4 שבועות.',
    honest: 'החנות מתחברת עכשיו לספק הייצור והמשלוח. אפשר כבר לרשום כוונת הזמנה — בלי תשלום ובלי התחייבות — ונעדכן אותך ברגע שההזמנה האמיתית נפתחת.',
    order: 'רישום כוונת הזמנה', variant: 'מידה / סוג', qty: 'כמות', country: 'מדינה', email: 'אימייל לעדכון',
    send: 'שליחה', sent: 'נרשם. נעדכן אותך כשההזמנה נפתחת.', failed: 'לא הצלחנו לרשום כרגע. נסה שוב בעוד רגע.',
    details: 'פרטים', close: 'סגירה',
    communityTitle: 'הקהילה של אמא',
    communitySub: 'אנשים שבונים יחד בינה אנושית לכולם. אפשר להצטרף, לעקוב, לשתף וללמד את אמא.',
    youtube: 'הערוץ של אמא ב־YouTube', github: 'לבנות עם אמא ב־GitHub', share: 'שתף את אמא',
    joinTitle: 'הצטרפות לקהילה', name: 'שם', interests: 'מה מעניין אותך? (ילדים, חינוך, נגישות, בנייה…)',
    join: 'אני מצטרף', joined: 'ברוך הבא לקהילה. נעדכן אותך.', fbNote: 'קבוצת פייסבוק של הקהילה עוד לא נפתחה — ההצטרפות כאן תהיה הראשונה לדעת כשתיפתח.',
    rules: 'אדם קודם · כבוד הדדי · אמת לפני הכרזה · ילדים קודם · אישי נשאר אישי',
  },
  en: {
    storeTitle: "IMA's Store",
    storeSub: 'Products with IMA herself and her logo. Each item is made to order, packed and shipped to you automatically — no inventory, no human touch.',
    mockup: 'Mockup', priceNote: 'Prices in USD, before shipping. Shipping a tee to Israel is about $10–13, 2–4 weeks.',
    honest: 'The store is being connected to its production and shipping supplier. You can already register an order intent — no payment, no commitment — and we will update you the moment real ordering opens.',
    order: 'Register order intent', variant: 'Size / type', qty: 'Qty', country: 'Country', email: 'Email for updates',
    send: 'Send', sent: 'Registered. We will update you when ordering opens.', failed: 'We could not register right now. Please try again in a moment.',
    details: 'Details', close: 'Close',
    communityTitle: "IMA's Community",
    communitySub: 'People building human-centered intelligence for everyone, together. Join, follow, share and teach IMA.',
    youtube: "IMA's YouTube channel", github: 'Build with IMA on GitHub', share: 'Share IMA',
    joinTitle: 'Join the community', name: 'Name', interests: 'What interests you? (children, education, accessibility, building…)',
    join: 'Join', joined: 'Welcome to the community. We will keep you updated.', fbNote: "The community Facebook group is not open yet — joining here means you will be first to know when it opens.",
    rules: 'Human first · Mutual respect · Truth before announcement · Children first · Personal stays personal',
  },
};

export function StoreTab({ lang, user }) {
  const t = S[lang];
  const [open, setOpen] = useState(null);
  const [variant, setVariant] = useState('');
  const [qty, setQty] = useState(1);
  const [country, setCountry] = useState(lang === 'he' ? 'Israel' : '');
  const [email, setEmail] = useState(user?.email || '');
  const [state, setState] = useState('');
  async function submit(p) {
    setState('busy');
    try {
      const r = await createOrderIntent({ product: p, variant: variant || p.variants[0], qty, country, email, lang });
      trackImaEvent('ima_feedback', { type: 'store_order_intent', language: lang });
      if (r.mode === 'hosted_checkout') { window.location.assign(r.url); return; }
      setState('sent');
    } catch { setState('failed'); }
  }
  return <section className="tab-panel store-panel" role="tabpanel" aria-label={t.storeTitle}>
    <h2>{t.storeTitle}</h2><p>{t.storeSub}</p>
    {!STORE_PROVIDER.connected && <p className="honest-note">{t.honest}</p>}
    <div className="product-grid">
      {IMA_PRODUCTS.map(p => <article key={p.id} className="product-card">
        <div className="product-visual"><img src={IMA_IMG} alt={p[lang].name} loading="lazy" /><span className="product-logo">IMA</span><small>{t.mockup}</small></div>
        <h3>{p[lang].name}</h3>
        <div className="product-price">${p.priceUsd}</div>
        <button className="secondary" aria-expanded={open === p.id} onClick={() => { setOpen(open === p.id ? null : p.id); setVariant(p.variants[0]); setState(''); }}>{open === p.id ? t.close : t.details}</button>
        {open === p.id && <div className="product-detail">
          <p>{p[lang].desc}</p>
          <label>{t.variant}<select value={variant} onChange={e => setVariant(e.target.value)}>{p.variants.map(v => <option key={v} value={v}>{v}</option>)}</select></label>
          <label>{t.qty}<input type="number" min="1" max="99" value={qty} onChange={e => setQty(Math.max(1, Number(e.target.value) || 1))} /></label>
          <label>{t.country}<input value={country} onChange={e => setCountry(e.target.value)} autoComplete="country-name" /></label>
          <label>{t.email}<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label>
          <button className="primary" disabled={state === 'busy' || !email.includes('@')} onClick={() => submit(p)}>{t.order}</button>
          {state === 'sent' && <p role="status">✓ {t.sent}</p>}
          {state === 'failed' && <p role="alert">{t.failed}</p>}
        </div>}
      </article>)}
    </div>
    <p className="price-note">{t.priceNote}</p>
  </section>;
}

export function CommunityTab({ lang, user, onShare }) {
  const t = S[lang];
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [interests, setInterests] = useState('');
  const [state, setState] = useState('');
  async function submit() {
    setState('busy');
    try { await joinCommunity({ name, email, interests, lang }); trackImaEvent('ima_feedback', { type: 'community_join', language: lang }); setState('sent'); }
    catch { setState('failed'); }
  }
  return <section className="tab-panel community-panel" role="tabpanel" aria-label={t.communityTitle}>
    <h2>{t.communityTitle}</h2><p>{t.communitySub}</p>
    <p className="community-rules">{t.rules}</p>
    <div className="community-links">
      <a className="primary link-button" href={YOUTUBE_URL} target="_blank" rel="noreferrer">{t.youtube} ↗</a>
      <a className="secondary link-button" href={GITHUB_URL} target="_blank" rel="noreferrer">{t.github} ↗</a>
      <button className="secondary" onClick={onShare}>{t.share}</button>
    </div>
    <h3>{t.joinTitle}</h3>
    <div className="join-form">
      <label>{t.name}<input value={name} onChange={e => setName(e.target.value)} autoComplete="name" /></label>
      <label>{t.email}<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label>
      <label>{t.interests}<input value={interests} onChange={e => setInterests(e.target.value)} /></label>
      <button className="primary" disabled={state === 'busy' || !email.includes('@')} onClick={submit}>{t.join}</button>
      {state === 'sent' && <p role="status">✓ {t.joined}</p>}
      {state === 'failed' && <p role="alert">{t.failed}</p>}
    </div>
    <p className="honest-note">{t.fbNote}</p>
  </section>;
}
