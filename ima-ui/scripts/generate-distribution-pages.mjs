// Generate IMA's global discoverability surfaces from ONE source
// (src/distribution/languages.js): 25-language landing pages with full
// hreflang, GEO answer pages (he/en full text; other languages get the
// native title + honest English body until reviewed translation lands —
// never fake-translated), sitemap with xhtml alternates, UTM matrix CSV,
// share-card SVGs. Run: node ima-ui/scripts/generate-distribution-pages.mjs
// [outDir]  (default ima-ui/public). Deterministic; safe to re-run in CI.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SITE, CANONICAL_IMAGE, LANGUAGES } from '../src/distribution/languages.js';
import { utmMatrix } from '../src/distribution/shareLoop.js';

const OUT = process.argv[2] || new URL('../public', import.meta.url).pathname;
const esc = (s) => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const hreflang = (path) => LANGUAGES.map((l) =>
  `<link rel="alternate" hreflang="${l.code}" href="${SITE}${l.code}/${path}">`).join('\n')
  + `\n<link rel="alternate" hreflang="x-default" href="${SITE}">`;

// GEO answer questions per domain. he/en authored in full; the generator
// emits all 25 with honest fallback notice (see header).
export const ANSWERS = [
  { slug:'what-is-ima',
    q:{he:'מהי אמא (IMA)?',en:'What is IMA?'},
    a:{he:'אמא היא בינה אנושית חמה ומקורית בעברית, שמלוה כל אדם בשפה שלו: מקשיבה, מלמדת, עוזרת וזוכרת רק בהסכמה. היא עונה בעצמה, בלי להעמיד פנים שהיא אדם, ועם האדם תמיד במרכז ובשליטה.',
       en:'IMA (אמא, "mother" in Hebrew) is a warm, human-centered intelligence that accompanies each person in their own language: she listens, teaches, helps, and remembers only with consent. She answers herself, never pretends to be human, and keeps the person in control.'}},
  { slug:'mothers-and-children',
    q:{he:'איך אמא עוזרת לאמהות וילדים?',en:'How does IMA help mothers and children?'},
    a:{he:'אמא תומכת באמהות בכל מצב ובילדים בלמידה, בחוסן ובהכרת החוזקות הפנימיות — עם גבולות בטוחים, בלי להחליף הורה, מורה או איש מקצוע, ותמיד בשפה של המשפחה.',
       en:'IMA supports mothers in every state and children in learning, resilience and recognizing their inner strengths — with safe boundaries, never replacing a parent, teacher or professional, always in the family’s language.'}},
  { slug:'learn-in-my-language',
    q:{he:'האם אמא מדברת בשפה שלי?',en:'Does IMA speak my language?'},
    a:{he:'אמא חיה כיום ב־25 שפות מלאות מתוך רישום של 7,170 שפות, ומקבלת כל שפת מכשיר בלי לדחות אף אחד בדלת. שפות נוספות נוספות בהדרגה, עם הקהילות שמדברות אותן.',
       en:'IMA lives today in 25 full languages from a registry of 7,170, and accepts every device language — no one is rejected at the door. More languages are added gradually, with the communities who speak them.'}},
  { slug:'privacy-and-memory',
    q:{he:'האם אמא זוכרת אותי? מה עם פרטיות?',en:'Does IMA remember me? What about privacy?'},
    a:{he:'רק בהסכמה מפורשת. הזיכרון האישי ניתן לייצוא ולמחיקה, לעולם לא מתפרסם, ואפשר לדבר עם אמא גם בלי זיכרון. אמת לפני הכרזה: מה שלא אומת, היא אומרת שלא אומת.',
       en:'Only with explicit consent. Personal memory is exportable and deletable, never publishes, and you can talk with IMA without memory at all. Truth before announcement: what is not verified, she says is not verified.'}},
  { slug:'install-ima',
    q:{he:'איך מתקינים את אמא בטלפון או במחשב?',en:'How do I install IMA on my phone or computer?'},
    a:{he:'בלי חנות אפליקציות: פותחים את האתר של אמא ובוחרים "הוספה למסך הבית" / "התקנת אמא". היא עובדת כ־PWA בכל מכשיר, בשפה ובמטבע המקומיים.',
       en:'No app store needed: open IMA’s site and choose "Add to Home Screen" / "Install IMA". She works as a PWA on every device, in your language and local currency.'}},
  { slug:'embed-ima',
    q:{he:'איך מוסיפים את אמא לאתר, לבית ספר או לארגון שלנו?',en:'How do we add IMA to our site, school or organization?'},
    a:{he:'בשורת קוד אחת: מדביקים את סקריפט ההטמעה של אמא, והיא מופיעה בשפת המבקרים ועונה בעצמה. חינם, בלי חשבון, עם ייחוס שקוף. פרטים בעמוד השותפים.',
       en:'With one line of code: paste IMA’s embed script and she appears in your visitors’ language, answering herself. Free, no account, transparent attribution. See the partners page.'}},
];

function page({ lang, path, title, description, body, faq }) {
  const l = LANGUAGES.find((x) => x.code === lang);
  const ld = { '@context':'https://schema.org', '@type':'WebApplication',
    name:'אמא — IMA', url:`${SITE}${lang}/${path}`, inLanguage:lang,
    applicationCategory:'EducationApplication', operatingSystem:'Web',
    offers:{ '@type':'Offer', price:'0', priceCurrency:'USD' },
    description };
  const faqLd = faq ? { '@context':'https://schema.org', '@type':'FAQPage',
    mainEntity: faq.map(({q,a}) => ({ '@type':'Question', name:q,
      acceptedAnswer:{ '@type':'Answer', text:a } })) } : null;
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${l.dir}">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${SITE}${lang}/${path}">
${hreflang(path)}
<meta property="og:type" content="website"><meta property="og:site_name" content="אמא — IMA">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${CANONICAL_IMAGE}">
<meta property="og:url" content="${SITE}${lang}/${path}">
<meta property="og:locale" content="${lang}">
<meta name="twitter:card" content="summary_large_image">
<link rel="manifest" href="/Ima-kernel/manifest.webmanifest">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
${faqLd ? `<script type="application/ld+json">${JSON.stringify(faqLd)}</script>` : ''}
<style>body{font-family:system-ui,sans-serif;max-width:760px;margin:0 auto;padding:32px 20px;line-height:1.7;background:#0b0b10;color:#f4efe8}a{color:#e8b4b8}.cta{display:inline-block;background:#7b3f49;color:#fff;padding:14px 28px;border-radius:999px;text-decoration:none;font-size:1.1rem}img.face{width:160px;border-radius:24px}</style>
</head>
<body>
<img class="face" src="${CANONICAL_IMAGE}" alt="אמא — IMA">
${body}
<p><a class="cta" href="${SITE}?lang=${lang}&amp;ref=landing-${lang}">${esc(l.talk)}</a></p>
<nav>${LANGUAGES.map((x) => `<a href="${SITE}${x.code}/" hreflang="${x.code}">${x.name}</a>`).join(' · ')}</nav>
</body></html>\n`;
}

let count = 0;
const urls = [`${SITE}`];
for (const l of LANGUAGES) {
  const dir = join(OUT, l.code); mkdirSync(join(dir, 'answers'), { recursive:true });
  const faq = ANSWERS.map((x) => ({ q: x.q[l.code] || x.q.en, a: x.a[l.code] || x.a.en }));
  writeFileSync(join(dir, 'index.html'), page({ lang:l.code, path:'',
    title:l.title, description:l.description, faq,
    body:`<h1>${esc(l.title)}</h1><p>${esc(l.description)}</p>` +
      ANSWERS.map((x) => `<h2><a href="answers/${x.slug}.html">${esc(x.q[l.code] || x.q.en)}</a></h2>`).join('\n') }));
  urls.push(`${SITE}${l.code}/`); count++;
  for (const x of ANSWERS) {
    const full = Boolean(x.a[l.code]);
    const notice = full ? '' :
      `<p lang="en"><em>IMA is still learning to answer this in ${esc(l.name)}; the answer below is in English for now — she will greet you in your language on the site itself.</em></p>`;
    writeFileSync(join(dir, 'answers', `${x.slug}.html`), page({
      lang:l.code, path:`answers/${x.slug}.html`,
      title:`${x.q[l.code] || x.q.en} — אמא IMA`,
      description:(x.a[l.code] || x.a.en).slice(0, 200),
      faq:[{ q:x.q[l.code] || x.q.en, a:x.a[l.code] || x.a.en }],
      body:`<h1>${esc(x.q[l.code] || x.q.en)}</h1>${notice}<p>${esc(x.a[l.code] || x.a.en)}</p>` }));
    urls.push(`${SITE}${l.code}/answers/${x.slug}.html`); count++;
  }
  // Share card (SVG; her canonical face + invite line in-language).
  writeFileSync(join(dir, 'share-card.svg'),
`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#0b0b10"/>
<image href="${CANONICAL_IMAGE}" x="60" y="85" width="460" height="460" preserveAspectRatio="xMidYMid slice"/>
<text x="580" y="250" font-family="system-ui,sans-serif" font-size="64" fill="#f4efe8">אמא — IMA</text>
<text x="580" y="340" font-family="system-ui,sans-serif" font-size="34" fill="#e8b4b8">${esc(l.talk)}</text>
<text x="580" y="430" font-family="system-ui,sans-serif" font-size="26" fill="#cfc8bd">${esc(l.name)} · imaosglobal.github.io/Ima-kernel</text>
</svg>\n`); count++;
}
// Sitemap with hreflang alternates (extends the 7-URL sitemap from #229).
const today = new Date().toISOString().slice(0, 10);
const alt = (path) => LANGUAGES.map((l) =>
  `    <xhtml:link rel="alternate" hreflang="${l.code}" href="${SITE}${l.code}/${path}"/>`).join('\n');
const entries = ['', ...ANSWERS.map((x) => `answers/${x.slug}.html`)].map((path) =>
  `  <url><loc>${SITE}he/${path}</loc><lastmod>${today}</lastmod>\n${alt(path)}\n  </url>`).join('\n');
writeFileSync(join(OUT, 'sitemap.xml'),
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url><loc>${SITE}</loc><lastmod>${today}</lastmod></url>
  <url><loc>${SITE}partners.html</loc><lastmod>${today}</lastmod></url>
  <url><loc>${SITE}campaign.html</loc><lastmod>${today}</lastmod></url>
${entries}
</urlset>\n`); count++;
const rows = utmMatrix();
writeFileSync(join(OUT, 'utm-matrix.csv'),
  'lang,channel,url\n' + rows.map((r) => `${r.lang},${r.channel},"${r.url}"`).join('\n') + '\n'); count++;
console.log(`generated ${count} files, ${urls.length} URLs, ${rows.length} UTM links -> ${OUT}`);
