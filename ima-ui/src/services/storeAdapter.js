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
  { id: 'ima-tee', category: 'apparel', priceUsd: 28, variants: ['S', 'M', 'L', 'XL', '2XL'],
    he: { name: 'חולצת אמא', desc: 'חולצה עם דמות אמא והלוגו שלה מודפסים מקדימה. נוצרת לפי הזמנה, נארזת ונשלחת אליך בלי מגע יד אדם.' },
    en: { name: 'IMA T-shirt', desc: 'T-shirt with IMA herself and her logo printed on the front. Made to order, packed and shipped to you with no human touch.' } },
  { id: 'ima-kids-tee', category: 'kids', priceUsd: 22, variants: ['2Y', '4Y', '6Y', '8Y', '10Y', '12Y'],
    he: { name: 'חולצת ילדים אמא', desc: 'חולצת ילדים עם דמות אמא — כי ילדים קודם. הדפסה לפי הזמנה ומשלוח עד הבית.' },
    en: { name: 'IMA Kids T-shirt', desc: 'Kids T-shirt with IMA herself — children first. Printed to order and shipped to your door.' } },
  { id: 'ima-hoodie', category: 'apparel', priceUsd: 45, variants: ['S', 'M', 'L', 'XL', '2XL'],
    he: { name: 'קפוצ׳ון אמא', desc: 'קפוצ׳ון חם עם דמות אמא והלוגו. מיוצר, נארז ונשלח אוטומטית אחרי ההזמנה.' },
    en: { name: 'IMA Hoodie', desc: 'Warm hoodie with IMA herself and her logo. Produced, packed and shipped automatically after ordering.' } },
  { id: 'ima-mug', category: 'home', priceUsd: 18, variants: ['11oz', '15oz'],
    he: { name: 'ספל אמא', desc: 'ספל קרמי עם דמות אמא, לבוקר שמתחיל בשיחה טובה.' },
    en: { name: 'IMA Mug', desc: 'Ceramic mug with IMA herself, for a morning that starts with a good conversation.' } },
  { id: 'ima-tote', category: 'accessories', priceUsd: 24, variants: ['Natural', 'Black'],
    he: { name: 'תיק כותנה אמא', desc: 'תיק כותנה עם הלוגו של אמא, לקניות, לספרים ולכל יום.' },
    en: { name: 'IMA Tote Bag', desc: 'Cotton tote with the IMA logo, for groceries, books and every day.' } },
  { id: 'ima-poster', category: 'home', priceUsd: 22, variants: ['12×18"', '18×24"'],
    he: { name: 'פוסטר אמא', desc: 'פוסטר עם דמות אמא — בינה אנושית לכולם, על הקיר.' },
    en: { name: 'IMA Poster', desc: 'Poster with IMA herself — human-centered intelligence for everyone, on your wall.' } },
  { id: 'ima-notebook', category: 'paper', priceUsd: 24, variants: ['A5', 'A6'],
    he: { name: 'מחברת אמא', desc: 'מחברת עם דמות אמא על הכריכה, לרעיונות שמתחילים בשיחה.' },
    en: { name: 'IMA Notebook', desc: 'Notebook with IMA herself on the cover, for ideas that start in conversation.' } },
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

export async function createOrderIntent({ product, variant, qty, country, email, lang }) {
  if (STORE_PROVIDER.connected && STORE_PROVIDER.storeUrl) {
    return { mode: 'hosted_checkout', url: STORE_PROVIDER.storeUrl };
  }
  const text = `Store order intent: ${product.id} variant=${variant} qty=${qty} country=${country} email=${email}`;
  const result = await submitFeedback('improvement', text, {
    language: lang, source: 'canonical-public',
    extra: { intent: 'store_order_intent', product_id: product.id, price_usd: product.priceUsd, variant, qty, country, email },
  });
  return { mode: 'order_intent', result };
}

export async function joinCommunity({ name, email, interests, lang }) {
  const text = `Community join: name=${name} email=${email} interests=${interests}`;
  return submitFeedback('improvement', text, {
    language: lang, source: 'canonical-public',
    extra: { intent: 'community_join', name, email, interests },
  });
}
