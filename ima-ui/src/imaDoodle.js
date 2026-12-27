// IMA daily doodle — deterministic per date, slight automatic change every day.
// Same date => same doodle everywhere (site, embed, share card, favicon/OG).
export const DOODLE_SPACES=['home','nature','city','school','sea','community','shop','desert','future','space'];
export const DOODLE_ACCENTS=['gold','rose','violet','teal','amber','sky','coral','mint'];
export const DOODLE_PROPS=['headphones','laptop','book','flower','cup','star','heart','none'];
export const DOODLE_WARDROBE=['everyday','winter','summer','evening','holiday','future'];
const GREETINGS={he:['בוקר טוב, אני כאן','יום חדש, אני איתך','מה נעשה יחד היום?','טוב שבאת'],en:['Good morning, I am here','A new day, I am with you','What shall we do together today?','Good to see you'],ar:['صباح الخير، أنا هنا','يوم جديد، أنا معك'],es:['Buenos días, estoy aquí','Un día nuevo, estoy contigo'],fr:['Bonjour, je suis là','Un nouveau jour, je suis avec toi']};
export function dateKey(date=new Date()){const d=new Date(date);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
export function seedFromDate(key){let h=2166136261;for(const c of String(key)){h^=c.codePointAt(0);h=Math.imul(h,16777619)>>>0;}return h;}
function pick(arr,seed,shift){return arr[(seed>>>shift)%arr.length];}
export function seasonFor(date=new Date()){const m=new Date(date).getMonth()+1;return (m===12||m<=2)?'winter':(m>=6&&m<=8)?'summer':(m>=3&&m<=5)?'spring':'autumn';}
export function holidayFor(date=new Date()){const k=dateKey(date).slice(5);return {'01-01':'new-year','12-25':'christmas','12-24':'christmas-eve','02-14':'love','03-08':'women','04-22':'earth','06-01':'children','09-21':'peace','10-01':'elders'}[k]||null;}
export function doodleFor(date=new Date(),lang='he'){
  const key=dateKey(date),seed=seedFromDate(key),season=seasonFor(date),holiday=holidayFor(date);
  const wardrobe=holiday?'holiday':season==='winter'?'winter':season==='summer'?'summer':pick(DOODLE_WARDROBE,seed,9);
  const greetings=GREETINGS[lang]||GREETINGS.en;
  return {date:key,seed,space:pick(DOODLE_SPACES,seed,0),accent:pick(DOODLE_ACCENTS,seed,3),prop:pick(DOODLE_PROPS,seed,6),wardrobe,season,holiday,greeting:greetings[seed%greetings.length],greetingLang:GREETINGS[lang]?lang:'en',declaredFallback:!GREETINGS[lang]};
}
export function doodleArchive(days=30,end=new Date(),lang='he'){const out=[];for(let i=0;i<days;i++){const d=new Date(end);d.setDate(d.getDate()-i);out.push(doodleFor(d,lang));}return out;}
const ACCENT_HEX={gold:'#d9a441',rose:'#e26d8d',violet:'#7c4dff',teal:'#159a9c',amber:'#e08a1e',sky:'#3d8bfd',coral:'#ff7a59',mint:'#2fbf8f'};
export function doodleShareSvg(doodle,faceDataUri=''){
  const c=ACCENT_HEX[doodle.accent]||ACCENT_HEX.gold;
  const face=faceDataUri?`<image href="${faceDataUri}" x="310" y="90" width="580" height="580" preserveAspectRatio="xMidYMid slice" clip-path="url(#clip)"/>`:'';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><defs><clipPath id="clip"><circle cx="600" cy="380" r="290"/></clipPath></defs><rect width="1200" height="630" fill="#fff7ec"/><circle cx="600" cy="380" r="300" fill="${c}" opacity="0.25"/>${face}<text x="600" y="72" text-anchor="middle" font-family="sans-serif" font-size="44" fill="#4b2e83">אמא · IMA</text><text x="600" y="600" text-anchor="middle" font-family="sans-serif" font-size="30" fill="#4b2e83">${doodle.date} · ${doodle.space} · ${doodle.prop}</text></svg>`;
}
export function doodleFaviconSvg(doodle){const c=ACCENT_HEX[doodle.accent]||ACCENT_HEX.gold;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="${c}"/><text x="32" y="42" text-anchor="middle" font-family="sans-serif" font-size="28" fill="#fff">א</text></svg>`;}
export function applyDailyFavicon(doc=document,date=new Date()){try{let link=doc.querySelector('link[rel="icon"]');if(!link){link=doc.createElement('link');link.rel='icon';doc.head.appendChild(link);}link.type='image/png';link.href='/Ima-kernel/icons/ima-character-20261227-192.png?doodle='+dateKey(date);return true;}catch{return false;}}
