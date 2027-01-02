// Self-updating character technology ladder. She appears at the best tier the
// device actually supports today, and adopts each new tier when it becomes real.
// Honest: tiers without a real implementation are PLANNED, never claimed live.
export const TECH_LADDER=[
 {tier:'2d',label:'2D portrait',status:'LIVE'},
 {tier:'2.5d',label:'2.5D layered depth + parallax',status:'LIVE'},
 {tier:'3d-shell',label:'Interactive 3D shell (yaw/pitch, props, spaces)',status:'LIVE'},
 {tier:'rigged-3d',label:'Rigged 3D model of her (WebGL/WebXR)',status:'PLANNED',gate:'rigged GLB of her HeyGen face + rights'},
 {tier:'holography',label:'Holographic / spatial display',status:'PLANNED',gate:'holographic display hardware + API'},
 {tier:'future',label:'Future presence tech, learned as it appears',status:'PLANNED',gate:'daily generation scan'},
];
export function detectCapabilities(env={}){
  const nav=env.navigator||(typeof navigator!=='undefined'?navigator:{});
  const win=env.window||(typeof window!=='undefined'?window:{});
  let webgl=false;try{const c=env.canvas||(typeof document!=='undefined'?document.createElement('canvas'):null);webgl=!!(c&&(c.getContext('webgl2')||c.getContext('webgl')));}catch{webgl=false;}
  return {webgl,webxr:!!nav.xr,spatialDisplay:!!env.spatialDisplay,holographic:!!env.holographic,reducedMotion:!!(win.matchMedia&&win.matchMedia('(prefers-reduced-motion: reduce)').matches),touch:!!('ontouchstart' in win),voiceIn:!!(win.SpeechRecognition||win.webkitSpeechRecognition),voiceOut:!!win.speechSynthesis};
}
export function bestTier(caps,assets={}){
  if(caps.holographic&&assets.hologram)return 'holography';
  if((caps.webgl||caps.webxr)&&assets.riggedModel)return 'rigged-3d';
  return '3d-shell';
}
export function dailyTechCheck(date=new Date(),caps=detectCapabilities(),assets={}){
  return {date:date.toISOString().slice(0,10),capabilities:caps,activeTier:bestTier(caps,assets),
    ladder:TECH_LADDER.map(t=>({...t,available:t.status==='LIVE'||(t.tier==='rigged-3d'&&!!assets.riggedModel)||(t.tier==='holography'&&!!assets.hologram)})),
    nextAdoption:assets.riggedModel?'holography':'rigged-3d'};
}
// Embed API for others: any site/app/game can host her and drive her state.
export const CHARACTER_API_EVENTS=['ima-character-command','ima-character-state','ima-doodle','ima-voice'];
export function embedSnippet(origin='https://imaosglobal.github.io/Ima-kernel'){
  return `<script src="${origin}/embed/ima-embed.js" data-ima-character="doodle" async><${'/'}script>`;
}
