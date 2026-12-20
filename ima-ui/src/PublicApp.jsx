import './PublicApp.css';
import './customization.css';
import './presence.css';
import {LOOKS,loadCustomization,saveCustomization,displayName} from './customization';
import React,{useEffect,useRef,useState} from 'react';
import {askIma,getAuthConfig,signInWithGoogleCredential,getStoredGoogleUser,signOutIma} from './services/imaChat';
import {trackImaEvent} from './services/analytics';
import {IMA_CHARACTER_DNA} from './imaCharacterDNA';
import {StoreTab,CommunityTab} from './StoreCommunity';
import {ComputerHome} from './ComputerHome';
import {computerStrings} from './computerHome';
import {LOCALES,LANGUAGE_STORAGE_KEY,detectLocale,localeMeta,translate,translator} from './localization';
import {listenOnce,speakText,recognitionSupported,unsupportedNote} from './voiceTranslate';

// Presence-first home (Ori, 2026-12-20): entering is meeting IMA herself in
// her world, not reading a website about her. This file therefore renders
// only: her canonical face/voice, one Google entry, then places she is
// present in (home chat, her computer, market, plaza). Brochure sections
// (hero, experience, why, return-loop, campaign strip, feedback strip)
// were removed from the home; campaign/support/privacy stay as quiet
// footer links. See docs/IMA_PRESENCE_FIRST.md.

const IMA_LOGO='https://dynamic.heygen.ai/image/f057cd08143342f2994f85d847572fa8/original.png';
const CAMPAIGN_URL=(location.pathname.includes('/Ima-kernel/')?'/Ima-kernel/campaign.html':'./campaign.html');
const TAB_IDS=['chat','computer','store','community'];
const CHAT_KEY='ima-presence-chat-v1';
function initialTab(){const q=new URLSearchParams(location.search).get('tab');if(TAB_IDS.includes(q))return q;const saved=localStorage.getItem('ima-intended-tab');return TAB_IDS.includes(saved)?saved:'chat'}
function initialLocale(){
  const user=getStoredGoogleUser();
  return detectLocale({
    search:location.search,
    stored:localStorage.getItem(LANGUAGE_STORAGE_KEY),
    profileLanguage:user?.language||user?.locale||null,
    languages:navigator.languages?.length?navigator.languages:[navigator.language||'en'],
  });
}
function loadGoogle(){return new Promise((resolve,reject)=>{if(window.google?.accounts?.id)return resolve();const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.defer=true;s.onload=resolve;s.onerror=reject;document.head.appendChild(s)})}
function nonce(){try{return crypto.randomUUID()}catch{return String(Date.now())}}
function loadChat(){try{const raw=localStorage.getItem(CHAT_KEY);const list=raw?JSON.parse(raw):[];return Array.isArray(list)?list.slice(-40):[]}catch{return[]}}

function Hologram({lang,state,onSpeak,customName}){const t=translator(lang);const stateLabel={idle:t('stateIdle'),listening:t('stateListening'),thinking:t('thinking'),speaking:t('stateSpeaking'),uncertain:t('stateUncertain'),acting:t('stateActing'),verifying:t('stateVerifying'),learning:t('stateLearning'),error:t('stateError'),recovery:t('stateRecovery')}[state]||state;return <div className={'holo-stage state-'+state+(state==='speaking'?' speaking':'')} data-character-id="ima-canonical" data-character-video-baseline={IMA_CHARACTER_DNA.canonicalVideoReferences[0].id} aria-label={t('name')+' — '+stateLabel} aria-live="polite"><div className="holo-ring ring-a"/><div className="holo-ring ring-b"/><div className="holo-particles">{Array.from({length:14},(_,i)=><i key={i} style={{'--i':i}}/>)}</div><img className="holo-figure ima-canonical-character" data-character-name={t('name')} src={IMA_LOGO} alt={t('characterAlt')}/><div className="holo-label"><b>{customName||'IMA'}</b><small className="holo-state">{stateLabel}</small></div><button className="holo-speak" onClick={onSpeak} aria-pressed={state==='speaking'}>{state==='speaking'?'◼ '+t('stop'):'◉ '+t('speak')}</button></div>}

function CustomizePanel({lang,value,onChange}){const t=translator(lang);const lookLabel={canonical:t('lookCanonical'),dawn:t('lookDawn'),ocean:t('lookOcean'),forest:t('lookForest')};return <section className="ima-customize" aria-label={t('customizeTitle')}><h2 className="customize-title">{t('customizeTitle')}</h2><label>{t('customizeName')}<input value={value.name} maxLength={40} placeholder={t('customizeNamePlaceholder')} onChange={e=>onChange({...value,name:e.target.value})} aria-label={t('customizeName')}/></label><label>{t('customizeLook')}<select value={value.look} onChange={e=>onChange({...value,look:e.target.value})} aria-label={t('customizeLook')}>{LOOKS.map(l=><option key={l} value={l}>{lookLabel[l]}</option>)}</select></label><button type="button" className="ghost-button" onClick={()=>onChange({name:'',look:'canonical'})}>{t('customizeReset')}</button><p className="customize-note">{t('customizeNote')}</p></section>}

function InstallInvite({lang}){const t=translator(lang);const[canInstall,setCanInstall]=useState(Boolean(window.__imaInstallPrompt));const[done,setDone]=useState(false);const standalone=window.matchMedia?.('(display-mode: standalone)').matches||window.navigator.standalone;
useEffect(()=>{const on=()=>setCanInstall(true);const off=()=>setCanInstall(false);window.addEventListener('ima-install-available',on);window.addEventListener('ima-install-completed',off);return()=>{window.removeEventListener('ima-install-available',on);window.removeEventListener('ima-install-completed',off)}},[]);
async function install(){const prompt=window.__imaInstallPrompt;if(!prompt)return;prompt.prompt();try{await prompt.userChoice}catch{/* user dismissed */}window.__imaInstallPrompt=null;setCanInstall(false);trackImaEvent('ima_install_prompt',{language:lang})}
async function invite(){const url='https://imaosglobal.github.io/Ima-kernel/?lang='+lang+'&tab=chat&ref=family';try{if(navigator.share)await navigator.share({title:t('name'),text:t('inviteText'),url});else{await navigator.clipboard.writeText(url);setDone(true)}}catch{/* share dismissed */}trackImaEvent('ima_invite_family',{language:lang})}
return <div className="install-invite">{!standalone&&canInstall&&<button type="button" className="secondary" onClick={install}>⬇ {t('installIma')}</button>}<button type="button" className="secondary" onClick={invite}>♥ {t('inviteFamily')}</button>{done&&<small role="status">{t('inviteDone')}</small>}</div>}

function GoogleLogin({lang,user,setUser,hostId='google-login'}){const t=translator(lang);const [error,setError]=useState('');useEffect(()=>{let alive=true;(async()=>{if(user)return;try{const cfg=await getAuthConfig();await loadGoogle();if(!alive)return;const n=cfg.nonce||nonce();window.google.accounts.id.initialize({client_id:cfg.google?.client_id||cfg.client_id,nonce:n,callback:async r=>{try{const d=await signInWithGoogleCredential(r.credential,n,lang);if(alive){setUser(d.user||getStoredGoogleUser());trackImaEvent('ima_login',{provider:'google',language:lang})}}catch(e){if(alive)setError(e?.message||'Google sign-in failed')}}});const host=document.getElementById(hostId);if(host){host.replaceChildren();window.google.accounts.id.renderButton(host,{theme:'outline',size:'large',width:250,text:'continue_with',locale:lang});}}catch(e){if(alive)setError(e?.message||'Google sign-in unavailable')}})();return()=>{alive=false}},[user,setUser,lang,hostId]);return user?<div className="account-user"><img src={user.picture||IMA_LOGO} className="google-avatar" alt=""/><span>{user.name||user.email}</span><button className="ghost-button" onClick={()=>{signOutIma();setUser(null)}}>{t('logout')}</button></div>:<div className="login-wrap"><div id={hostId}/>{error&&<small className="auth-error">{t('authError')} <button className="ghost-button" onClick={()=>location.reload()}>{t('retry')}</button></small>}</div>}

function Chat({lang,user,onState,imaName}){const t=translator(lang);const [messages,setMessages]=useState(loadChat),[input,setInput]=useState(''),[busy,setBusy]=useState(false),[voiceTarget,setVoiceTarget]=useState(lang),[listening,setListening]=useState(false),[voiceNote,setVoiceNote]=useState('');const inputRef=useRef(null);const endRef=useRef(null);
useEffect(()=>{onState?.(busy?'thinking':'idle')},[busy,onState]);
useEffect(()=>{try{localStorage.setItem(CHAT_KEY,JSON.stringify(messages.slice(-40)))}catch{/* storage is best-effort */}endRef.current?.scrollIntoView({block:'end'})},[messages,busy]);
useEffect(()=>{inputRef.current?.focus({preventScroll:true})},[]);
async function voice(){if(listening||busy)return;if(!recognitionSupported()){setVoiceNote(unsupportedNote(lang));return}setVoiceNote('');setListening(true);onState?.('listening');try{const heard=await listenOnce(lang);await send(heard,voiceTarget,true)}catch{setVoiceNote(unsupportedNote(lang))}finally{setListening(false);onState?.('idle')}}
async function send(v=input,answerLang=lang,speak=false){v=String(v||'').trim();if(!v||busy)return;trackImaEvent('ima_chat_start',{language:lang,authenticated:Boolean(user),guest:!user,source:'presence-home'});setInput('');setMessages(m=>[...m,{role:'user',text:v}]);setBusy(true);onState?.('thinking');try{const r=await askIma(v,{language:answerLang,interface:'presence-home',authenticated:Boolean(user),guest:!user,google_user:user,conversation:messages.slice(-20),device_locale:navigator.language||lang,timezone:Intl.DateTimeFormat().resolvedOptions().timeZone||''});setMessages(m=>[...m,{role:'ima',text:r}]);if(speak)speakText(r,answerLang);onState?.('speaking');setTimeout(()=>onState?.('idle'),1200);}catch{setMessages(m=>[...m,{role:'ima',text:t('chatError')}]);onState?.('uncertain')}finally{setBusy(false);inputRef.current?.focus({preventScroll:true})}}
const offers=[[t('card1t'),t('card1')],[t('card2t'),t('card2')],[t('card3t'),t('card3')],[t('card4t'),t('card4')]];
return <section className="chat-card presence-chat-card"><div className="messages" aria-live="polite">{!messages.length&&<><div className="message-row ima"><img className="chat-avatar" src={IMA_LOGO} alt=""/><div className="message ima">{t('empty')}</div></div><div className="offer-chips">{offers.map(([a,b])=><button key={a} type="button" onClick={()=>send(b)}>{a}</button>)}</div></>}{messages.map((m,i)=><div key={i} className={'message-row '+m.role}><img className="chat-avatar" src={m.role==='ima'?IMA_LOGO:(user?.picture||IMA_LOGO)} alt=""/><div className={'message '+m.role}>{m.text}</div></div>)}{busy&&<div className="message-row ima"><img className="chat-avatar" src={IMA_LOGO} alt=""/><div className="message ima">{t('thinking')}</div></div>}<div ref={endRef}/></div><div className="composer"><textarea ref={inputRef} aria-label={t('placeholder')} value={input} onFocus={()=>{if(!busy)onState?.('listening')}} onBlur={()=>{if(!busy)onState?.('idle')}} onChange={e=>{setInput(e.target.value);if(!busy)onState?.('listening')}} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}}} placeholder={t('placeholder')} rows="1"/><button type="button" onClick={voice} disabled={busy||listening} aria-label={t('voiceChat')} title={t('voiceChat')}>{listening?'●':'🎙'}</button><select aria-label={t('voiceChat')} value={voiceTarget} onChange={e=>setVoiceTarget(e.target.value)}>{LOCALES.map(l=><option key={l.code} value={l.code}>{l.name}</option>)}</select><button onClick={()=>send()} disabled={!input.trim()||busy}>{t('send')}</button></div>{voiceNote&&<small role="alert">{voiceNote}</small>}</section>}

function App(){const [locale,setLocale]=useState(initialLocale),[user,setUser]=useState(getStoredGoogleUser()),[speaking,setSpeaking]=useState(false),[imaState,setImaState]=useState('idle'),[tab,setTab]=useState(initialTab),[customization,setCustomization]=useState(loadCustomization);function updateCustomization(v){setCustomization(saveCustomization(v))}const lang=locale.language;const t=translator(lang);const campaignHref=CAMPAIGN_URL+'?lang='+lang;const imaName=displayName(customization,t('name'));const firstName=String(user?.name||'').trim().split(/\s+/)[0]||'';
useEffect(()=>{localStorage.setItem('ima-intended-tab',tab);try{const u=new URL(location.href);u.searchParams.set('tab',tab);history.replaceState(null,'',u)}catch{/* URL sync is best-effort */}},[tab]);
useEffect(()=>{const meta=localeMeta(lang);document.documentElement.lang=lang;document.documentElement.dir=meta.dir;document.title=translate(lang,'metaTitle');const desc=document.querySelector('meta[name="description"]');if(desc)desc.setAttribute('content',translate(lang,'metaDescription'));try{const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u)}catch{/* URL sync is best-effort */}},[lang]);
function chooseLanguage(code){localStorage.setItem(LANGUAGE_STORAGE_KEY,code);setLocale({language:code,source:'picker',explicit:true});trackImaEvent('ima_language_change',{language:code})}
function speak(){if(!('speechSynthesis'in window))return;window.speechSynthesis.cancel();if(speaking){setSpeaking(false);setImaState('idle');return}const u=new SpeechSynthesisUtterance(t('speech'));u.lang=localeMeta(lang).speech;u.onend=()=>{setSpeaking(false);setImaState('idle')};u.onerror=()=>{setSpeaking(false);setImaState('uncertain')};setSpeaking(true);setImaState('speaking');window.speechSynthesis.speak(u)}
async function share(){const url=location.href;try{if(navigator.share)await navigator.share({title:t('name'),text:t('footer'),url});else{await navigator.clipboard.writeText(url);alert(t('shareDone'))}}catch{/* intentional: share failure is non-fatal */}}
const places=[['chat','⌂',t('tabChat')],['computer','▦',computerStrings(lang).tab],['store','▲',t('tabStore')],['community','◎',t('tabCommunity')]];
return <div className="ima-public ima-world presence-first" data-place={user?tab:'gate'} data-ima-look={customization.look}>
<header className="site-header presence-header"><a className="brand" href="./"><img src={IMA_LOGO} alt="IMA"/><span><b>{imaName}</b></span></a><div className="header-right">{user&&<GoogleLogin lang={lang} user={user} setUser={setUser} hostId="header-google-login"/>}<select value={lang} onChange={e=>chooseLanguage(e.target.value)} aria-label={t('language')}>{LOCALES.map(l=><option key={l.code} value={l.code}>{l.name}</option>)}</select></div></header>
<main className="presence-main">
{!user?<section className="entry" aria-label={t('entryAria')}><Hologram lang={lang} state={speaking?'speaking':imaState} onSpeak={speak} customName={imaName}/><h1 className="presence-greeting">{t('entryGreeting')}</h1><p className="presence-sub">{t('entrySub')}</p><GoogleLogin lang={lang} user={user} setUser={setUser} hostId="entry-google-login"/><p className="guest-note">{t('guestNote')}</p><details className="presence-more"><summary>{t('customizeTitle')}</summary><CustomizePanel lang={lang} value={customization} onChange={updateCustomization}/><InstallInvite lang={lang}/></details></section>:<>
{tab==='chat'&&<section className="presence" aria-label={t('presenceAria')}><Hologram lang={lang} state={speaking?'speaking':imaState} onSpeak={speak} customName={imaName}/><div className="presence-chat"><h1 className="presence-greeting">{t('presenceGreeting')}{firstName?' '+firstName:''}</h1><p className="presence-sub">{t('presenceSub')}</p><Chat lang={lang} user={user} onState={setImaState} imaName={imaName}/></div></section>}
{tab==='computer'&&<><ComputerHome lang={lang}/><details className="presence-more"><summary>{t('customizeTitle')}</summary><CustomizePanel lang={lang} value={customization} onChange={updateCustomization}/><InstallInvite lang={lang}/></details></>}
{tab==='store'&&<StoreTab lang={lang} user={user}/>}
{tab==='community'&&<CommunityTab lang={lang} user={user} onShare={share}/>}
<nav className="ima-tabs presence-dock" role="tablist" aria-label={t('tabsAria')}>{places.map(([id,icon,label])=><button key={id} role="tab" aria-selected={tab===id} className={tab===id?'tab active':'tab'} onClick={()=>setTab(id)}><span aria-hidden="true">{icon}</span>{label}</button>)}</nav>
</>}</main><footer className="presence-footer"><span>{t('footer')}</span><a href={campaignHref}>{t('openCampaign')}</a><a href="./support.html">{t('support')}</a><a href="./privacy.html">{t('privacy')}</a></footer>
</div>}

export default App;
