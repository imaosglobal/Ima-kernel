// IMA store adapter — supplier-ready, honest until a supplier is connected.
// No supplier account exists yet (Ori decision pending, see
// docs/IMA_STORE_SUPPLIER.md). Until then orders are recorded as order
// INTENT only: no payment is taken and nothing is fulfilled. When Ori
// connects Fourthwall (hosted, Merchant of Record) or Gelato (API),
// set provider + storeUrl/apiKeyRef here and checkout becomes real.
import { submitFeedback } from './imaChat';

export const STORE_PROVIDER = {
  provider: null, // 'fourthwall' | 'gelato' | 'printful' once connected
  storeUrl: null, // hosted store URL when provider is fourthwall
  connected: false,
};

export const IMA_PRODUCTS = [
  { id: 'ima-tee', visual: 'tee', color: '#2e1a52', category: 'apparel', priceUsd: 28, variants: ['S', 'M', 'L', 'XL', '2XL'],
    he: { name: 'חולצת אמא', desc: 'חולצה עם דמות אמא והלוגו שלה מודפסים מקדימה. נוצרת לפי הזמנה, נארזת ונשלחת אליך בלי מגע יד אדם.' },
    en: { name: 'IMA T-shirt', desc: 'T-shirt with IMA herself and her logo printed on the front. Made to order, packed and shipped to you with no human touch.' } },
  { id: 'ima-kids-tee', visual: 'tee', color: '#e8a13a', category: 'kids', priceUsd: 22, variants: ['2Y', '4Y', '6Y', '8Y', '10Y', '12Y'],
    he: { name: 'חולצת ילדים אמא', desc: 'חולצת ילדים עם דמות אמא — כי ילדים קודם. הדפסה לפי הזמנה ומשלוח עד הבית.' },
    en: { name: 'IMA Kids T-shirt', desc: 'Kids T-shirt with IMA herself — children first. Printed to order and shipped to your door.' } },
  { id: 'ima-hoodie', visual: 'hoodie', color: '#5b3a8e', category: 'apparel', priceUsd: 45, variants: ['S', 'M', 'L', 'XL', '2XL'],
    he: { name: 'קפוצ׳ון אמא', desc: 'קפוצ׳ון חם עם דמות אמא והלוגו. מיוצר, נארז ונשלח אוטומטית אחרי ההזמנה.' },
    en: { name: 'IMA Hoodie', desc: 'Warm hoodie with IMA herself and her logo. Produced, packed and shipped automatically after ordering.' } },
  { id: 'ima-mug', visual: 'mug', color: '#f4ead8', category: 'home', priceUsd: 18, variants: ['11oz', '15oz'],
    he: { name: 'ספל אמא', desc: 'ספל קרמי עם דמות אמא, לבוקר שמתחיל בשיחה טובה.' },
    en: { name: 'IMA Mug', desc: 'Ceramic mug with IMA herself, for a morning that starts with a good conversation.' } },
  { id: 'ima-tote', visual: 'tote', color: '#3f7d6b', category: 'accessories', priceUsd: 24, variants: ['Natural', 'Black'],
    he: { name: 'תיק כותנה אמא', desc: 'תיק כותנה עם הלוגו של אמא, לקניות, לספרים ולכל יום.' },
    en: { name: 'IMA Tote Bag', desc: 'Cotton tote with the IMA logo, for groceries, books and every day.' } },
  { id: 'ima-poster', visual: 'poster', color: '#d9a441', category: 'home', priceUsd: 22, variants: ['12×18"', '18×24"'],
    he: { name: 'פוסטר אמא', desc: 'פוסטר עם דמות אמא — בינה אנושית לכולם, על הקיר.' },
    en: { name: 'IMA Poster', desc: 'Poster with IMA herself — human-centered intelligence for everyone, on your wall.' } },
  { id: 'ima-notebook', visual: 'notebook', color: '#b5546d', category: 'paper', priceUsd: 24, variants: ['A5', 'A6'],
    he: { name: 'מחברת אמא', desc: 'מחברת עם דמות אמא על הכריכה, לרעיונות שמתחילים בשיחה.' },
    en: { name: 'IMA Notebook', desc: 'Notebook with IMA herself on the cover, for ideas that start in conversation.' } },
  { id: 'ima-sticker', visual: 'sticker', color: '#d9a441', category: 'accessories', priceUsd: 6, variants: ['3×3"', '5×5"'],
    he: { name: 'מדבקת אמא', desc: 'מדבקה עם דמות אמא לכל מקום.' }, en: { name: 'IMA Sticker', desc: 'Sticker with IMA herself, for everywhere.' } },
  { id: 'ima-cap', visual: 'cap', color: '#2e1a52', category: 'apparel', priceUsd: 26, variants: ['One size'],
    he: { name: 'כובע אמא', desc: 'כובע עם הלוגו של אמא.' }, en: { name: 'IMA Cap', desc: 'Cap with the IMA logo.' } },
  { id: 'ima-bottle', visual: 'bottle', color: '#3a7ca5', category: 'home', priceUsd: 24, variants: ['500ml', '750ml'],
    he: { name: 'בקבוק אמא', desc: 'בקבוק שתייה עם דמות אמא.' }, en: { name: 'IMA Bottle', desc: 'Water bottle with IMA herself.' } },
  { id: 'ima-phone-case', visual: 'phone', color: '#7c5cbf', category: 'accessories', priceUsd: 22, variants: ['iPhone', 'Android'],
    he: { name: 'כיסוי טלפון אמא', desc: 'כיסוי טלפון עם דמות אמא.' }, en: { name: 'IMA Phone Case', desc: 'Phone case with IMA herself.' } },
  { id: 'ima-blanket', visual: 'blanket', color: '#e8a13a', category: 'home', priceUsd: 48, variants: ['120×150', '150×200'],
    he: { name: 'שמיכת אמא', desc: 'שמיכה חמה עם דמות אמא.' }, en: { name: 'IMA Blanket', desc: 'Warm blanket with IMA herself.' } },
  { id: 'ima-kids-book', visual: 'book', color: '#3f7d6b', category: 'kids', priceUsd: 20, variants: ['Hebrew', 'English'],
    he: { name: 'ספר ילדים אמא', desc: 'ספר ילדים על אמא, כי ילדים קודם.' }, en: { name: 'IMA Kids Book', desc: 'A children book about IMA — children first.' } },
];

// Store categories (fashion domain, docs/IMA_FASHION.md): the shop
// filters by these; fashion advice in chat points to the same shelves.
export const STORE_CATEGORIES = [
  { id: 'apparel', he: 'לבוש', en: 'Apparel' },
  { id: 'kids', he: 'ילדים', en: 'Kids' },
  { id: 'accessories', he: 'אביזרים', en: 'Accessories' },
  { id: 'home', he: 'בית', en: 'Home' },
  { id: 'paper', he: 'נייר', en: 'Paper' },
];

export function productsByCategory(category) {
  return IMA_PRODUCTS.filter((p) => p.category === category);
}

// Order-intent log (Ori 2026-12-26): every intent and order documented
// in order — id, time, product, variant, qty, price, status — locally
// and sent to her brain; nothing is charged until a supplier connects.
export const ORDER_LOG_KEY = 'ima-order-intents-v1';
export function readOrderIntents() {
  try { const l = JSON.parse(localStorage.getItem(ORDER_LOG_KEY) || '[]'); return Array.isArray(l) ? l : []; } catch { return []; }
}
function logOrderIntent(entry) {
  try { localStorage.setItem(ORDER_LOG_KEY, JSON.stringify([...readOrderIntents(), entry].slice(-200))); } catch { /* best-effort */ }
  return entry;
}
export async function createOrderIntent({ product, variant, qty, country, email, lang }) {
  const entry = logOrderIntent({ id: 'intent-' + Date.now().toString(36), ts: new Date().toISOString(),
    product_id: product.id, variant, qty, country, email, price_usd: product.priceUsd,
    total_usd: product.priceUsd * qty, status: STORE_PROVIDER.connected ? 'checkout' : 'intent_recorded' });
  if (STORE_PROVIDER.connected && STORE_PROVIDER.storeUrl) {
    return { mode: 'hosted_checkout', url: STORE_PROVIDER.storeUrl };
  }
  const text = `Store order intent: ${product.id} variant=${variant} qty=${qty} country=${country} email=${email}`;
  const result = await submitFeedback('improvement', text, {
    language: lang, source: 'canonical-public',
    extra: { intent: 'store_order_intent', product_id: product.id, price_usd: product.priceUsd, variant, qty, country, email },
  });
  return { mode: 'order_intent', result, logId: entry.id };
}

export async function joinCommunity({ name, email, interests, lang }) {
  const text = `Community join: name=${name} email=${email} interests=${interests}`;
  return submitFeedback('improvement', text, {
    language: lang, source: 'canonical-public',
    extra: { intent: 'community_join', name, email, interests },
  });
}

// Invention interest (Ori 2026-12-28): concept display only, no
// checkout. Interest is real — logged locally in order and sent
// through the same feedback path as store order intents — so demand
// is measured honestly before any manufacturing or money gate opens.
export const INVENTION_INTEREST_LOG_KEY = 'ima-invention-interests-v1';
export function readInventionInterests() {
  try { const l = JSON.parse(localStorage.getItem(INVENTION_INTEREST_LOG_KEY) || '[]'); return Array.isArray(l) ? l : []; } catch { return []; }
}
export async function registerInventionInterest({ invention, tier, email, lang }) {
  const entry = { id: 'interest-' + Date.now().toString(36), ts: new Date().toISOString(),
    invention_id: invention.id, tier: tier || '', email, status: 'interest_recorded' };
  try { localStorage.setItem(INVENTION_INTEREST_LOG_KEY,
    JSON.stringify([...readInventionInterests(), entry].slice(-200))); } catch { /* best-effort */ }
  const text = `Invention interest: ${invention.id} tier=${tier || '-'} email=${email}`;
  const result = await submitFeedback('improvement', text, {
    language: lang, source: 'canonical-public',
    extra: { intent: 'invention_interest', invention_id: invention.id, tier: tier || '', email },
  });
  return { mode: 'invention_interest', result, logId: entry.id };
}
