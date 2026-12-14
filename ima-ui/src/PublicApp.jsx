import './PublicApp.css';
import React,{useEffect,useState} from 'react';
import {askIma,submitFeedback,getAuthConfig,signInWithGoogleCredential,getStoredGoogleUser,signOutIma} from './services/imaChat';
import {trackImaEvent} from './services/analytics';

const IMA_LOGO='https://dynamic.heygen.ai/image/f057cd08143342f2994f85d847572fa8/original.png';
const CAMPAIGN_ID='24409551537';
const CAMPAIGN_URL='/Ima-kernel/?utm_source=google&utm_medium=cpc&utm_campaign=ima_initial_100ils&campaignId='+CAMPAIGN_ID;
const RTL=new Set(['he','ar','fa','ur']);
const LANG=[
 ['he','עברית'],['en','English'],['ar','العربية'],['es','Español'],['fr','Français'],
 ['de','Deutsch'],['pt','Português'],['ru','Русский'],['uk','Українська'],
 ['hi','हिन्दी'],['zh','中文'],['ja','日本語'],['ko','한국어']
];

const COPY={
he:{
 name:'אמא',label:'בינה אנושית',navChat:'צ׳אט',navStore:'חנות',navCommunity:'קהילה',login:'כניסה עם Google',logout:'יציאה',
 title:'מה נעשה יחד?',sub:'שאלה, רעיון, בעיה או משהו שאתה רוצה לבנות — מתחילים כאן.',start:'לדבר עם אמא',
 placeholder:'כתוב לאמא מה אתה צריך…',send:'שליחה',thinking:'אמא חושבת…',empty:'פשוט כתוב. לא צריך לדעת איך להשתמש באמא.',
 cards:[['לחשוב','לסדר מחשבה, החלטה או מצב.'],['ללמוד','להבין משהו חדש.'],['ליצור','לכתוב, לבנות ולהמציא.'],['לפתור','להתקדם בבעיה אמיתית.']],
 storeTitle:'החנות של אמא',storeSub:'דברים שנבנו כדי לתת ערך אמיתי.',products:[['IMA Journal','מרחב אישי לחשיבה, למידה ותיעוד.'],['IMA Pilot','פיילוט ממוקד לאדם, צוות או ארגון.'],['IMA Research','מחקר, בדיקה ובניית יכולת סביב בעיה אמיתית.']],
 communityTitle:'הקהילה של אמא',communitySub:'מקום לשתף למידה, להציע שיפורים ולבנות את IMA יחד.',communityItems:['לשתף למידה ותובנות','להציע שיפורים','להכיר שימושים חדשים ב-IMA'],needLogin:'היכנס עם Google כדי לפתוח את מרחב הקהילה.',
 feedback:'מה חסר?',thanks:'נשמר בלולאת השיפור של אמא.',support:'תמיכה',campaign:'IMA — בינה אנושית לכולם',campaignSub:'הכירו את אמא דרך הקמפיין הרשמי.',openCampaign:'פתיחת הקמפיין',
 share:'שתף את אמא',shareDone:'הקישור הועתק.',shareText:'מצאתי מקום שאפשר פשוט לדבר בו עם אמא — IMA.',returnTitle:'למה לחזור?',returnItems:[['להמשיך','להמשיך שיחה, מחשבה או פרויקט.'],['ללמוד','להפוך כל שאלה ללמידה.'],['לבנות','לעבור מרעיון לדבר שעובד.'],['ללמד את אמא','לתת משוב ולשפר אותה יחד.']],footer:'אמא — בינה אנושית'
},
en:{
 name:'IMA',label:'Human-centered intelligence',navChat:'Chat',navStore:'Store',navCommunity:'Community',login:'Sign in with Google',logout:'Sign out',
 title:'What shall we do together?',sub:'A question, idea, problem or something you want to build — start here.',start:'Talk to IMA',
 placeholder:'Tell IMA what you need…',send:'Send',thinking:'IMA is thinking…',empty:'Just write. You do not need to learn how to use IMA.',
 cards:[['Think','Untangle a thought, decision or situation.'],['Learn','Understand something new.'],['Create','Write, build and invent.'],['Solve','Move forward on a real problem.']],
 storeTitle:'IMA Store',storeSub:'Things built to create real value.',products:[['IMA Journal','A personal space for thinking, learning and keeping context.'],['IMA Pilot','A focused pilot for a person, team or organization.'],['IMA Research','Research, verification and capability building around a real problem.']],
 communityTitle:'IMA Community',communitySub:'Share learning, suggest improvements and build IMA together.',communityItems:['Share learning and insights','Suggest improvements','Discover new ways to use IMA'],needLogin:'Sign in with Google to open the community space.',
 feedback:'What is missing?',thanks:'Saved into IMA’s improvement loop.',support:'Support',campaign:'IMA — human-centered intelligence for everyone',campaignSub:'Meet IMA through the official campaign.',openCampaign:'Open campaign',
 share:'Share IMA',shareDone:'Link copied.',shareText:'I found a place where you can simply talk to IMA.',returnTitle:'Why come back?',returnItems:[['Continue','Keep going with a conversation, thought or project.'],['Learn','Turn each question into learning.'],['Build','Move from an idea to something that works.'],['Teach IMA','Give feedback and improve it together.']],footer:'IMA — Human-centered intelligence'
}
};
const FALLBACK={ar:{...COPY.en,name:'IMA',label:'ذكاء متمحور حول الإنسان',title:'ماذا سنفعل معًا؟',sub:'سؤال أو فكرة أو مشكلة أو شيء تريد بناءه — ابدأ من هنا.',start:'تحدث مع IMA',placeholder:'اكتب لـ IMA ما تحتاجه…'}};

function detectLanguage(){const saved=localStorage.getItem('ima-site-language');if(saved&&LANG.some(x=>x[0]===saved))return saved;const b=String(navigator.language||'en').toLowerCase().split('-')[0];return LANG.some(x=>x[0]===b)?b:'en'}
function loadGoogle(){return new Promise((resolve,reject)=>{if(window.google?.accounts?.id)return resolve();const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.defer=true;s.onload=resolve;s.onerror=reject;document.head.appendChild(s)})}
function nonce(){try{return crypto.randomUUID()}catch{return String(Date.now())}}

function LanguagePicker({lang,setLang}){return <select className="language-picker" value={lang} onChange={e=>setLang(e.target.value)} aria-label="Language">{LANG.map(x=><option key={x[0]} value={x[0]}>{x[1]}</option>)}</select>}

function GoogleLogin({lang,user,setUser}){const [error,setError]=useState('');useEffect(()=>{let alive=true;(async()=>{if(user)return;try{const cfg=await getAuthConfig();await loadGoogle();if(!alive)return;const n=cfg.nonce||nonce();window.google.accounts.id.initialize({client_id:cfg.google?.client_id||cfg.client_id,nonce:n,callback:async r=>{try{const d=await signInWithGoogleCredential(r.credential,n);if(alive){setUser(d.user||getStoredGoogleUser());trackImaEvent('ima_login',{provider:'google',language:lang})}}catch(e){if(alive)setError(e?.message||'Google sign-in failed')}}});const host=document.getElementById('google-login');if(host)window.google.accounts.id.renderButton(host,{theme:'outline',size:'large',width:240,text:'continue_with'});}catch(e){if(alive)setError(e?.message||'Google sign-in unavailable')}})();return()=>{alive=false}},[user,setUser,lang]);return user?<div className="account-user"><img src={user.picture||IMA_LOGO} className="google-avatar" alt=""/><span>{user.name||user.email}</span><button className="ghost-button" onClick={()=>{signOutIma();setUser(null)}}>{COPY[lang]?.logout||COPY.en.logout}</button></div>:<div><div id="google-login"></div>{error&&<small className="auth-error">{error}</small>}</div>}

function Chat({lang,user}){const t=COPY[lang]||FALLBACK[lang]||COPY.en;const [messages,setMessages]=useState([]),[input,setInput]=useState(''),[busy,setBusy]=useState(false);
async function send(v=input){v=String(v||'').trim();if(!v||busy)return;trackImaEvent('ima_chat_start',{language:lang,authenticated:Boolean(user),source:'canonical-public'});setInput('');setMessages(m=>[...m,{role:'user',text:v}]);setBusy(true);try{const r=await askIma(v,{language:lang,interface:'canonical-public',authenticated:Boolean(user),google_user:user,conversation:messages.slice(-20),device_locale:navigator.language||lang,timezone:Intl.DateTimeFormat().resolvedOptions().timeZone||''});setMessages(m=>[...m,{role:'ima',text:r}])}catch{setMessages(m=>[...m,{role:'ima',text:lang==='he'?'אין לי כרגע תשובה מאומתת. אני לא אמציא תשובה.':'I do not have a verified answer right now. I will not invent one.'}])}finally{setBusy(false)}}
return <section className="feature-panel chat-panel"><div className="panel-heading"><div><span className="eyebrow">{t.label}</span><h2>{t.name}</h2></div><span className="online-dot">●</span></div><div className="messages">{!messages.length&&<div className="empty"><strong>{t.empty}</strong><div className="quick-grid">{t.cards.map(([a,b])=><button key={a} onClick={()=>{trackImaEvent('ima_quick_start',{action:a,language:lang});send(a+': ')}}><b>{a}</b><span>{b}</span></button>)}</div></div>}{messages.map((m,i)=><div key={i} className={'message-row '+m.role}><img className="chat-avatar" src={m.role==='ima'?IMA_LOGO:(user?.picture||IMA_LOGO)} alt=""/><div className={'message '+m.role}>{m.text}</div></div>)}{busy&&<div className="message-row ima"><img className="chat-avatar" src={IMA_LOGO} alt=""/><div className="message ima">{t.thinking}</div></div>}</div><div className="composer"><textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}}} placeholder={t.placeholder} rows="1"/><button onClick={()=>send()} disabled={!input.trim()||busy}>{t.send}</button></div></section>}

function Store({lang}){const t=COPY[lang]||FALLBACK[lang]||COPY.en;return <section className="feature-panel"><div className="panel-heading"><div><span className="eyebrow">{t.name}</span><h2>{t.storeTitle}</h2><p>{t.storeSub}</p></div></div><div className="product-grid">{(t.products||COPY.en.products).map(([name,desc])=><article className="product-card" key={name}><div className="product-orb">א</div><h3>{name}</h3><p>{desc}</p><button>{lang==='he'?'בקרוב':'Coming soon'}</button></article>)}</div></section>}

function Community({lang,user}){const t=COPY[lang]||FALLBACK[lang]||COPY.en;return <section className="feature-panel community-panel"><span className="eyebrow">{t.name}</span><h2>{t.communityTitle}</h2><p>{t.communitySub}</p>{user?<div className="community-grid">{(t.communityItems||COPY.en.communityItems).map(x=><div className="community-card" key={x}><span>✦</span><b>{x}</b></div>)}</div>:<div className="login-gate"><p>{t.needLogin}</p><div id="google-login-community"></div></div>}</section>}

function ShareIma({lang}){const t=COPY[lang]||FALLBACK[lang]||COPY.en;const [done,setDone]=useState(false);async function share(){const url=window.location.origin+'/Ima-kernel/';try{if(navigator.share){await navigator.share({title:t.name,text:t.shareText,url});}else{await navigator.clipboard.writeText(url);setDone(true);setTimeout(()=>setDone(false),1800)}trackImaEvent('ima_share',{method:navigator.share?'native':'clipboard',language:lang});}catch{}}
return <button className="share-button" onClick={share}>{done?'✓ '+t.shareDone:t.share}</button>}

function ReturnLoop({lang}){const t=COPY[lang]||FALLBACK[lang]||COPY.en;return <section className="return-loop"><div className="section-intro"><span className="eyebrow">{t.name}</span><h2>{t.returnTitle}</h2></div><div className="return-grid">{t.returnItems.map(([a,b])=><article key={a}><b>{a}</b><p>{b}</p></article>)}</div></section>}

export default function PublicApp(){const [lang,setLang]=useState(detectLanguage),[tab,setTab]=useState('chat'),[user,setUser]=useState(getStoredGoogleUser()),[feedback,setFeedback]=useState(''),[sent,setSent]=useState(false);const t=COPY[lang]||FALLBACK[lang]||COPY.en;
useEffect(()=>{localStorage.setItem('ima-site-language',lang);document.documentElement.lang=lang;document.documentElement.dir=RTL.has(lang)?'rtl':'ltr';document.title=lang==='he'?'אמא — בינה אנושית':'IMA — Human-centered intelligence'},[lang]);
useEffect(()=>{if(tab==='community'){trackImaEvent('ima_tab_view',{tab,language:lang});}if(tab==='store'){trackImaEvent('ima_tab_view',{tab,language:lang});}if(tab==='community'&&!user){const el=document.getElementById('google-login-community');if(el&&!el.children.length){getAuthConfig().then(async cfg=>{await loadGoogle();const n=cfg.nonce||nonce();window.google.accounts.id.initialize({client_id:cfg.google?.client_id||cfg.client_id,nonce:n,callback:async r=>{const d=await signInWithGoogleCredential(r.credential,n);setUser(d.user||getStoredGoogleUser())}});window.google.accounts.id.renderButton(el,{theme:'outline',size:'large',width:260,text:'continue_with'})}).catch(()=>{})}}},[tab,user,lang]);

function selectTab(next){trackImaEvent('ima_tab',{tab:next,language:lang});setTab(next);window.scrollTo({top:0,behavior:'smooth'})}
return <div className="ima-public">
<header className="site-header"><a className="brand" href={CAMPAIGN_URL} aria-label={t.name}><img src={IMA_LOGO} alt="IMA"/><span><b>{t.name}</b><small>{t.label}</small></span></a><nav className="main-nav" aria-label="IMA"><button className={tab==='chat'?'active':''} onClick={()=>selectTab('chat')}>{t.navChat}</button><button className={tab==='store'?'active':''} onClick={()=>selectTab('store')}>{t.navStore}</button><button className={tab==='community'?'active':''} onClick={()=>selectTab('community')}>{t.navCommunity}</button></nav><div className="header-right"><GoogleLogin lang={lang} user={user} setUser={setUser}/><LanguagePicker lang={lang} setLang={setLang}/></div></header>
<main>
{tab==='chat'&&<section className="hero hero-product"><div className="hero-copy"><span className="eyebrow">{t.label}</span><h1>{t.title}</h1><p>{t.sub}</p><div className="hero-actions"><button className="primary" onClick={()=>{trackImaEvent('ima_cta',{action:'focus_chat',language:lang});document.querySelector('.chat-panel textarea')?.focus()}}>{t.start}</button><ShareIma lang={lang}/></div><div className="trust-line"><span>●</span>{lang==='he'?'לא צריך הרשמה כדי להתחיל.':'No sign-up required to start.'}</div></div><div className="hero-chat"><Chat lang={lang} user={user}/></div></section>}
{tab==='store'&&<><section className="page-intro"><span className="eyebrow">{t.name}</span><h1>{t.storeTitle}</h1><p>{t.storeSub}</p></section><Store lang={lang}/></>}
{tab==='community'&&<><section className="page-intro"><span className="eyebrow">{t.name}</span><h1>{t.communityTitle}</h1><p>{t.communitySub}</p></section><Community lang={lang} user={user}/></>}
{tab==='chat'&&<ReturnLoop lang={lang}/>}
{tab==='chat'&&<section className="campaign-strip"><img src={IMA_LOGO} alt="IMA"/><div><b>{t.campaign}</b><span>{t.campaignSub}</span></div><a href={CAMPAIGN_URL} onClick={()=>trackImaEvent('ima_campaign_click',{language:lang})}>{t.openCampaign} ↗</a></section>}
<section className="feedback-strip"><span>{t.feedback}</span><input value={feedback} onChange={e=>setFeedback(e.target.value)} placeholder={t.feedback}/><button disabled={!feedback.trim()||sent} onClick={async()=>{try{await submitFeedback('improvement',feedback,{language:lang,source:'canonical-public'});trackImaEvent('ima_feedback',{type:'improvement',language:lang});setFeedback('');setSent(true)}catch{}}}>{sent?'✓':t.send}</button>{sent&&<small>{t.thanks}</small>}</section>
</main>
<footer><span>{t.footer}</span><a href="./support.html">{t.support}</a><a href="./funding.html">{lang==='he'?'תמיכה ומימון':'Support & funding'}</a><a href="https://github.com/imaosglobal/Ima-kernel">GitHub</a></footer>
</div>}
