// Two-way voice chat: user speaks to her (STT), she speaks back (TTS).
// Voice is the user's choice per language: voice, pitch, rate — persisted
// device-local only. Captions always shown; mute and interrupt always available.
export const VOICE_PREF_KEY='ima-voice-pref-v1';
export const DEFAULT_VOICE_PREF={voiceURI:'',pitch:1,rate:1,volume:1,muted:false,autoSpeak:true};
export function loadVoicePref(storage){try{return {...DEFAULT_VOICE_PREF,...JSON.parse((storage||localStorage).getItem(VOICE_PREF_KEY)||'{}')};}catch{return {...DEFAULT_VOICE_PREF};}}
export function saveVoicePref(pref,storage){const clean={...DEFAULT_VOICE_PREF,...pref,pitch:clamp(pref.pitch,0.5,2),rate:clamp(pref.rate,0.5,2),volume:clamp(pref.volume,0,1)};try{(storage||localStorage).setItem(VOICE_PREF_KEY,JSON.stringify(clean));}catch{/* best-effort */}return clean;}
function clamp(v,min,max){const n=Number(v);return Number.isFinite(n)?Math.min(max,Math.max(min,n)):1;}
export function voicesForLang(voices=[],lang='he'){const base=String(lang).split('-')[0];const match=voices.filter(v=>String(v.lang||'').toLowerCase().startsWith(base));return {voices:match.length?match:voices,declaredFallback:!match.length};}
export function pickVoice(voices=[],lang='he',pref=DEFAULT_VOICE_PREF){const {voices:list}=voicesForLang(voices,lang);return list.find(v=>v.voiceURI===pref.voiceURI)||list[0]||null;}
export function speak(text,{lang='he',pref=loadVoicePref(),synth=(typeof window!=='undefined'?window.speechSynthesis:null),Utterance=(typeof window!=='undefined'?window.SpeechSynthesisUtterance:null)}={}){
  if(!text||pref.muted||!synth||!Utterance)return {spoken:false,reason:pref.muted?'muted':'unavailable',caption:text};
  synth.cancel();const u=new Utterance(text);u.lang=lang;u.pitch=clamp(pref.pitch,0.5,2);u.rate=clamp(pref.rate,0.5,2);u.volume=clamp(pref.volume,0,1);
  const v=pickVoice(synth.getVoices?synth.getVoices():[],lang,pref);if(v)u.voice=v;synth.speak(u);
  return {spoken:true,caption:text,voice:v?v.name:null};
}
export function stopSpeaking(synth=(typeof window!=='undefined'?window.speechSynthesis:null)){if(synth)synth.cancel();}
export function listen({lang='he',onResult,onError,Recognition=(typeof window!=='undefined'?(window.SpeechRecognition||window.webkitSpeechRecognition):null)}={}){
  if(!Recognition){onError&&onError({error:'unavailable',message:'Speech recognition is not available in this browser'});return null;}
  const rec=new Recognition();rec.lang=lang;rec.interimResults=true;rec.continuous=false;
  rec.onresult=e=>{let final='',interim='';for(const r of e.results){if(r.isFinal)final+=r[0].transcript;else interim+=r[0].transcript;}onResult&&onResult({final,interim});};
  rec.onerror=e=>onError&&onError(e);rec.start();return rec;
}
export const VOICE_LABELS={he:{talk:'דברו איתי',listen:'מקשיבה לך',mute:'השתקה',voice:'הקול שלי',preview:'שמעו אותי',pitch:'גובה קול',rate:'מהירות',def:'ברירת מחדל',noVoice:'אין קול בעברית במכשיר'},en:{talk:'Talk to me',listen:'Listening to you',mute:'Mute',voice:'My voice',preview:'Hear me',pitch:'Pitch',rate:'Rate',def:'Default',noVoice:'No voice in this language yet'},ar:{talk:'تحدث معي',listen:'أستمع إليك',mute:'كتم',voice:'صوتي',preview:'اسمعني'},es:{talk:'Habla conmigo',listen:'Te escucho',mute:'Silencio',voice:'Mi voz',preview:'Escúchame'},fr:{talk:'Parle-moi',listen:'Je t’écoute',mute:'Muet',voice:'Ma voix',preview:'Écoute-moi'}};
export function voiceLabels(lang='he'){return VOICE_LABELS[lang]||VOICE_LABELS.en;}
